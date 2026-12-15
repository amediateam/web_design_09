import {parse} from 'parse5';
import ts from 'typescript';
export function htmlProfile(html){
 const counts=Object.create(null),flight=[],scriptSources=[],headings=[],svg=[],sections=[],inlineScripts=[];
 const root=parse(html);const text=n=>n.nodeName==='#text'?n.value:(n.childNodes||[]).map(text).join('');
 const attr=(n,k)=>n.attrs?.find(x=>x.name===k)?.value;
 function walk(n){
  if(n.tagName){
   counts[n.tagName]=(counts[n.tagName]||0)+1;
   if(/^h[1-6]$/.test(n.tagName))headings.push({tag:n.tagName,length:text(n).trim().length});
   if(['main','section','article','header','footer','nav'].includes(n.tagName))sections.push({tag:n.tagName,id:attr(n,'id')||null,children:n.childNodes?.length||0});
   if(n.tagName==='svg')svg.push({viewBox:attr(n,'viewBox')||attr(n,'viewbox')||null,width:attr(n,'width')||null,height:attr(n,'height')||null,children:n.childNodes?.length||0});
   if(n.tagName==='script'){
    const src=attr(n,'src');if(src)scriptSources.push(src);else{
     const body=text(n);inlineScripts.push(body.length);
     if(body.includes('__next_f')){const sf=ts.createSourceFile('inline.js',body,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
      function visit(x){if(ts.isCallExpression(x)&&ts.isPropertyAccessExpression(x.expression)&&x.expression.name.text==='push'&&x.expression.expression.getText(sf).includes('__next_f')&&x.arguments[0]&&ts.isArrayLiteralExpression(x.arguments[0])){
       const [type,payload]=x.arguments[0].elements;if(type&&ts.isNumericLiteral(type))flight.push({type:Number(type.text),payload:payload&&ts.isStringLiteral(payload)?payload.text:null});
      }ts.forEachChild(x,visit)}visit(sf);
     }
    }
   }
  }for(const c of n.childNodes||[])walk(c);
 }walk(root);
 const stream=flight.filter(x=>x.type===1&&x.payload!==null).map(x=>x.payload).join('');
 const rows=[],imports=[];for(const line of stream.split('\n')){
  const m=/^([0-9a-f]+):([A-Z]?)(.*)$/.exec(line);if(!m)continue;
  rows.push({id:m[1],kind:m[2]||'MODEL',length:m[3].length});
  if(m[2]==='I'){try{const a=JSON.parse(m[3]);if(Array.isArray(a))imports.push({row:m[1],moduleId:typeof a[0]==='number'||typeof a[0]==='string'?String(a[0]):null,chunks:Array.isArray(a[1])?a[1].filter(v=>typeof v==='string'&&/\.js(?:\?|$)/.test(v)):[],exportName:typeof a[2]==='string'&&/^[\w$]{1,80}$/.test(a[2])?a[2]:null})}catch{}}
 }
 return {counts,headings,sections,svg,scriptSources,inlineScripts,flight:{pushes:flight.length,types:flight.map(x=>x.type),textLength:stream.length,rows,imports,limitation:'Line-oriented metadata only; not a complete Flight decoder or proof of server source.'}};
}
