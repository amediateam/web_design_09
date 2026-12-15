import ts from 'typescript';
export function graph(code,file){
 const sf=ts.createSourceFile(file,code,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
 const opts={allowJs:true,noLib:true,noResolve:true};
 const host=ts.createCompilerHost(opts);host.getSourceFile=n=>n===file?sf:undefined;host.fileExists=n=>n===file;host.readFile=n=>n===file?code:undefined;
 const checker=ts.createProgram([file],opts,host).getTypeChecker();
 const factories=[],edges=[],chunkRefs=new Set(),runtimeOps=Object.create(null),candidates=Object.create(null);
 const fn=n=>ts.isArrowFunction(n)||ts.isFunctionExpression(n);
 function visit(n){
  if(ts.isStringLiteral(n)&&/^(?:\/_next\/)?static\/chunks\/[\w.~-]+\.(?:js|css)$/.test(n.text))chunkRefs.add(n.text);
  if(ts.isCallExpression(n)&&ts.isPropertyAccessExpression(n.expression)&&n.expression.name.text==='push'&&/\bTURBOPACK\b/.test(n.expression.expression.getText(sf))&&n.arguments[0]&&ts.isArrayLiteralExpression(n.arguments[0])){
   let ids=[];
   for(const x of n.arguments[0].elements){
    if(ts.isNumericLiteral(x)){ids.push(x.text);continue}
    if(!fn(x)||!ids.length){ids=[];continue}
    const group=ids;ids=[];const ctx=x.parameters[0]?.name;
    const sym=ctx&&ts.isIdentifier(ctx)?checker.getSymbolAtLocation(ctx):undefined;
    const ops=Object.create(null),exportNames=new Set();
    function walk(y){
     if(sym&&ts.isCallExpression(y)&&ts.isPropertyAccessExpression(y.expression)&&ts.isIdentifier(y.expression.expression)&&checker.getSymbolAtLocation(y.expression.expression)===sym){
      const op=y.expression.name.text;ops[op]=(ops[op]||0)+1;runtimeOps[op]=(runtimeOps[op]||0)+1;
      const a=y.arguments[0];
      if(a&&ts.isNumericLiteral(a)){candidates[op]=(candidates[op]||0)+1;for(const id of group)edges.push({from:id,to:a.text,op,offset:y.getStart(sf),status:'BOUND_CONTEXT_CANDIDATE'})}
      if(op==='s'&&a&&ts.isArrayLiteralExpression(a))for(const v of a.elements)if(ts.isStringLiteral(v)&&/^[A-Za-z_$][\w$]{0,80}$/.test(v.text))exportNames.add(v.text);
     }
     ts.forEachChild(y,walk);
    }
    walk(x.body);factories.push({ids:group,offset:x.getStart(sf),length:x.getWidth(sf),ops,exportNames:[...exportNames]});
   }
  }
  ts.forEachChild(n,visit);
 }
 visit(sf);return {file,diagnostics:sf.parseDiagnostics.length,factories,edges,chunkRefs:[...chunkRefs],runtimeOps,candidates};
}
export function consolidate(records){
 const modules=new Map(),all=[];
 for(const r of records)for(const f of r.factories)for(const id of f.ids){const a=modules.get(id)||[];a.push({file:r.file,offset:f.offset,length:f.length});modules.set(id,a)}
 for(const r of records)for(const e of r.edges)all.push({...e,file:r.file,resolved:modules.has(e.to)});
 const unique=[...new Map(all.map(e=>[[e.from,e.to,e.op].join(':'),e])).values()];
 return {modules:[...modules].map(([id,locations])=>({id,locations})),duplicates:[...modules].filter(([,v])=>v.length>1).map(([id,locations])=>({id,locations})),edges:unique,rawEdges:all.length,unresolved:unique.filter(e=>!e.resolved).length};
}
