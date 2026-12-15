// Quantization model from observed black-on-white mask. No fitted holdout parameters.
export function predict(mask,fg){if(!Number.isInteger(mask)||mask<0||mask>255||!Array.isArray(fg)||fg.length!==3)throw Error('invalid sample');return fg.map(c=>Math.round(255-(255-c)*(255-mask)/255))}
export function maskInterval(mask){return [Math.max(0,(254.5-mask)/255),Math.min(1,(255.5-mask)/255)]}
export function predictInterval(mask,fg){const [lo,hi]=maskInterval(mask);return fg.map(c=>[Math.round(255-(255-c)*hi),Math.round(255-(255-c)*lo)])}
export function visibleBox(r,w,h){return Math.max(0,Math.min(r.x+r.w,w)-Math.max(r.x,0))*Math.max(0,Math.min(r.y+r.h,h)-Math.max(r.y,0))}
