import sys,json,zipfile
import numpy as np
from scipy.optimize import least_squares
D=json.loads(zipfile.ZipFile(sys.argv[1]).read('report.json')); rows=D['rows']; ends=np.array([1200,48,4,2000,96000,1200,360,120,48]); dec=np.array([0,0,1,0,0,0,0,0,0])
def active(cohort,clock):
 a=[]
 for r in rows:
  if r['cohort']!=cohort:continue
  for e in r['events']:
   if e['ambiguous'] or e['t']<0 or e.get(clock) is None or not e.get('parsed') or e['final']==e['firstOld']:continue
   i=e['i'];v=e['parsed']['value']
   if 0<v<ends[i]:a.append((e[clock],i,v))
 return np.array(a,dtype=float).reshape(-1,3)
def bez(u,x1,y1,x2,y2):
 lo=np.zeros_like(u);hi=np.ones_like(u)
 for _ in range(22):
  t=(lo+hi)*.5;x=3*(1-t)**2*t*x1+3*(1-t)*t*t*x2+t**3;lo=np.where(x<u,t,lo);hi=np.where(x<u,hi,t)
 t=(lo+hi)*.5;return np.where(u<=0,0,np.where(u>=1,1,3*(1-t)**2*t*y1+3*(1-t)*t*t*y2+t**3))
fams={'linear':(lambda u,p:u,[],[],[]),'sine_out':(lambda u,p:np.sin(u*np.pi/2),[],[],[]),'expo_normalized':(lambda u,p:-np.expm1(-p[0]*u)/-np.expm1(-p[0]),[7],[.01],[25]),'bezier_16_1_30_1':(lambda u,p:bez(u,.16,1,.3,1),[],[],[]),'css_ease_out':(lambda u,p:bez(u,0,0,.58,1),[],[],[]),'free_bezier':(lambda u,p:bez(u,*p),[.16,1,.3,1],[0,0,0,0],[1,1,1,1])}
def pred(a,p,f):
 i=a[:,1].astype(int);u=np.clip((a[:,0]-p[0]-i*p[1])/p[2],0,1);return f(u,p[3:])*ends[i]
def metric(a,p,f,quant):
 i=a[:,1].astype(int);v=a[:,2];z=pred(a,p,f);factor=10.**dec[i];rounder={'nearest':lambda x:np.floor(x+.5),'floor':np.floor,'ceil':np.ceil}[quant];q=rounder(z*factor)/factor;match=np.abs(q-v)<1e-8;err=np.abs(z-v)/ends[i];return {'n':len(a),'exact':int(match.sum()),'normalizedMAE':float(err.mean()),'maxNormalizedError':float(err.max()),'perTarget':[{'i':j,'n':int((i==j).sum()),'exact':int(match[i==j].sum()),'maeValue':float(np.abs(z[i==j]-v[i==j]).mean()) if (i==j).any() else None} for j in range(9)]}
models=[]
for clock in ['t','timeline','raf']:
 a=active('calibration',clock); b=active('holdout',clock)
 if not len(a) or not len(b):continue
 for name,(f,p,low,high) in fams.items():
  fun=lambda pars:(pred(a,pars,f)-a[:,2])/ends[a[:,1].astype(int)]
  fit=least_squares(fun,[220,100,1800]+p,bounds=([0,70,500]+low,[600,140,4000]+high),max_nfev=150,diff_step=1e-3)
  p=fit.x.tolist();cal={q:metric(a,p,f,q) for q in ['nearest','floor','ceil']};q=max(cal,key=lambda q:cal[q]['exact']);models.append({'clock':clock,'family':name,'parameters':p,'quantizer':q,'calibration':cal[q],'holdout':metric(b,p,f,q)})
best=min(models,key=lambda m:m['calibration']['normalizedMAE']);print(json.dumps({'selected':best,'models':models},indent=2))
