import {lockedCoverage,roundingInterval} from '../v84/oracle.mjs';
import {predictLatent} from '../v83/oracle.mjs';
export const ends=[1200,48,4,2000,96000,1200,360,120,48];
export const decimals=[0,0,1,0,0,0,0,0,0];
// The callback clock is an observation bound, not the write clock.
export function frameBracket(event,frames,start){if(event.timeline===null||!Number.isFinite(event.t))return null;const stamp=event.timeline+start;const a=frames.find(f=>Math.abs(f.stamp-stamp)<.11);if(!a||!Number.isFinite(a.t)||a.t-start>event.t+100)return null;return {stamp:event.timeline,observerDelivery:a.t-start,callback:event.t,delta:event.t-(a.t-start),beforeObserver:event.t<a.t-start}}
export function compatibleProgress(value,i,quantizer){const a=roundingInterval(value,decimals[i],quantizer);return [Math.max(0,a[0]/ends[i]),Math.min(1,a[1]/ends[i])]}
export function intersectProgress(ranges){if(!ranges.length)return null;const lo=Math.max(...ranges.map(a=>a[0])),hi=Math.min(...ranges.map(a=>a[1]));return {lo,hi,feasible:lo<hi,mid:(lo+hi)/2}}
export function quantize(progress,i,kind){const q=10**decimals[i],n=progress*ends[i]*q;return (kind==='floor'?Math.floor(n):kind==='ceil'?Math.ceil(n):Math.floor(n+.5))/q}
export function geometryPrediction(kind,mask,fg){const p=lockedCoverage(kind,mask);return p?{status:'KNOWN',rgb:predictLatent(p.mid,fg),prior:p}:{status:'UNKNOWN_MASK_HOLD',rgb:null}}
