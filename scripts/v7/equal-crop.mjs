import {PNG} from 'pngjs';import pixelmatch from 'pixelmatch';
// Single common original-relative crop for all three images; no scaling.
export function equalCrop(images,boxes){if(images.length!==3||boxes.length!==3||boxes.some(b=>!b||!['x','y','w','h'].every(k=>Number.isFinite(b[k]))||b.w<=0||b.h<=0))return {status:'UNMAPPED_HOLD'};
 const starts=boxes.map(b=>({x:Math.ceil(b.x),y:Math.ceil(b.y)}));const ox=Math.max(0,...starts.map(b=>-b.x)),oy=Math.max(0,...starts.map(b=>-b.y));
 const w=Math.min(...boxes.map((b,i)=>Math.min(Math.floor(b.x+b.w),images[i].width)-starts[i].x))-ox;
 const h=Math.min(...boxes.map((b,i)=>Math.min(Math.floor(b.y+b.h),images[i].height)-starts[i].y))-oy;
 if(w<=0||h<=0)return {status:'EMPTY_HOLD'};
 const crops=images.map((im,i)=>{const p=new PNG({width:w,height:h});PNG.bitblt(im,p,starts[i].x+ox,starts[i].y+oy,w,h,0,0);return p});
 const diff=(a,b)=>pixelmatch(a.data,b.data,null,w,h,{threshold:.1});let exact=0;for(let i=0;i<crops[1].data.length;i+=4)if(crops[1].data[i]!==crops[2].data[i]||crops[1].data[i+1]!==crops[2].data[i+1]||crops[1].data[i+2]!==crops[2].data[i+2])exact++;
 return {status:'MEASURED',w,h,total:w*h,coverage:w*h/(boxes[0].w*boxes[0].h),v6Pixels:diff(crops[0],crops[1]),v7Pixels:diff(crops[0],crops[2]),localPixels:diff(crops[1],crops[2]),localExactRGB:exact};}
