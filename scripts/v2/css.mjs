import postcss from 'postcss';
export function cssProfile(body,file){
 const root=postcss.parse(body,{from:undefined});const tokens=new Set(),media=new Set(),keyframes=new Set(),motion=Object.create(null),fonts=new Set();let rules=0,declarations=0,svgData=0;
 root.walkRules(()=>rules++);root.walkAtRules(r=>{if(r.name==='media')media.add(r.params);if(/keyframes$/.test(r.name))keyframes.add(r.params)});
 root.walkDecls(d=>{declarations++;if(d.prop.startsWith('--'))tokens.add(d.prop);if(d.prop==='font-family')fonts.add(d.value.slice(0,150));if(/^(animation|transition|transform|scroll-behavior)/.test(d.prop))motion[d.prop]=(motion[d.prop]||0)+1;if(d.value.includes('data:image/svg+xml'))svgData++});
 return {file,rules,declarations,tokenNames:[...tokens],media:[...media],keyframes:[...keyframes],motion,fonts:[...fonts],svgData};
}
