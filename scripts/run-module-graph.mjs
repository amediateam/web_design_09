import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {scanModules} from './module-graph.mjs';
const baseline=JSON.parse(await readFile('evidence/production-inventory-v1.json','utf8'));
const targets=baseline.resourceSummary.filter(r=>r.status===200&&new URL(r.url).pathname.endsWith('.js')&&new URL(r.url).origin==='https://dotcom.workos.com');
const records=[];let stopped=false;
for(const target of targets){
 if(stopped)break;
 try{
  const r=await fetch(target.url,{redirect:'manual',signal:AbortSignal.timeout(12000),headers:{'User-Agent':'AtlasRecoveryEvidence/1.0'}});
  if([401,403,429].includes(r.status))stopped=true;
  if(!r.ok){await r.body?.cancel();records.push({url:target.url,status:r.status});continue}
  const parts=[];let bytes=0;
  for await(const p of r.body){bytes+=p.length;if(bytes>8*1024*1024)break;parts.push(p)}
  if(bytes>8*1024*1024){records.push({url:target.url,status:'SIZE_LIMIT'});continue}
  const b=Buffer.concat(parts),sha256=createHash('sha256').update(b).digest('hex');
  if(sha256!==target.sha256){records.push({url:target.url,status:'HASH_MISMATCH',sha256});continue}
  records.push({url:target.url,status:'HASH_MATCH',sha256,...scanModules(b.toString('utf8'),new URL(target.url).pathname)});
 }catch(e){records.push({url:target.url,status:'NETWORK_ERROR',error:e.cause?.code||e.name})}
}
const scanned=records.filter(r=>r.status==='HASH_MATCH');
const ids=[...new Set(scanned.flatMap(r=>r.registrations.flatMap(x=>x.ids)))];
const summary={targets:targets.length,hashMatches:scanned.length,registrations:scanned.reduce((n,r)=>n+r.registrations.length,0),uniqueIds:ids.length,lexicalEdges:scanned.reduce((n,r)=>n+r.edges.length,0),parseDiagnostics:scanned.reduce((n,r)=>n+r.diagnostics,0),files:records.map(r=>({url:r.url,status:r.status,registrations:r.registrations?.length,edges:r.edges?.length,calls:r.calls})),hold:'Lexical candidates only; no verified runtime semantics or transitive closure.'};
await mkdir('.audit',{recursive:true});await writeFile('.audit/module-graph.json',JSON.stringify({summary,records},null,2));
console.log(JSON.stringify(summary));
