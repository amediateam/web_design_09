import {chromium} from 'playwright';import {spawn} from 'node:child_process';import {mkdir,writeFile} from 'node:fs/promises';import {PNG} from 'pngjs';import pixelmatch from 'pixelmatch';import {regionalDiffFinal as regionalDiff} from './v5/region-final.mjs';
const out='.audit/browser-v5-final';await mkdir(out,{recursive:true});
const versions=[{name:'v2',cwd:'/tmp/atlas-v2',port:4172},{name:'v3',cwd:'/tmp/atlas-v3',port:4173},{name:'v5',cwd:'.',port:4175}];
const url=v=>'http://127.0.0.1:'+v.port+'/atlas'+(v.name==='v5'?'?geometry=v5':'');
const servers=versions.map(v=>spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port',String(v.port),'--strictPort'],{cwd:v.cwd,stdio:'ignore'}));
const target='https://workos.com/atlas?ref=onepagelove';
const report={checks:[],pairs:[],regions:[],profiles:[],motion:[],holds:[],errors:[]};let browser,stop=false;
const keys=['Header','Hero Typography','Hero Visualization','Platform','Workflow','Security','Integrations','Dashboard','Conversation Mockup','Examples','Footer'];
const check=(name,pass)=>report.checks.push({name,status:pass?'PASS':'FAIL'});
const diff=(a,b)=>{const x=PNG.sync.read(a),y=PNG.sync.read(b);return pixelmatch(x.data,y.data,null,x.width,x.height,{threshold:.1})/(x.width*x.height)};
async function profile(p,original){return p.evaluate(original=>{
 const box=x=>{if(!x)return null;const r=x.getBoundingClientRect();return r.width>0&&r.height>0?{x:r.x+scrollX,y:r.y+scrollY,w:r.width,h:r.height}:null};
 const q=s=>document.querySelector(s),main=q('main'),sections=[...document.querySelectorAll('main section')],header=box(q(original?'nav':'header.site-header,header.header-v5')),art=box(original?sections[0]:q('.network-preview,.hero-art')),h1=box(q('h1'));
 const between=(a,b)=>a&&b&&b.y>a.y+a.h?{x:0,y:a.y+a.h,w:innerWidth,h:b.y-a.y-a.h}:null;
 const r={'Header':header,'Hero Typography':between(header,art),'Hero Visualization':art,'Footer':box(q('footer'))};
 const sectionRules={Platform:/whole platform/i,Workflow:/idea into an app/i,Security:/enterprise.grade security/i,Integrations:/connect your company/i,Examples:/next 50 apps/i};
 const selectors={Platform:'#platform',Workflow:'#workflow',Security:'#security',Integrations:'#integrations',Examples:'#examples'};
 const mapping={};
 function visible(x){if(!x||!box(x))return false;for(let y=x;y&&y!==document.body;y=y.parentElement){const s=getComputedStyle(y);if(s.display==='none'||s.visibility==='hidden'||Number(s.opacity)===0)return false;}return true}
 function common(a,b){if(!a||!b)return null;let x=a;while(x&&!x.contains(b))x=x.parentElement;return x}
 function anchors(pattern){return main?[...main.querySelectorAll('*')].filter(x=>pattern.test((x.textContent||'').trim())&&![...x.children].some(y=>pattern.test((y.textContent||'').trim()))):[]}
 for(const [name,re] of Object.entries(sectionRules)){const hits=original?sections.filter(x=>[...x.querySelectorAll('h2')].some(h=>re.test(h.textContent||''))):[q(selectors[name])].filter(Boolean);r[name]=hits.length===1?box(hits[0]):null;mapping[name]={matches:hits.length,ordinal:hits.length===1?sections.indexOf(hits[0]):null}}
 function pair(name,pa,pb){const a=anchors(pa),b=anchors(pb),candidates=[];for(const x of a)for(const y of b){const c=common(x,y);if(c&&c!==main&&c!==document.body&&c!==document.documentElement&&visible(x)&&visible(y)&&visible(c)&&!candidates.includes(c))candidates.push(c)}
 const smallest=candidates.filter(c=>!candidates.some(d=>c!==d&&c.contains(d)));
 const node=smallest.length===1?smallest[0]:null;r[name]=box(node);mapping[name]={anchorA:a.length,anchorB:b.length,visibleA:a.filter(visible).length,visibleB:b.filter(visible).length,candidates:smallest.length,tag:node?.tagName??null,section:node?sections.indexOf(node.closest('section')):null,reason:node?'UNIQUE_VISIBLE_COMMON_ANCESTOR': 'AMBIGUOUS_OR_HIDDEN_HOLD'};}
 if(original){pair('Dashboard',/^Growth overview$/i,/^Acquisition channels$/i);pair('Conversation Mockup',/^Maya Chen$/i,/^Flashboard AI$/i);
 if(r.Dashboard&&r['Conversation Mockup']){const a=r.Dashboard,b=r['Conversation Mockup'];if(a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h){mapping.Dashboard.reason='OVERLAPPING_HOLD';mapping['Conversation Mockup'].reason='OVERLAPPING_HOLD';r.Dashboard=null;r['Conversation Mockup']=null;}}
 }else{r.Dashboard=box(q('.dashboard'));r['Conversation Mockup']=box(q('#conversation'))}
 return {regions:r,mapping,h1,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,sectionCount:sections.length};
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
 const sample=await p.evaluate(()=>{const s=document.querySelector('main section');const nodes=s?[...s.querySelectorAll('*')].slice(0,100).map(x=>{const r=x.getBoundingClientRect(),c=getComputedStyle(x);return {tag:x.tagName,w:r.width,h:r.height,opacity:c.opacity,transform:c.transform,shadow:!!x.shadowRoot}}):[];const surfaces=s?[s,...s.querySelectorAll('*')].map(x=>{const cs=getComputedStyle(x),before=getComputedStyle(x,'::before'),after=getComputedStyle(x,'::after');return {tag:x.tagName,children:x.childElementCount,backgroundImage:cs.backgroundImage!=='none',maskImage:cs.maskImage!=='none',beforeContent:before.content,afterContent:after.content,beforeBackground:before.backgroundImage!=='none',afterBackground:after.backgroundImage!=='none',canvas:x.querySelectorAll('canvas').length,video:x.querySelectorAll('video').length,iframe:x.querySelectorAll('iframe').length,shadow:!!x.shadowRoot}}):[];const tracks=document.getAnimations().filter(a=>s?.contains(a.effect?.target)).slice(0,80).map(a=>({target:a.effect?.target?.tagName,timing:a.effect?.getTiming(),keyframes:a.effect?.getKeyframes?.().slice(0,8)}));return {nodes,tracks,surfaces,scrollY}});report.motion.push({viewport:w,trial,kind:'original',phase,...sample})}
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
    await o.evaluate(()=>Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,3500))]));const before=await profile(o,true);const top=await o.screenshot({animations:'disabled'});const full=PNG.sync.read(await o.screenshot({animations:'disabled',fullPage:true,timeout:25000}));const pr=await profile(o,true);report.profiles.push({viewport:w,trial,kind:'original',...pr});const stable=JSON.stringify(before.regions)===JSON.stringify(pr.regions);if(!stable)report.holds.push({w,trial,status:'REGION_GEOMETRY_SHIFT_HOLD'});
    const values={};for(const v of locals){values[v.name]=diff(top,v.top);for(const region of keys){const m=stable?regionalDiff(full,v.full,pr.regions[region],v.pr.regions[region]):{status:'GEOMETRY_SHIFT_HOLD'};report.regions.push({viewport:w,trial,version:v.name,region,...m,ratio:m.total?m.pixels/m.total:null})}}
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
 summary.mapping=report.profiles.filter(x=>x.kind==='original').map(x=>({viewport:x.viewport,trial:x.trial,mapping:x.mapping}));summary.surfaceSamples=report.motion.filter(x=>x.kind==='original').map(x=>({viewport:x.viewport,trial:x.trial,phase:x.phase,surfaces:x.surfaces}));console.log('V5_FINAL '+JSON.stringify(summary));if(report.errors.length||summary.failed.length)process.exitCode=1;
}
