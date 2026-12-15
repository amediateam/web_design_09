import sys,json,zipfile,numpy as np
from scipy.optimize import least_squares
rows=json.loads(zipfile.ZipFile(sys.argv[1]).read('report.json'))['rows'];ends=[1200,48,4,2000,96000,1200,360,120,48];dec=[0,0,1,0,0,0,0,0,0]
def active(cohort,i,clock):
 a=[]
 for r in rows:
  if r['cohort']!=cohort:continue
  s=r['data']['start'];io=[x['entryTime'] for x in r['data']['io'] if x['intersecting']];offset={'scroll':0,'waapi':r['anchor']-s,'io':min(io)-s}[clock]
  for e in r['events']:
   if e['i']!=i or e['ambiguous'] or e['t']<0 or e.get('timeline') is None or not e.get('parsed') or e['final']==e['firstOld']:continue
   v=e['parsed']['value']
   if 0<v<ends[i]:a.append((e['timeline']-offset,v,r['trial']))
 return np.array(a)
def bez(u,x1,y1,x2,y2):
 lo=np.zeros_like(u);hi=np.ones_like(u)
 for _ in range(22):
  t=(lo+hi)*.5;x=3*(1-t)**2*t*x1+3*(1-t)*t*t*x2+t**3;lo=np.where(x<u,t,lo);hi=np.where(x<u,hi,t)
 t=(lo+hi)*.5;return np.where(u<=0,0,np.where(u>=1,1,3*(1-t)**2*t*y1+3*(1-t)*t*t*y2+t**3))
fams={'expo':(lambda u,p:-np.expm1(-p[0]*u)/-np.expm1(-p[0]),[7],[.01],[25]),'bezier':(lambda u,p:bez(u,*p),[.16,1,.3,1],[0,0,0,0],[1,1,1,1]),'cubic_out':(lambda u,p:1-(1-u)**3,[],[],[])}
qs={'nearest':lambda z:np.floor(z+.5),'floor':np.floor,'ceil':np.ceil}
def fit(i,clock,family):
 a=active('calibration',i,clock);b=active('holdout',i,clock);f,p,lo,hi=fams[family];end=ends[i];q=10.**-dec[i]
 def pred(d,p):return f(np.clip((d[:,0]-p[0])/p[1],0,1),p[2:])*end
 def res(p,d):return (pred(d,p)-d[:,1])/end
 p=least_squares(lambda p:res(p,a),[220+100*i-(40 if clock=='waapi' else 12 if clock=='io' else 0),1700]+p,bounds=([-100,300]+lo,[1800,4000]+hi),max_nfev=80,diff_step=1e-3).x
 def metric(d,quant):
  v=d[:,1];z=pred(d,p);rr=qs[quant](z/q)*q;err=np.abs(z-v);return {'n':len(d),'exact':int((abs(rr-v)<1e-7).sum()),'normalizedMAE':float(err.mean()/end),'maeValue':float(err.mean()),'maxError':float(err.max())}
 cal={q:metric(a,q) for q in qs};quant=max(cal,key=lambda q:cal[q]['exact']);return {'i':i,'clock':clock,'family':family,'quantizer':quant,'params':p.tolist(),'calibration':cal[quant],'holdout':metric(b,quant)}
models=[];selected=[]
for i in range(9):
 ms=[fit(i,c,f) for c in ['scroll','waapi','io'] for f in fams];models+=ms
 selected.append(min(ms,key=lambda m:(m['calibration']['normalizedMAE'],-m['calibration']['exact'])))
summary={k:{'n':sum(x[k]['n'] for x in selected),'exact':sum(x[k]['exact'] for x in selected),'normalizedMAE':sum(x[k]['normalizedMAE']*x[k]['n'] for x in selected)/sum(x[k]['n'] for x in selected)} for k in ['calibration','holdout']}
byclock={c:{k:sum(min([m for m in models if m['i']==i and m['clock']==c],key=lambda m:(m['calibration']['normalizedMAE'],-m['calibration']['exact']))[k]['exact'] for i in range(9)) for k in ['calibration','holdout']} for c in ['scroll','waapi','io']}
print(json.dumps({'selected':selected,'summary':summary,'byclock':byclock,'modelCount':len(models),'models':models},indent=2))
