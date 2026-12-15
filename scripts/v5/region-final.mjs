import {PNG} from 'pngjs';import pixelmatch from 'pixelmatch';
// Compare shared region-relative pixel offsets. Reject invalid boxes; clip to BOTH regions and images.
export function cropPlan(a,b,ra,rb,cap=800){
 if(!ra||!rb)return {status:'UNMAPPED_HOLD'};
 if(![ra,rb].every(r=>['x','y','w','h'].every(k=>Number.isFinite(r[k]))&&r.w>0&&r.h>0))return {status:'INVALID_BOX_HOLD'};
 const ax=Math.ceil(ra.x),ay=Math.ceil(ra.y),bx=Math.ceil(rb.x),by=Math.ceil(rb.y);
 const ox=Math.max(0,-ax,-bx),oy=Math.max(0,-ay,-by);
 const ex=Math.min(Math.floor(ra.x+ra.w)-ax,Math.floor(rb.x+rb.w)-bx,a.width-ax,b.width-bx);
 const ey=Math.min(Math.floor(ra.y+ra.h)-ay,Math.floor(rb.y+rb.h)-by,a.height-ay,b.height-by,oy+cap);
 const w=ex-ox,h=ey-oy;
 if(w<=0||h<=0)return {status:'EMPTY_HOLD'};
 return {status:'MEASURED',ax:ax+ox,ay:ay+oy,bx:bx+ox,by:by+oy,w,h};
}
export function regionalDiffFinal(a,b,ra,rb,cap=800){
 const p=cropPlan(a,b,ra,rb,cap);if(p.status!=='MEASURED')return p;
 const {ax,ay,bx,by,w,h}=p,x=new PNG({width:w,height:h}),y=new PNG({width:w,height:h});
 PNG.bitblt(a,x,ax,ay,w,h,0,0);PNG.bitblt(b,y,bx,by,w,h,0,0);
 return {status:'MEASURED',width:w,height:h,pixels:pixelmatch(x.data,y.data,null,w,h,{threshold:.1}),total:w*h,coverageOriginal:w*h/(ra.w*ra.h),coverageLocal:w*h/(rb.w*rb.h),geometry:{original:ra,local:rb},crop:p};
}
