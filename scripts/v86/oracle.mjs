import {ends,decimals} from '../v85/oracle.mjs';
export function elapsedKey(time,anchor,kind){if(!Number.isFinite(time)||!Number.isFinite(anchor))return null;const t=time-anchor;if(kind==='floorDifference')return Math.floor(t);if(kind==='roundDifference')return Math.round(t);if(kind==='floorAbsolute')return Math.floor(time)-Math.floor(anchor);if(kind==='frame60')return Math.round(t*60/1000);throw Error('unknown clock key')}
// Exact rational bounds using a common integer denominator: LCM of the nine doubled scaled endpoints = 576000.
const D=576000n;
export function bounds(value,i,kind='nearest'){const scale=10**decimals[i],v=Math.round(value*scale);if(!Number.isFinite(value)||Math.abs(v-value*scale)>1e-6)throw Error('invalid displayed value');const den=BigInt(2*ends[i]*scale);if(D%den!==0n)throw Error('noninteger bound');const k=BigInt(2*v),unit=D/den;return {lo:(k-(kind==='floor'?0n:kind==='ceil'?2n:1n))*unit,hi:(k+(kind==='floor'?2n:kind==='ceil'?0n:1n))*unit,loClosed:kind!=='ceil',hiClosed:kind==='ceil'}}
export function intersection(rs){if(!rs.length)return null;const lo=rs.reduce((x,r)=>x>r.lo?x:r.lo,rs[0].lo),hi=rs.reduce((x,r)=>x<r.hi?x:r.hi,rs[0].hi);const lc=rs.every(r=>r.lo!==lo||r.loClosed),hc=rs.every(r=>r.hi!==hi||r.hiClosed);return {lo:String(lo),hi:String(hi),denominator:String(D),feasible:lo<hi||(lo===hi&&lc&&hc)}}
export function frac(x){return x-Math.floor(x)}
export function pixelGeometry(rect,dpr,x,y){const l=rect.x*dpr,t=rect.y*dpr,r=(rect.x+rect.width)*dpr,b=(rect.y+rect.height)*dpr;return {physical:[l,t,r,b],phase:[frac(l),frac(t),frac(r),frac(b)],edgeDistances:[x+.5-l,y+.5-t,r-x-.5,b-y-.5]}}
export function paletteKey(dpr,mask,color){return [dpr,mask,color].join('/')}
export function knownPrediction(table,key){const a=table.get(key);return a?.size===1?JSON.parse([...a][0]):null}
