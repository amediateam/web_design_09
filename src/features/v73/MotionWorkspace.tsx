import {useEffect,useRef,useState} from 'react';
import {DashboardV7} from '../v7/DashboardV7';
import {ConversationV7} from '../v7/ConversationV7';
import {PlatformV6,WorkflowV6,SecurityV6,WorkspaceV6,ExamplesV6,ClosingV6} from '../v6/LowerPage';
import {useSyncExternalStore} from 'react';
const query='(max-width: 599px)';
function subscribe(cb:()=>void){const m=matchMedia(query);m.addEventListener('change',cb);return()=>m.removeEventListener('change',cb)}
function snapshot(){return matchMedia(query).matches}
export function MotionWorkspace(){const ref=useRef<HTMLElement>(null);const [entered,setEntered]=useState(false);useEffect(()=>{const el=ref.current;if(!el)return;const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){setEntered(true);observer.disconnect()}},{threshold:0});observer.observe(el);return()=>observer.disconnect()},[]);return <section ref={ref} id="workspace" className="v6-region v6-workspace v73-workspace" data-entered={entered}><div className="v6-wrap"><div className="v6-heading v73-reveal"><h2>Plan and build in one workspace</h2><p>Explore a synthetic conversation and its resulting dashboard.</p></div><div className="v73-layered"><div className="v73-panel v73-conversation"><ConversationV7/></div><div className="v73-panel v73-dashboard"><DashboardV7/></div></div></div></section>}
export function MotionPage(){const mobile=useSyncExternalStore(subscribe,snapshot,()=>false);return <><PlatformV6/><WorkflowV6/><SecurityV6/>{mobile?<MotionWorkspace/>:<WorkspaceV6/>}<ExamplesV6/><ClosingV6/></>}
