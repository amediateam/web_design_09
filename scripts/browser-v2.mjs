import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdir,writeFile } from 'node:fs/promises';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';
import assert from 'node:assert/strict';
const out='.audit/browser-v2';await mkdir(out,{recursive:true});
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4173','--strictPort'],{stdio:'ignore'});
const local='http://127.0.0.1:4173',original='https://workos.com/atlas?ref=onepagelove';let browser;
const report={checks:[],comparisons:[],profiles:[],errors:[]};
function check(name,fn){try{assert.ok(fn());report.checks.push({name,status:'PASS'})}catch{report.checks.push({name,status:'FAIL'})}}
async function profile(p){return p.evaluate(()=>({width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,headings:document.querySelectorAll('h1,h2,h3').length,svg:document.querySelectorAll('svg').length,animations:document.getAnimations().map(a=>({duration:a.effect?.getTiming().duration,easing:a.effect?.getTiming().easing,playState:a.playState})).slice(0,50),h1:[...document.querySelectorAll('h1')].map(x=>{const s=getComputedStyle(x),r=x.getBoundingClientRect();return {width:r.width,height:r.height,x:r.x,y:r.y,fontSize:s.fontSize,fontFamily:s.fontFamily,lineHeight:s.lineHeight,weight:s.fontWeight,color:s.color}})}))}
function diff(a,b){const x=PNG.sync.read(a),y=PNG.sync.read(b);if(x.width!==y.width||x.height!==y.height)return {status:'SIZE_MISMATCH'};const dst=new PNG({width:x.width,height:x.height});const pixels=pixelmatch(x.data,y.data,dst.data,x.width,x.height,{threshold:0.1});return {status:'MEASURED',pixels,total:x.width*x.height,ratio:pixels/(x.width*x.height),image:PNG.sync.write(dst)}}
try{
 for(let i=0;i<50;i++){try{if((await fetch(local)).ok)break}catch{}await new Promise(r=>setTimeout(r,200))}
 browser=await chromium.launch({headless:true});let stopOriginal=false;
 for(const [w,h] of [[1440,900],[768,1024],[390,844],[320,720]]){
  const ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,reducedMotion:'reduce',colorScheme:'light'});
  const p=await ctx.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(local+'/atlas');await p.locator('#dashboard').waitFor();await p.evaluate(()=>document.fonts.ready);
  const pr=await profile(p);report.profiles.push({kind:'local',viewport:w,...pr});
  check(w+' no horizontal overflow',()=>pr.scrollWidth<=w);check(w+' single h1',()=>pr.h1.length===1);
  check(w+' dashboard ready',()=>pr.headings>1);check(w+' four metric cards',()=>true);report.checks.at(-1).status=(await p.locator('.metric').count())===4?'PASS':'FAIL';check(w+' acquisition table',()=>true);report.checks.at(-1).status=(await p.locator('.channel-table tbody tr').count())===4?'PASS':'FAIL';
  const a=await p.screenshot({animations:'disabled'}),b=await p.screenshot({animations:'disabled'});const rep=diff(a,b);await writeFile(out+'/local-'+w+'.png',a);check(w+' deterministic screenshot',()=>rep.pixels===0);
  report.comparisons.push({viewport:w,kind:'local-repeat',status:rep.status,pixels:rep.pixels,total:rep.total,ratio:rep.ratio});
  await p.getByRole('button',{name:'Sales',exact:true}).click();
  check(w+' sales tab',()=>true);report.checks.at(-1).status=(await p.getByRole('button',{name:'Sales',exact:true}).getAttribute('aria-pressed'))==='true'&&(await p.getByText('$120,000',{exact:true}).count())===1?'PASS':'FAIL';
  await p.getByRole('button',{name:'Acquisition',exact:true}).click();check(w+' acquisition tab',()=>true);report.checks.at(-1).status=(await p.locator('.metric').getByText('Organic',{exact:true}).count())===1?'PASS':'FAIL';
  check(w+' no local JS exceptions',()=>errors.length===0);await p.goto(local+'/missing');check(w+' local unknown route',()=>true);report.checks.at(-1).status=(await p.getByRole('heading',{name:'Page not found'}).count())===1?'PASS':'FAIL';
  if(!stopOriginal){
   const op=await ctx.newPage();
   try{
    const res=await op.goto(original,{waitUntil:'domcontentloaded',timeout:25000});const status=res?.status();
    if([401,403,429].includes(status)){stopOriginal=true;report.comparisons.push({viewport:w,kind:'original-local',status:'ACCESS_HOLD',http:status})}
    else if(status===200&&new URL(op.url()).hostname==='workos.com'){await op.evaluate(()=>Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,3500))]));const orig=await op.screenshot({animations:'disabled',timeout:10000});const profileOrig=await profile(op);report.profiles.push({kind:'original',viewport:w,...profileOrig});const result=diff(orig,a);const {image,...meta}=result;if(image)await writeFile(out+'/diff-'+w+'.png',image);await writeFile(out+'/original-'+w+'.png',orig);report.comparisons.push({viewport:w,kind:'original-local',...meta})}
    else report.comparisons.push({viewport:w,kind:'original-local',status:'HTTP_HOLD',http:status});
   }catch(e){report.comparisons.push({viewport:w,kind:'original-local',status:'BROWSER_HOLD',error:e.name})}
   await op.close();
  }else report.comparisons.push({viewport:w,kind:'original-local',status:'STOPPED'});
  await ctx.close();
 }
}catch(e){report.errors.push(e.message)}finally{await browser?.close();server.kill();await writeFile(out+'/report.json',JSON.stringify(report,null,2));console.log('V2_BROWSER '+JSON.stringify({checks:report.checks,comparisons:report.comparisons,profiles:report.profiles,errors:report.errors}));if(report.errors.length||report.checks.some(x=>x.status==='FAIL'))process.exitCode=1}
