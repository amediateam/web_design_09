import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
import {PNG} from 'pngjs';
import pixelmatch from 'pixelmatch';
const out='.audit/browser-v4';await mkdir(out,{recursive:true});
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4173','--strictPort'],{stdio:'ignore'});
const root='http://127.0.0.1:4173/atlas',target='https://workos.com/atlas?ref=onepagelove';
const report={checks:[],pairs:[],geometry:[],motion:[],hero:[],errors:[],holds:[]};let browser,stop=false;
function check(name,ok){report.checks.push({name,status:ok?'PASS':'FAIL'})}
function diff(a,b){const x=PNG.sync.read(a),y=PNG.sync.read(b);if(x.width!==y.width||x.height!==y.height)throw Error('dimensions');const p=pixelmatch(x.data,y.data,null,x.width,x.height,{threshold:.1});return p/(x.width*x.height)}
async function profile(p){return p.evaluate(()=>{const box=x=>{const r=x.getBoundingClientRect(),s=getComputedStyle(x);return {tag:x.tagName,role:x.getAttribute('role'),x:r.x,y:r.y+scrollY,w:r.width,h:r.height,fontSize:s.fontSize,fontWeight:s.fontWeight,lineHeight:s.lineHeight,letterSpacing:s.letterSpacing,fontFamily:s.fontFamily,color:s.color,background:s.backgroundColor,padding:s.padding,gap:s.gap,display:s.display,position:s.position,grid:s.gridTemplateColumns,transform:s.transform,children:x.childElementCount}};
const sections=[...document.querySelectorAll('main section')].slice(0,24).map((s,i)=>({index:i,...box(s),headings:[...s.querySelectorAll('h1,h2,h3')].map(box),children:[...s.children].slice(0,20).map(box),svg:s.querySelectorAll('svg').length,images:s.querySelectorAll('img').length,buttons:s.querySelectorAll('button').length}));
return {width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,sections,header:[...document.querySelectorAll('header,nav')].slice(0,20).map(box),footer:[...document.querySelectorAll('footer')].map(box),h1:[...document.querySelectorAll('h1')].map(box),buttons:[...document.querySelectorAll('button')].slice(0,32).map(box),svg:[...document.querySelectorAll('svg')].slice(0,100).map(s=>({...box(s),viewBox:s.getAttribute('viewBox'),paths:s.querySelectorAll('path').length})),media:[...document.querySelectorAll('main img,main video,main canvas')].slice(0,120).map(box)}})}
async function observe(p,viewport,trial,mode){
 for(const phase of ['initial','pointer','scroll','return']){
  if(phase==='pointer')await p.mouse.move(viewport/2,Math.min(450,(await p.viewportSize()).height-20));
  if(phase==='scroll')await p.evaluate(()=>scrollTo(0,Math.min(500,document.documentElement.scrollHeight-innerHeight)));
  if(phase==='return')await p.evaluate(()=>scrollTo(0,0));
  await p.waitForTimeout(180);
  const r=await p.evaluate(()=>{const animations=document.getAnimations().slice(0,80).map(a=>{const e=a.effect,t=e?.getTiming(),target=e?.target;return {target:target?.tagName,playState:a.playState,currentTime:a.currentTime,timing:t?{duration:t.duration,delay:t.delay,easing:t.easing,iterations:String(t.iterations),direction:t.direction,fill:t.fill}:null,keyframes:e?.getKeyframes?.().slice(0,16).map(k=>Object.fromEntries(Object.entries(k).filter(([key])=>['offset','computedOffset','easing','transform','opacity','translate','scale','rotate','clipPath'].includes(key))))||[]}});
   const hero=document.querySelector('main section')||document.querySelector('main');
   const nodes=hero?[...hero.querySelectorAll('svg,canvas,img,button,[role="button"]')].slice(0,30).map(x=>{const b=x.getBoundingClientRect(),s=getComputedStyle(x);return {tag:x.tagName,x:b.x,y:b.y,w:b.width,h:b.height,opacity:s.opacity,transform:s.transform,visibility:s.visibility}}):[];
   return {scrollY,animations,nodes};});
  report.motion.push({viewport,trial,mode,phase,scrollY:r.scrollY,animations:r.animations});report.hero.push({viewport,trial,mode,phase,nodes:r.nodes});
 }
}
async function local(ctx,url){const p=await ctx.newPage();await p.goto(url);await p.locator('#dashboard').waitFor();await p.evaluate(()=>document.fonts.ready);return p}
async function snap(p){return p.screenshot({animations:'disabled',timeout:15000})}
try{
 let ready=false;for(let i=0;i<60;i++){try{if((await fetch(root)).ok){ready=true;break}}catch{}await new Promise(r=>setTimeout(r,200))}if(!ready)throw Error('preview unavailable');
 browser=await chromium.launch();
 for(const [w,h] of [[390,844],[320,720],[768,1024],[1440,900]]){
  for(let trial=1;trial<=5;trial++){
   const ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,reducedMotion:'reduce',colorScheme:'light'});
   const a=await local(ctx,root),b=await local(ctx,root+'?geometry=v4');const pa=await profile(a),pb=await profile(b);
   const sa=await snap(a),sb=await snap(b);
   check(w+'/'+trial+' local overflow',pa.scrollWidth===w&&pb.scrollWidth===w);check(w+'/'+trial+' H1 height preserved',Math.abs(pa.h1[0].h-pb.h1[0].h)<1);
   check(w+'/'+trial+' candidate stable',diff(sb,await snap(b))===0);
   if(trial===1){await b.getByRole('button',{name:'Sales',exact:true}).click();check(w+' sales',await b.getByText('$120,000',{exact:true}).count()===1);await b.getByRole('button',{name:'Acquisition',exact:true}).click();check(w+' acquisition',await b.locator('.metric').getByText('Organic',{exact:true}).count()===1);await b.locator('nav a[href="#platform"]').click();check(w+' nav',new URL(b.url()).hash==='#platform')}
   report.geometry.push({viewport:w,trial,kind:'baseline',...pa},{viewport:w,trial,kind:'candidate',...pb});
   if(!stop){const o=await ctx.newPage();try{
    const res=await o.goto(target,{waitUntil:'domcontentloaded',timeout:25000});const http=res?.status();
    if([401,403,429].includes(http)){stop=true;report.holds.push({viewport:w,trial,http,status:'ACCESS_HOLD'})}
    else if(http===200&&new URL(o.url()).hostname==='workos.com'){
     await o.evaluate(()=>Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,3500))]));const po=await profile(o);const so=await snap(o);
     const d0=diff(so,sa),d1=diff(so,sb);report.pairs.push({viewport:w,trial,baseline:d0,candidate:d1,deltaPP:(d1-d0)*100,h1Original:po.h1[0]?.w,h1Baseline:pa.h1[0]?.w,h1Candidate:pb.h1[0]?.w});
     report.geometry.push({viewport:w,trial,kind:'original',...po});
     if(trial===1){await writeFile(out+'/original-'+w+'.png',so);await writeFile(out+'/baseline-'+w+'.png',sa);await writeFile(out+'/candidate-'+w+'.png',sb)}
     if((w===390||w===1440)&&trial<=2){await observe(o,w,trial,'reduced');await o.emulateMedia({reducedMotion:'no-preference'});await observe(o,w,trial,'normal')}
    }else report.holds.push({viewport:w,trial,http,status:'HTTP_HOLD'});
   }catch(e){report.holds.push({viewport:w,trial,status:'BROWSER_HOLD',error:e.name})}}
   await ctx.close();
  }
 }
}catch(e){report.errors.push(e.message)}finally{
 await browser?.close();server.kill();await writeFile(out+'/report.json',JSON.stringify(report,null,2));
 const aggregates=[390,320,768,1440].map(w=>{const r=report.pairs.filter(x=>x.viewport===w);const mean=k=>r.length?r.reduce((a,x)=>a+x[k],0)/r.length:null;return {viewport:w,n:r.length,baseline:mean('baseline'),candidate:mean('candidate'),deltaPP:mean('deltaPP'),improved:r.filter(x=>x.deltaPP<0).length,worse:r.filter(x=>x.deltaPP>0).length,h1WidthError: r.length?r.reduce((a,x)=>a+Math.abs(x.h1Candidate-x.h1Original),0)/r.length:null}});
 const summary={checks:report.checks.length,passed:report.checks.filter(x=>x.status==='PASS').length,failed:report.checks.filter(x=>x.status==='FAIL'),pairs:report.pairs,aggregates,geometryProfiles:report.geometry.length,originalProfiles:report.geometry.filter(x=>x.kind==='original').length,originalSectionCounts:report.geometry.filter(x=>x.kind==='original').map(x=>({viewport:x.viewport,trial:x.trial,sections:x.sections.length})),sectionRecords:report.geometry.reduce((a,x)=>a+x.sections.length,0),svgRecords:report.geometry.reduce((a,x)=>a+x.svg.length,0),motionSamples:report.motion.length,activeSamples:report.motion.filter(x=>x.animations.length).length,keyframeObservations:report.motion.flatMap(x=>x.animations).reduce((a,x)=>a+x.keyframes.length,0),heroSamples:report.hero.length,holds:report.holds,errors:report.errors};
 console.log('V4_BROWSER '+JSON.stringify(summary));if(report.errors.length||summary.failed.length)process.exitCode=1;
}
