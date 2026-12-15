import ts from 'typescript';
export function scanModules(code,file){
 const sf=ts.createSourceFile(file,code,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
 const registrations=[],edges=[],calls={},diagnostics=sf.parseDiagnostics.length;
 const fn=n=>ts.isArrowFunction(n)||ts.isFunctionExpression(n);
 function visit(node){
  if(ts.isCallExpression(node)&&ts.isPropertyAccessExpression(node.expression)&&node.expression.name.text==='push'&&node.expression.expression.getText(sf).includes('TURBOPACK')&&node.arguments[0]&&ts.isArrayLiteralExpression(node.arguments[0])){
   const items=node.arguments[0].elements;let ids=[];
   for(const x of items){
    if(ts.isNumericLiteral(x)){ids.push(x.text);continue}
    if(fn(x)&&ids.length){
     const group=ids;ids=[];const ctx=x.parameters[0]?.name;
     const alias=ctx&&ts.isIdentifier(ctx)?ctx.text:null;
     registrations.push({ids:group,offset:x.getStart(sf),length:x.getWidth(sf),context:alias});
     function body(n){
      if(alias&&ts.isCallExpression(n)&&ts.isPropertyAccessExpression(n.expression)&&ts.isIdentifier(n.expression.expression)&&n.expression.expression.text===alias){
       const op=n.expression.name.text;calls[op]=(calls[op]||0)+1;
       const first=n.arguments[0];if(first&&ts.isNumericLiteral(first))for(const id of group)edges.push({from:id,to:first.text,op,offset:n.getStart(sf),status:'LEXICAL_CANDIDATE'});
      }
      ts.forEachChild(n,body)
     }
     body(x.body);
    }else ids=[];
   }
  }
  ts.forEachChild(node,visit)
 }
 visit(sf);
 return {file,diagnostics,registrations,edges,calls};
}
