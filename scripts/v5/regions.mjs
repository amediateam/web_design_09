import {PNG} from 'pngjs';import pixelmatch from 'pixelmatch';
// Local-origin region alignment, equal-sized top-left intersection, no rescaling.
export function regionalDiff(a,b,ra,rb,cap=800){
 if(!ra||!rb)return {status:'UNMAPPED_HOLD'};
 const ax=Math.max(0,Math.ceil(ra.x)),ay=Math.max(0,Math.ceil(ra.y)),bx=Math.max(0,Math.ceil(rb.x)),by=Math.max(0,Math.ceil(rb.y));
 const w=Math.floor(Math.min(ra.w,rb.w,a.width-ax,b.width-bx)),h=Math.floor(Math.min(ra.h,rb.h,a.height-ay,b.height-by,cap));
 if(w<=0||h<=0)return {status:'EMPTY_HOLD'};
 const x=new PNG({width:w,height:h}),y=new PNG({width:w,height:h});PNG.bitblt(a,x,ax,ay,w,h,0,0);PNG.bitblt(b,y,bx,by,w,h,0,0);
 return {status:'MEASURED',width:w,height:h,pixels:pixelmatch(x.data,y.data,null,w,h,{threshold:.1}),total:w*h,coverageOriginal:w*h/(ra.w*ra.h),coverageLocal:w*h/(rb.w*rb.h),geometry:{original:ra,local:rb}};
}
