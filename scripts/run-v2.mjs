import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {graph,consolidate} from './v2/graph.mjs';
import {htmlProfile} from './v2/html.mjs';
import {cssProfile} from './v2/css.mjs';
const baseline=JSON.parse(await readFile('evidence/production-inventory-v1.json','utf8'));
const records=[],js=[],css=[];let html=null,stopped=false;
for(const t of baseline.resourceSummary.filter(x=>x.status===200)){
 if(stopped)break;
 try{
  const r=await fetch(t.url,{redirect:'manual',signal:AbortSignal.timeout(15000),headers:{'User-Agent':'AtlasRecoveryEvidence/1.0'}});
  if([401,403,429].includes(r.status))stopped=true;
  if(!r.ok){await r.body?.cancel();records.push({url:t.url,status:r.status});continue}
  const parts=[];let size=0;for await(const p of r.body){size+=p.length;if(size>8*1024*1024)break;parts.push(p)}
  if(size>8*1024*1024){records.push({url:t.url,status:'LIMIT'});continue}
  const b=Buffer.concat(parts),sha256=createHash('sha256').update(b).digest('hex'),match=sha256===t.sha256;
  const path=new URL(t.url).pathname;
  const record={url:t.url,sha256,bytes:size,status:match?'HASH_MATCH':'HASH_MISMATCH'};
  records.push(record);
  if(!match&&path!=='/atlas')continue;
  try{if(path.endsWith('.js'))js.push(graph(b.toString('utf8'),path));else if(path.endsWith('.css'))css.push(cssProfile(b.toString('utf8'),path));else if(path==='/atlas')html={baselineMatch:match,...htmlProfile(b.toString('utf8'))};}catch(e){record.parseError=e.name}
 }catch(e){records.push({url:t.url,status:'NETWORK_ERROR',error:e.name})}
}
const g=consolidate(js),ids=new Set(g.modules.map(x=>x.id));const imports=(html?.flight.imports||[]).map(i=>({...i,moduleKnown:ids.has(i.moduleId)}));
const summary={targets:25,processed:records.length,hashMatches:records.filter(r=>r.status==='HASH_MATCH').length,js:js.length,css:css.length,factories:js.reduce((a,r)=>a+r.factories.length,0),modules:g.modules.length,duplicateIds:g.duplicates.length,rawEdges:g.rawEdges,uniqueEdges:g.edges.length,unresolvedEdges:g.unresolved,astErrors:js.reduce((a,r)=>a+r.diagnostics,0),chunkRefs:[...new Set(js.flatMap(r=>r.chunkRefs))],flightPushes:html?.flight.pushes,flightRows:html?.flight.rows.length,flightImports:imports.length,flightKnown:imports.filter(x=>x.moduleKnown).length,htmlBaselineMatch:html?.baselineMatch,domCounts:html?.counts,svgCount:html?.svg.length,cssRules:css.reduce((a,r)=>a+r.rules,0),cssTokens:[...new Set(css.flatMap(r=>r.tokenNames))].length,media:[...new Set(css.flatMap(r=>r.media))].slice(0,50),keyframes:[...new Set(css.flatMap(r=>r.keyframes))].length,stopped};
await mkdir('.audit',{recursive:true});await writeFile('.audit/v2-static.json',JSON.stringify({summary,records,js,graph:g,html,css,imports},null,2));console.log('V2_STATIC '+JSON.stringify(summary));
