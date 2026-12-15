export function assetRefs(html,base,allowedOrigins=[new URL(base).origin]){
  const refs=new Set();
  for(const tag of html.matchAll(/<(?:script|link)\b[^>]*>/gi)){
    for(const a of tag[0].matchAll(/\b(?:src|href)\s*=\s*["']([^"']+)["']/gi)){
      try{const u=new URL(a[1].replaceAll('&amp;','&'),base);if(allowedOrigins.includes(u.origin)&&/\.(?:m?js|css)$/i.test(u.pathname))refs.add(u.href)}catch{}
    }
  }return [...refs];
}
export function mapRef(body,headers,base){
  const matches=[...body.matchAll(/(?:\/\/[#@]|\/\*[#@])\s*sourceMappingURL\s*=\s*([^\s*]+)/g)];
  const ref=headers.get('sourcemap')||headers.get('x-sourcemap')||matches.at(-1)?.[1];
  if(ref?.startsWith('data:'))return {kind:'inline',value:ref};
  try{const u=new URL(ref||new URL(base).pathname+'.map',base);return u.origin===new URL(base).origin?{kind:ref?'declared':'adjacent',value:u.href}:{kind:'external',value:null}}catch{return {kind:'invalid',value:null}}
}
export function mapSummary(raw){
  try{const m=JSON.parse(raw);if(m.version!==3||(!Array.isArray(m.sources)&&!Array.isArray(m.sections)))return {valid:false};return {valid:true,sources:m.sources?.length??null,embedded:m.sourcesContent?.filter(s=>typeof s==='string').length??null,indexed:Array.isArray(m.sections)}}catch{return {valid:false}}
}
export function frameworkSignals(html){return {nextAssets:html.includes('/_next/'),nextData:html.includes('__NEXT_DATA__'),nextFlight:html.includes('self.__next_f'),viteMarker:html.includes('__vitePreload')||html.includes('/@vite/client')}}

export function assetHostInventory(html,base){
 const counts={};
 for(const tag of html.matchAll(/<(?:script|link)\b[^>]*>/gi)){
  for(const a of tag[0].matchAll(/\b(?:src|href)\s*=\s*["']([^"']+)["']/gi)){
   try{const u=new URL(a[1].replaceAll('&amp;','&'),base);if(/^https?:$/.test(u.protocol)&&/\.(?:m?js|css)$/i.test(u.pathname))counts[u.origin]=(counts[u.origin]||0)+1}catch{}
  }
 }return counts;
}
