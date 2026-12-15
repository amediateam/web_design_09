import { mkdir,writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { assetRefs,mapRef,mapSummary,frameworkSignals,assetHostInventory } from './audit-core.mjs';
const target='https://workos.com/atlas?ref=onepagelove';
const report={target,recordedAt:new Date().toISOString(),resources:[],edges:[],maps:[],holds:[]};
const maxBytes=8*1024*1024;
let stopped=false;
async function get(url){
  if(stopped)return {status:'STOPPED'};
  try{
    const r=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(12000),headers:{'User-Agent':'AtlasRecoveryEvidence/1.0'}});
    const record={url,status:r.status,contentType:r.headers.get('content-type'),location:r.headers.get('location')};
    if([401,403,429].includes(r.status)){stopped=true;await r.body?.cancel();return {...record,blocked:true}}
    if(!r.ok){await r.body?.cancel();return record}
    const parts=[];let size=0;
    for await(const part of r.body){size+=part.length;if(size>maxBytes)return {...record,limitExceeded:true};parts.push(part)}
    const bytes=Buffer.concat(parts);return {...record,bytes:size,sha256:createHash('sha256').update(bytes).digest('hex'),body:bytes.toString('utf8'),headers:r.headers}
  }catch(e){return {url,status:'NETWORK_ERROR',error:e.cause?.code||e.name}}
}
function metadata(r){const {body,headers,...rest}=r;return rest}
try{
 const page=await get(target);report.resources.push(metadata(page));
 if(page.body&&page.contentType?.includes('html')){
   report.signals=frameworkSignals(page.body);
   report.assetHosts=assetHostInventory(page.body,target);
   const refs=assetRefs(page.body,target,['https://workos.com','https://dotcom.workos.com']);
   report.discoveredAssets=refs.length;
   if(refs.length>24)report.holds.push('Asset limit: only first 24 direct references inspected');
   for(const url of refs.slice(0,24)){
     if(stopped)break;
     report.edges.push({from:target,to:url,type:'html-reference'});
     const asset=await get(url);report.resources.push(metadata(asset));
     if(!asset.body||asset.contentType?.includes('html'))continue;
     const map=mapRef(asset.body,asset.headers,url);
     if(map.kind==='inline'){
       try{const [head,data]=map.value.split(/,(.*)/s);const raw=head.includes(';base64')?Buffer.from(data,'base64').toString('utf8'):decodeURIComponent(data);report.maps.push({asset:url,kind:map.kind,...mapSummary(raw)})}catch{report.maps.push({asset:url,kind:'inline',valid:false})}
     }else if(map.value&&!stopped){
       const result=await get(map.value);report.resources.push(metadata(result));report.edges.push({from:url,to:map.value,type:map.kind+'-map-candidate'});report.maps.push({asset:url,url:map.value,kind:map.kind,status:result.status,...(result.body?mapSummary(result.body):{valid:false})});
     }else report.maps.push({asset:url,kind:map.kind,valid:false});
   }
 }else report.holds.push('HTML unavailable; no production graph established');
 if(stopped)report.holds.push('Access restriction received; audit stopped without retry');
 report.holds.push('Transitive chunks, runtime consumers, exact source recovery and visual parity not established');
}finally{
 await mkdir('.audit',{recursive:true});
 await writeFile('.audit/production.json',JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify({resources:report.resources.length,maps:report.maps.length,validMaps:report.maps.filter(m=>m.valid).length,holds:report.holds,firstStatus:report.resources[0]?.status,htmlBytes:report.resources[0]?.bytes,htmlHash:report.resources[0]?.sha256,signals:report.signals,assetHosts:report.assetHosts,discoveredAssets:report.discoveredAssets,resourceSummary:report.resources.map(r=>({url:r.url,status:r.status,bytes:r.bytes,sha256:r.sha256})),mapSummary:report.maps}));
}
