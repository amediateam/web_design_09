// Independent application of the measured timing families to synthetic preview text.
// All animation effects are released after finishing; no retained compositing style.
const revealTiming={opacity:{duration:200,start:300,end:2550,easing:'cubic-bezier(0.33, 1, 0.68, 1)'},clip:{duration:1850,delays:[300,450,600,750,900],easing:'cubic-bezier(0.4, 0, 0.2, 1)'},panel:{duration:800,delays:[0,80],easing:'cubic-bezier(0.16, 1, 0.3, 1)'}} as const;
export function attachContainerReveal(stage:HTMLDivElement,played?:{current:boolean}){
 const media=matchMedia('(prefers-reduced-motion: reduce)');let observer:IntersectionObserver|undefined,animations:Animation[]=[],done=played?.current??false,disposed=false,generation=0;
 const opacity=[...stage.querySelectorAll<HTMLElement>('[data-v76-track="opacity"]')],clip=[...stage.querySelectorAll<HTMLElement>('[data-v76-track="clipPath"]')],heading=stage.closest('section')?.querySelector<HTMLElement>('.v80-copy-content'),panels=heading?[heading,stage]:[];
 const cancel=()=>{generation++;observer?.disconnect();for(const a of animations)a.cancel();animations=[]};
 const start=()=>{if(done||disposed||media.matches)return;done=true;if(played)played.current=true;observer?.disconnect();const g=++generation;stage.dataset.state='running';
  const animate=(node:HTMLElement,frames:Keyframe[],duration:number,delay:number,easing:string)=>node.animate(frames,{duration,delay,easing,fill:'both'});
  animations=[...panels.map((n,i)=>animate(n,[{opacity:0,translate:'0px 18px'},{opacity:1,translate:'none'}],800,revealTiming.panel.delays[i],revealTiming.panel.easing)),...opacity.map((n,i)=>animate(n,[{opacity:0},{opacity:1}],200,300+i*2250/35,revealTiming.opacity.easing)),...clip.map((n,i)=>animate(n,[{clipPath:'inset(0px 100% 0px 0px)'},{clipPath:'inset(0px 0% 0px 0px)'}],1850,revealTiming.clip.delays[i],revealTiming.clip.easing))];
  Promise.all(animations.map(a=>a.finished)).then(()=>{if(disposed||g!==generation)return;for(const a of animations)a.cancel();animations=[];stage.dataset.state='settled'}).catch(()=>{});
 };
 const configure=()=>{cancel();if(opacity.length!==36||clip.length!==5||panels.length!==2){stage.dataset.state='count-error';return}if(media.matches){done=true;if(played)played.current=true;stage.dataset.state='reduced';return}if(done){stage.dataset.state='settled';return}stage.dataset.state='armed';observer=new IntersectionObserver(entries=>{if(entries.some(x=>x.isIntersecting))start()});observer.observe(stage.closest('section')||stage)};
 media.addEventListener('change',configure);configure();return()=>{disposed=true;cancel();media.removeEventListener('change',configure);delete stage.dataset.state};
}
