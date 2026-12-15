import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {graph,consolidate} from './v2/graph.mjs';
import {cssProfile} from './v2/css.mjs';
import {runtimeProfile,chunkURL} from './v3/runtime.mjs';
import {semanticProfile,factoryFingerprints,duplicateReport} from './v4/semantics.mjs';
const fingerprints=[],semantics=[];
const inv=JSON.parse(await readFile('evidence/production-inventory-v1.json','utf8'));
const initial=inv.resourceSummary.filter(r=>r.status===200&&new URL(r.url).origin==='https://dotcom.workos.com');
const v2=JSON.parse(await readFile('evidence/v2-static-summary.json','utf8'));
const queue=initial.map(x=>({...x,depth:0})),seen=new Set(queue.map(x=>x.url)),edges=[],records=[],graphs=[],profiles=[],css=[];
for(const literal of v2.chunkRefs){const url=chunkURL(literal,initial[0].url);if(url&&!seen.has(url)){seen.add(url);queue.push({url,depth:1});edges.push({from:'V2_FROZEN_CHUNK_LITERALS',to:url,literal})}}
const max=56,maxDepth=3;let stopped=false;
for(let i=0;i<queue.length&&i<max&&!stopped;i++){
 const t=queue[i];const row={url:t.url,depth:t.depth};records.push(row);
 try{
  const r=await fetch(t.url,{redirect:'manual',signal:AbortSignal.timeout(12000),headers:{'User-Agent':'AtlasRecoveryEvidence/1.0'}});
  row.http=r.status;if([401,403,429].includes(r.status))stopped=true;
  if(!r.ok){await r.body?.cancel();row.status='HTTP_HOLD';continue}
  const parts=[];let size=0;for await(const p of r.body){size+=p.length;if(size>8*1024*1024)break;parts.push(p)}
  if(size>8*1024*1024){row.status='SIZE_LIMIT';continue}
  const b=Buffer.concat(parts);row.bytes=size;row.sha256=createHash('sha256').update(b).digest('hex');
  row.status=t.sha256?(row.sha256===t.sha256?'HASH_MATCH':'HASH_MISMATCH'):'NEW_OBSERVED';
  if(row.status==='HASH_MISMATCH'||r.headers.get('content-type')?.includes('text/html'))continue;
  const p=new URL(t.url).pathname,body=b.toString('utf8');
  if(p.endsWith('.css')){css.push(cssProfile(body,p));continue}
  const g=graph(body,p);graphs.push(g);profiles.push(runtimeProfile(body,p));fingerprints.push(...factoryFingerprints(body,g));if(p.includes('turbopack-'))semantics.push(...semanticProfile(body,p));
  for(const literal of g.chunkRefs){const url=chunkURL(literal,t.url);if(!url)continue;edges.push({from:t.url,to:url,literal});if(!seen.has(url)&&t.depth<maxDepth){seen.add(url);queue.push({url,depth:t.depth+1})}}
 }catch(e){row.status='ERROR';row.error=e.name}
}
const g=consolidate(graphs),bindings=profiles.flatMap(x=>x.bindings.map(b=>({...b,file:x.file})));
const signatures=Object.create(null);for(const p of profiles)for(const [k,v] of Object.entries(p.evidence))signatures[k]=(signatures[k]||0)+v.count;
const seedUrls=v2.chunkRefs.map(x=>chunkURL(x,initial[0].url));const summary={baselineAssets:initial.length,baselineMatches:records.filter(r=>r.status==='HASH_MATCH').length,seedReferences:seedUrls.length,seedResolved:records.filter(r=>seedUrls.includes(r.url)&&['HASH_MATCH','NEW_OBSERVED'].includes(r.status)).length,newAssets:records.filter(r=>r.status==='NEW_OBSERVED').length,attempts:records.length,queueLength:queue.length,js:graphs.length,css:css.length,factories:graphs.reduce((n,x)=>n+x.factories.length,0),modules:g.modules.length,duplicates:g.duplicates.length,edges:g.edges.length,unresolved:g.unresolved,astErrors:graphs.reduce((n,x)=>n+x.diagnostics,0),resourceEdges:edges.length,runtimeBindings:bindings,signatures,stopped,holds:records.filter(r=>!['HASH_MATCH','NEW_OBSERVED'].includes(r.status)).map(r=>({url:r.url,status:r.status,http:r.http})),unvisited:queue.slice(records.length).map(r=>r.url),depthLimit:maxDepth,requestLimit:max,transitiveClosure:'HOLD_DYNAMIC_REFERENCES_NOT_PROVEN'};
const duplicateEvidence=duplicateReport(fingerprints);summary.duplicateEvidence=duplicateEvidence;summary.semanticCandidates=semantics;summary.assetInventory=records.map(({url,status,sha256,bytes,http})=>({url,status,sha256,bytes,http}));
await mkdir('.audit',{recursive:true});await writeFile('.audit/v4-static.json',JSON.stringify({summary,records,edges,graph:g,profiles,css,duplicateEvidence,semantics},null,2));console.log('V4_STATIC '+JSON.stringify(summary));
