// Terminal evidence is separate from timeout, and empty animation lists are not proof of normal completion.
export function terminalEvidence(sample,mode,expected={opacity200:36,clip1850:5,divOpacity800:2,divTranslate800:2}){
 if(!sample||!Array.isArray(sample.tracks)||!Number.isFinite(sample.active)||!Number.isFinite(sample.hidden))return {ok:false,reason:'MISSING'};
 if(sample.active||sample.hidden)return {ok:false,reason:'ACTIVE_OR_HIDDEN'};
 const counts={opacity200:0,clip1850:0,divOpacity800:0,divTranslate800:0};for(const t of sample.tracks){const key=t.duration===200&&t.property==='opacity'?'opacity200':t.duration===1850&&t.property==='clipPath'?'clip1850':t.duration===800&&t.property==='opacity'?'divOpacity800':t.duration===800&&t.property==='translate'?'divTranslate800':null;if(!key)continue;counts[key]++;if(!t.connected||!['idle','finished'].includes(t.state))return {ok:false,reason:'TRACK_NOT_TERMINAL',counts};const v=String(t.value);if(t.property==='opacity'&&Number(v)!==1||t.property==='clipPath'&&!/^inset\(0(?:px|%)?(?: 0(?:px|%)?){0,3}\)$/.test(v)||t.property==='translate'&&!['none','0px','0px 0px'].includes(v))return {ok:false,reason:'COMPUTED_NOT_TERMINAL',counts}}
 if(mode==='no-preference'&&Object.keys(expected).some(k=>counts[k]<expected[k]))return {ok:false,reason:'INSUFFICIENT_TRACK_COVERAGE',counts};return {ok:true,counts};
}
export function stableTerminal(a,b){return !!a&&!!b&&a.ok&&b.ok&&a.signature===b.signature}
