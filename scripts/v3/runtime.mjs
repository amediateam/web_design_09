import ts from 'typescript';
// Static evidence only. No execution of original bundles.
const signatures=['getDefaultTransition','measureViewportBox','calcProjection','scheduleRender','resolveTargetDelta','getVelocity','animate','getAnimations','requestAnimationFrame','cancelAnimationFrame','IntersectionObserver','ResizeObserver','prefers-reduced-motion','useReducedMotion','useMotionValue','layoutId','framer-motion','motion/react','gsap','ScrollTrigger','Lenis','THREE','WebGLRenderingContext','TURBOPACK'];
export function runtimeProfile(code,file){
 const sf=ts.createSourceFile(file,code,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
 const evidence=Object.create(null),bindings=[],calls=Object.create(null);
 const add=(name,n)=>{const r=evidence[name]??={count:0,offsets:[]};r.count++;if(r.offsets.length<12)r.offsets.push(n.getStart(sf))};
 function walk(n){
  if(ts.isIdentifier(n)||ts.isStringLiteral(n)){if(signatures.includes(n.text))add(n.text,n)}
  if(ts.isCallExpression(n)&&ts.isPropertyAccessExpression(n.expression)){const op=n.expression.name.text;if(['r','i','s','l','A','q','v','L'].includes(op))calls[op]=(calls[op]||0)+1}
  if(/turbopack-/.test(file)){
   if(ts.isPropertyAssignment(n)||ts.isMethodDeclaration(n)){const name=n.name?.getText(sf)?.replace(/^['"]|['"]$/g,'');if(['r','i','s','l','A','q','v','L'].includes(name)){const val=ts.isPropertyAssignment(n)?n.initializer:n;bindings.push({op:name,offset:n.getStart(sf),kind:ts.SyntaxKind[val.kind],parameters:val.parameters?.length??null,initializerIdentifier:ts.isIdentifier(val)?val.text:null})}}
   if(ts.isBinaryExpression(n)&&n.operatorToken.kind===ts.SyntaxKind.EqualsToken&&ts.isPropertyAccessExpression(n.left)&&['r','i','s','l','A','q','v','L'].includes(n.left.name.text))bindings.push({op:n.left.name.text,offset:n.getStart(sf),kind:ts.SyntaxKind[n.right.kind],initializerIdentifier:ts.isIdentifier(n.right)?n.right.text:null});
  }
  ts.forEachChild(n,walk)
 }
 walk(sf);return {file,evidence,bindings,calls,limitation:'Static signatures and assignment candidates, not verified runtime semantics.'}
}
export function chunkURL(literal,base){
 if(!/^(?:\/_next\/)?static\/chunks\/[\w.~-]+\.(?:js|css)$/.test(literal))return null;
 const u=new URL('/_next/'+literal.replace(/^\/_next\//,''),base);
 if(u.origin!=='https://dotcom.workos.com')return null;
 const deployment=new URL(base).searchParams.get('dpl');if(deployment)u.searchParams.set('dpl',deployment);
 return u.href;
}
