import {chromium} from 'playwright';import {spawn} from 'node:child_process';import {mkdir,writeFile} from 'node:fs/promises';import {PNG} from 'pngjs';import pixelmatch from 'pixelmatch';import {regionalDiff} from './v5/regions.mjs';
const out='.audit/browser-v5';await mkdir(out,{recursive:true});
const versions=[{name:'v2',cwd:'/tmp/atlas-v2',port:4172},{name:'v3',cwd:'/tmp/atlas-v3',port:4173},{name:'v5',cwd:'.',port:4175}];
const url=v=>'http://127.0.0.1:'+v.port+'/atlas'+(v.name==='v5'?'?geometry=v5':'');
const servers=versions.map(v=>spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port',String(v.port),'--strictPort'],{cwd:v.cwd,stdio:'ignore'}));
const target='https://workos.com/atlas?ref=onepagelove';
const report={checks:[],pairs:[],regions:[],profiles:[],motion:[],holds:[],errors:[]};let browser,stop=false;
const keys=['Header','Hero Typography','Hero Visualization','Platform','Workflow','Security','Integrations','Dashboard','Conversation Mockup','Examples','Footer'];
const check=(name,pass)=>report.checks.push({name,status:pass?'PASS':'FAIL'});
const diff=(a,b)=>{const x=PNG.sync.read(a),y=PNG.sync.read(b);return pixelmatch(x.data,y.data,null,x.width,x.height,{threshold:.1})/(x.width*x.height)};
async function profile(p,original){return p.evaluate(original=>{
 const box=x=>{if(!x)return null;const r=x.getBoundingClientRect();return {x:r.x+scrollX,y:r.y+scrollY,w:r.width,h:r.height}};
 const q=s=>document.querySelector(s),sections=[...document.querySelectorAll('main section')],header=box(q(original?'nav':'header.site-header,header.header-v5')),art=box(original?sections[0]:q('.network-preview,.hero-art')),h1=box(q('h1'));
 const between=(a,b)=>a&&b&&b.y>a.y+a.h?{x:0,y:a.y+a.h,w:innerWidth,h:b.y-a.y-a.h}:null;
 const r={'Header':header,'Hero Typography':between(header,art),'Hero Visualization':art,'Platform':box(original?sections[1]:q('#platform')),'Workflow':box(original?sections[2]:q('#workflow')),'Security':box(original?sections[3]:q('#security')),'Integrations':box(original?sections[4]:q('#integrations')),'Examples':box(original?sections[6]:q('#examples')),'Footer':box(q('footer'))};
 // Original dashboard and conversation share section 5. Map subtrees only if common ancestor is smaller than section.
 function common(a,b){if(!a||!b)return null;let x=a;while(x&&!x.contains(b))x=x.parentElement;return x}
 function leaf(root,pattern){return root&&[...root.querySelectorAll('*')].find(x=>x.children.length===0&&pattern.test(x.textContent.trim()))}
 if(original){const s=sections[5];const dashboard=common(leaf(s,/^Growth overview$/i),leaf(s,/^Acquisition channels$/i));const conversation=common(leaf(s,/^Maya Chen$/i),leaf(s,/^Flashboard AI$/i));r.Dashboard=dashboard&&dashboard!==s?box(dashboard):null;r['Conversation Mockup']=conversation&&conversation!==s?box(conversation):null;
 // Examples is section 6 only if heading indicates examples; actual original has a final CTA after examples, hence verify by heading.
 const example=sections.find(x=>/next 50 apps/i.test(x.querySelector('h2')?.textContent||''));r.Examples=box(example);
 }else{r.Dashboard=box(q('.dashboard'));r['Conversation Mockup']=box(q('#conversation'))}
 return {regions:r,h1,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,sectionCount:sections.length};
 },original)}
async function state(p,viewport,trial){
 const btn=p.locator('.network-status');await btn.click();check(viewport+'/'+trial+' public state',await btn.getAttribute('aria-pressed')==='false');await btn.click();check(viewport+'/'+trial+' private state',await btn.getAttribute('aria-pressed')==='true');
 const reduced=await p.locator('.network-board').evaluate(x=>getComputedStyle(x).transitionDuration);check(viewport+'/'+trial+' reduced motion',reduced==='0s');
 await p.emulateMedia({reducedMotion:'no-preference'});const normal=await p.locator('.network-board').evaluate(x=>({duration:getComputedStyle(x).transitionDuration,easing:getComputedStyle(x).transitionTimingFunction}));report.motion.push({viewport,trial,kind:'local',reduced,normal});check(viewport+'/'+trial+' local timing',normal.duration==='0.8s');await p.emulateMedia({reducedMotion:'reduce'});
}
async function observeOriginal(p,w,trial){
 // Original first section can be rendered through nonstandard/shadow DOM or canvas; report actual visible nodes and animations without assuming state.
 await p.emulateMedia({reducedMotion:'no-preference'});
 for(const phase of ['initial','pointer','scroll','return']){if(phase==='pointer')await p.mouse.move(w/2,Math.min(450,p.viewportSize().height-20));if(phase==='scroll')await p.evaluate(()=>scrollTo(0,400));if(phase==='return')await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(180);
 const sample=await p.evaluate(()=>{const s=document.querySelector('main section');const nodes=s?[...s.querySelectorAll('*')].slice(0,100).map(x=>{const r=x.getBoundingClientRect(),c=getComputedStyle(x);return {tag:x.tagName,w:r.width,h:r.height,opacity:c.opacity,transform:c.transform,shadow:!!x.shadowRoot}}):[];const tracks=document.getAnimations().filter(a=>s?.contains(a.effect?.target)).slice(0,80).map(a=>({target:a.effect?.target?.tagName,timing:a.effect?.getTiming(),keyframes:a.effect?.getKeyframes?.().slice(0,8)}));return {nodes,tracks,scrollY}});report.motion.push({viewport:w,trial,kind:'original',phase,...sample})}
 await p.emulateMedia({reducedMotion:'reduce'});
}
try{
 for(const v of versions){let ok=false;for(let i=0;i<60;i++){try{if((await fetch(url(v))).ok){ok=true;break}}catch{}await new Promise(r=>setTimeout(r,200))}if(!ok)throw Error('preview unavailable '+v.name)}
 browser=await chromium.launch();
 for(const [w,h] of [[390,844],[320,720],[768,1024],[1440,900]])for(let trial=1;trial<=5;trial++){
  const ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,reducedMotion:'reduce',colorScheme:'light'});const locals=[];
  try{
   for(const v of versions){const p=await ctx.newPage();await p.goto(url(v));await p.locator('#dashboard').waitFor();await p.evaluate(()=>document.fonts.ready);const pr=await profile(p,false);const top=await p.screenshot({animations:'disabled'});const full=PNG.sync.read(await p.screenshot({animations:'disabled',fullPage:true,timeout:20000}));locals.push({name:v.name,p,pr,top,full});report.profiles.push({viewport:w,trial,kind:v.name,...pr})}
   const v5=locals[2];check(w+'/'+trial+' no overflow',v5.pr.scrollWidth===w);check(w+'/'+trial+' stable top',diff(v5.top,await v5.p.screenshot({animations:'disabled'}))===0);await state(v5.p,w,trial);
   if(trial===1){await v5.p.getByRole('button',{name:'Sales',exact:true}).click();check(w+' sales',await v5.p.getByText('$120,000',{exact:true}).count()===1);await v5.p.getByRole('button',{name:'Show plan'}).click();check(w+' conversation',await v5.p.getByRole('button',{name:'Show less'}).count()===1);if(w<1000)await v5.p.getByRole('button',{name:'Toggle navigation'}).click();await v5.p.locator('nav a[href="#platform"]').click();check(w+' nav',new URL(v5.p.url()).hash==='#platform')}
   if(stop)continue;const o=await ctx.newPage();try{const res=await o.goto(target,{waitUntil:'domcontentloaded',timeout:25000});const http=res?.status();if([401,403,429].includes(http)){stop=true;report.holds.push({w,trial,http,status:'ACCESS_HOLD'});continue}if(http!==200||new URL(o.url()).hostname!=='workos.com'){report.holds.push({w,trial,http,status:'HTTP_HOLD'});continue}
    await o.evaluate(()=>Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,3500))]));const pr=await profile(o,true);const top=await o.screenshot({animations:'disabled'});const full=PNG.sync.read(await o.screenshot({animations:'disabled',fullPage:true,timeout:25000}));report.profiles.push({viewport:w,trial,kind:'original',...pr});
    const values={};for(const v of locals){values[v.name]=diff(top,v.top);for(const region of keys){const m=regionalDiff(full,v.full,pr.regions[region],v.pr.regions[region]);report.regions.push({viewport:w,trial,version:v.name,region,...m,ratio:m.total?m.pixels/m.total:null})}}
    report.pairs.push({viewport:w,trial,...values});
    if(trial===1){await writeFile(out+'/original-'+w+'.png',top);for(const v of locals)await writeFile(out+'/'+v.name+'-'+w+'.png',v.top)}
    if(w===390)await observeOriginal(o,w,trial);
   }catch(e){report.holds.push({w,trial,status:'ORIGINAL_HOLD',error:e.message.slice(0,180)})}
  }finally{await ctx.close()}
 }
}catch(e){report.errors.push(e.message)}finally{await browser?.close();for(const s of servers)s.kill();await writeFile(out+'/report.json',JSON.stringify(report,null,2));
 const aggregates=[390,320,768,1440].map(w=>{const a=report.pairs.filter(x=>x.viewport===w);const mean=k=>a.length?a.reduce((s,x)=>s+x[k],0)/a.length:null;return {viewport:w,n:a.length,v2:mean('v2'),v3:mean('v3'),v5:mean('v5'),betterV2:a.filter(x=>x.v5<x.v2).length,betterV3:a.filter(x=>x.v5<x.v3).length}});
 const regional=keys.map(region=>{const a=report.regions.filter(x=>x.region===region&&x.version==='v5');const m=a.filter(x=>x.status==='MEASURED');return {region,measured:m.length,hold:a.length-m.length,meanDiff:m.length?m.reduce((s,x)=>s+x.ratio,0)/m.length:null,meanCoverage:m.length?m.reduce((s,x)=>s+x.coverageOriginal,0)/m.length:null}});
 const summary={checks:report.checks.length,passed:report.checks.filter(x=>x.status==='PASS').length,failed:report.checks.filter(x=>x.status==='FAIL'),pairs:report.pairs,aggregates,regional,regionRecords:report.regions.length,measuredRegions:report.regions.filter(x=>x.status==='MEASURED').length,profiles:report.profiles.length,originalMotion:report.motion.filter(x=>x.kind==='original').length,originalTracks:report.motion.filter(x=>x.kind==='original').reduce((s,x)=>s+x.tracks.length,0),originalNodes:report.motion.filter(x=>x.kind==='original').reduce((s,x)=>s+x.nodes.length,0),localMotion:report.motion.filter(x=>x.kind==='local').length,holds:report.holds,errors:report.errors};
 console.log('V5_BROWSER '+JSON.stringify(summary));if(report.errors.length||summary.failed.length)process.exitCode=1;
}
