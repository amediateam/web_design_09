import ts from 'typescript';
import {createHash} from 'node:crypto';
const ops=new Set(['r','i','s','l','A','q','v','L']);
export function semanticProfile(code,file){
 const sf=ts.createSourceFile(file,code,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
 const opts={allowJs:true,noLib:true,noResolve:true};
 const host=ts.createCompilerHost(opts);host.getSourceFile=n=>n===file?sf:undefined;host.fileExists=n=>n===file;host.readFile=n=>n===file?code:undefined;
 const checker=ts.createProgram([file],opts,host).getTypeChecker();
 const records=[];
 function resolve(n){if(!ts.isIdentifier(n))return n;const d=checker.getSymbolAtLocation(n)?.valueDeclaration;if(d&&ts.isFunctionDeclaration(d))return d;if(d&&ts.isVariableDeclaration(d)&&d.initializer)return d.initializer;return n}
 function visit(n){
  let name,val;
  if(ts.isPropertyAssignment(n)){name=n.name.getText(sf).replace(/^['"]|['"]$/g,'');val=n.initializer}
  if(ts.isBinaryExpression(n)&&n.operatorToken.kind===ts.SyntaxKind.EqualsToken&&ts.isPropertyAccessExpression(n.left)){name=n.left.name.text;val=n.right}
  if(ops.has(name)&&val){
   const f=resolve(val),calls=new Set(),properties=new Set(),globals=new Set();let returns=0,throws=0,awaits=0;
   function body(x){
    if(ts.isCallExpression(x)){if(ts.isPropertyAccessExpression(x.expression))calls.add(x.expression.name.text);else if(ts.isIdentifier(x.expression))calls.add(x.expression.text)}
    if(ts.isPropertyAccessExpression(x))properties.add(x.name.text);
    if(ts.isIdentifier(x)&&['Promise','Object','Map','Set','document','globalThis','URL','Error','Symbol','Reflect','fetch','WebAssembly'].includes(x.text))globals.add(x.text);
    if(ts.isReturnStatement(x))returns++;if(ts.isThrowStatement(x))throws++;if(ts.isAwaitExpression(x))awaits++;
    ts.forEachChild(x,body)
   }body(f);
   const p=[...properties],c=[...calls],g=[...globals];let hypothesis='UNCLASSIFIED';
   if(g.includes('document')||p.includes('createElement')||p.includes('appendChild'))hypothesis='DOM_RESOURCE_LOADING_CANDIDATE';
   else if(g.includes('Promise')||awaits)hypothesis='ASYNC_OPERATION_CANDIDATE';
   else if(c.includes('defineProperty')||c.includes('defineProperties'))hypothesis='EXPORT_OR_DESCRIPTOR_CANDIDATE';
   records.push({op:name,offset:n.getStart(sf),resolvedOffset:f.getStart(sf),kind:ts.SyntaxKind[f.kind],parameters:f.parameters?.length??null,calls:c,properties:p,globals:g,returns,throws,awaits,hypothesis});
  }
  ts.forEachChild(n,visit)
 }visit(sf);return records;
}
export function factoryFingerprints(code,g){return g.factories.flatMap(f=>{const digest=createHash('sha256').update(code.slice(f.offset,f.offset+f.length)).digest('hex');return f.ids.map(id=>({id,file:g.file,offset:f.offset,length:f.length,sha256:digest}))})}
export function duplicateReport(rows){const m=new Map();for(const r of rows){const a=m.get(r.id)||[];a.push(r);m.set(r.id,a)}return [...m].filter(([,a])=>a.length>1).map(([id,locations])=>({id,locations,classification:new Set(locations.map(x=>x.sha256)).size===1?'BYTE_IDENTICAL_FACTORY':'DISTINCT_FACTORY_BYTES_HOLD'}))}
