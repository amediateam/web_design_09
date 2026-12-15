import {parseNumeric} from '../v82/oracle.mjs';
// A mutation callback sees final state, not the timestamp of each write.
export function collapseBatch(records,finals){const map=new Map();for(const r of records){const a=map.get(r.i)||[];a.push(r);map.set(r.i,a)}return [...map].map(([i,a])=>({i,writes:a.length,firstOld:a[0].old,final:finals[i],parsed:parseNumeric(finals[i]),ambiguous:a.length>1}))}
export function jointMask(mask,fg,observed){let lo=Math.max(0,mask-.5),hi=Math.min(255,mask+.5),upperOpen=false;for(let i=0;i<3;i++){const d=255-fg[i];if(d===0){if(observed[i]!==255)return {lo,hi,feasible:false};continue}const a=255*(observed[i]-fg[i])/d,b=255*(observed[i]+1-fg[i])/d;lo=Math.max(lo,a);if(b<=hi){hi=b;upperOpen=true}}return {lo,hi,upperOpen,feasible:lo<hi||(lo===hi&&!upperOpen)}}
export function intersectMasks(ranges){if(!ranges.length||ranges.some(r=>!r.feasible))return {feasible:false};const lo=Math.max(...ranges.map(r=>r.lo)),hi=Math.min(...ranges.map(r=>r.hi)),open=ranges.some(r=>r.hi===hi&&r.upperOpen);return {lo,hi,upperOpen:open,feasible:lo<hi||(lo===hi&&!open)}}
export function predictLatent(m,fg){return fg.map(f=>Math.floor(f+(255-f)*m/255))}
