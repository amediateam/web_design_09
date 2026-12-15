import {useState,useSyncExternalStore} from 'react';
import {PlatformV6,WorkflowV6,SecurityV6,WorkspaceV6,ExamplesV6,ClosingV6} from '../v6/LowerPage';
import {WorkspaceV7} from '../v7/LowerPageV7';
import {DashboardV7} from '../v7/DashboardV7';
import {ConversationV7} from '../v7/ConversationV7';
import {exampleApps} from '../../data/content';
const query='(min-width: 600px)';
function subscribe(cb:()=>void){const m=matchMedia(query);m.addEventListener('change',cb);return()=>m.removeEventListener('change',cb)}
function snapshot(){return matchMedia(query).matches}
export function MobileWorkspace(){return <section id="workspace" className="v6-region v6-workspace v71-mobile-workspace"><div className="v6-wrap"><div className="v6-heading"><h2>Plan and build in one workspace</h2><p>An independent interactive example using synthetic data.</p></div><div className="v71-disclosures"><details open><summary>Conversation</summary><ConversationV7/></details><details><summary>Dashboard</summary><DashboardV7/></details></div></div></section>}
export function MobileExamples(){const [index,setIndex]=useState(0);return <section id="examples" className="v6-region v6-examples v71-mobile-examples"><div className="v6-wrap"><div className="v6-heading"><h2>Tools for everyday work</h2><p>Explore eight synthetic internal app concepts.</p></div><article className="v71-example-showcase" aria-live="polite"><p>Concept {index+1} of {exampleApps.length}</p><h3>{exampleApps[index]}</h3><div className="v71-example-chart" aria-hidden="true">{[28,44,38,66,75,92].map((v,i)=><i key={i} style={{height:v+'%'}}/>)}</div></article><div className="v71-example-select" aria-label="Select example">{exampleApps.map((name,i)=><button key={name} aria-pressed={index===i} onClick={()=>setIndex(i)}>{name}</button>)}</div></div></section>}
export function Laboratory({variant}:{variant:string}){const wide=useSyncExternalStore(subscribe,snapshot,()=>false);return <><PlatformV6/><WorkflowV6/><SecurityV6/>{(variant==='v71-workspace'||variant==='v71-workspace-phase')&&wide?<WorkspaceV7/>:variant==='v71-mobile-workspace'&&!wide?<MobileWorkspace/>:<WorkspaceV6/>}{variant==='v71-mobile-examples'&&!wide?<MobileExamples/>:<ExamplesV6/>}<ClosingV6/></>}
