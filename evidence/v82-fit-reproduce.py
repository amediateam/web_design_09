"""Optional evidence-only reproduction. Run with numpy and scipy, input original v82-counters ZIP path. Not application code."""
import json, zipfile, sys
import numpy as np
from scipy.optimize import least_squares
rows=json.loads(zipfile.ZipFile(sys.argv[1]).read('report.json'))['rows']
normal=[r for r in rows if r['mode']=='no-preference']
ends=np.array([1200,48,4,2000,96000,1200,360,120,48])
dec=np.array([0,0,1,0,0,0,0,0,0])
def samples(rs):
    return np.array([(s['t'],i,float(v.replace('$','').replace(',','').replace('%',''))) for r in rs for s in r['data']['samples'] if s['t']>=0 for i,v in enumerate(s['raw'])])
a,b=samples(normal[:3]),samples(normal[3:])
def calc(z,p):
    t,i,v=z.T;i=i.astype(int)
    onset,stagger,duration,power=p
    u=np.clip((t-onset-i*stagger)/duration,0,1)
    return (1-(1-u)**power)*ends[i]
def residual(p,z):
    return (calc(z,p)-z[:,2])/ends[z[:,1].astype(int)]
p=least_squares(residual,[225,100,1800,5],args=(a,),bounds=([0,70,800,1],[500,130,3000,10])).x
print('parameters',p)
for name,z in [('train',a),('holdout',b)]:
    i=z[:,1].astype(int);pr=calc(z,p)
    rounded=np.floor(pr*10**dec[i]+.5)/10**dec[i]
    exact=abs(rounded-z[:,2])<1e-8
    active=(z[:,2]>0)&(z[:,2]<ends[i])
    err=abs(pr-z[:,2])/ends[i]
    print(name,len(z),int(exact.sum()),int(active.sum()),int(exact[active].sum()),float(err.mean()),float(err[active].mean()),float(err.max()))
