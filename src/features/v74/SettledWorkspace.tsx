import {useState,useSyncExternalStore} from 'react';
import {DashboardV7} from '../v7/DashboardV7';
import {ConversationV7} from '../v7/ConversationV7';
import {PlatformV6,WorkflowV6,SecurityV6,WorkspaceV6,ExamplesV6,ClosingV6} from '../v6/LowerPage';
const query='(max-width: 599px)';
function subscribe(cb:()=>void){const m=matchMedia(query);m.addEventListener('change',cb);return()=>m.removeEventListener('change',cb)}
function snapshot(){return matchMedia(query).matches}
export function SettledWorkspace(){const [front,setFront]=useState<'conversation'|'dashboard'>('conversation');return <section id="workspace" className="v6-region v6-workspace v74-workspace"><div className="v6-wrap"><div className="v6-heading"><h2>Tools for your team's everyday work</h2><p>Start with an idea, explore the conversation and review the resulting dashboard. This independent example uses synthetic information.</p></div><div className="v74-switch" aria-label="Choose active panel"><button aria-pressed={front==='conversation'} onClick={()=>setFront('conversation')}>Conversation</button><button aria-pressed={front==='dashboard'} onClick={()=>setFront('dashboard')}>Dashboard</button></div><div className="v74-stack" data-front={front}><div className="v74-back" inert={front!=='dashboard'}><DashboardV7/></div><div className="v74-front" inert={front!=='conversation'}><ConversationV7/></div></div></div></section>}
export function SettledPage(){const mobile=useSyncExternalStore(subscribe,snapshot,()=>false);return <><PlatformV6/><WorkflowV6/><SecurityV6/>{mobile?<SettledWorkspace/>:<WorkspaceV6/>}<ExamplesV6/><ClosingV6/></>}
