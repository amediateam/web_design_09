// An exposure is bounded by browser-side timestamps, not assigned to a guessed instant.
export function captureGate(states,nominal,{position=1,phase=100,bracket=160}={}){
 if(states.length!==3||states.some(s=>!s.before||!s.after||![s.before.elapsed,s.after.elapsed,s.before.top,s.after.top].every(Number.isFinite)))return {status:'MISSING_HOLD'};
 const brackets=states.map(s=>[s.before.elapsed,s.after.elapsed]);const maxBracket=Math.max(...brackets.map(([a,b])=>b-a)),span=Math.max(...brackets.map(x=>x[1]))-Math.min(...brackets.map(x=>x[0])),nominalError=Math.max(...brackets.flat().map(x=>Math.abs(x-nominal)));
 const positionSpan=Math.max(...states.flatMap(s=>[s.before.top,s.after.top]))-Math.min(...states.flatMap(s=>[s.before.top,s.after.top]));
 const stable=states.every(s=>s.before.rect.h===s.after.rect.h&&s.before.rect.w===s.after.rect.w);
 return {status:stable&&positionSpan<=position&&nominalError<=phase&&maxBracket<=bracket&&brackets.every(([a,b])=>a<=b)?'BOUNDED_PHASE':'EXPOSURE_HOLD',brackets,maxBracket,span,nominalError,positionSpan,stable};
}
export function normalizedPath(parts){return [...parts].reverse().join('/')}
export function uniqueClockPairs(a,b){const key=t=>[t.property,t.duration,Math.round(t.delay*1000)/1000].join('/');return a.flatMap(t=>{const k=key(t),u=b.filter(x=>key(x)===k);if(u.length!==1||a.filter(x=>key(x)===k).length!==1)return [];return [{key:k,originalPath:t.path,localPath:u[0].path,clockDelta:Number.isFinite(t.currentTime)&&Number.isFinite(u[0].currentTime)?Math.abs(t.currentTime-u[0].currentTime):null,progressDelta:Number.isFinite(t.progress)&&Number.isFinite(u[0].progress)?Math.abs(t.progress-u[0].progress):null}]})}
