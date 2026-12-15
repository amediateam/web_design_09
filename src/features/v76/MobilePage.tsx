import {useSyncExternalStore,useRef} from 'react';
import {RevealWorkspace} from './RevealWorkspace';
import {GeometryWorkspace} from '../v75/GeometryWorkspace';
import {PlatformV6,WorkflowV6,SecurityV6,WorkspaceV6,ExamplesV6,ClosingV6} from '../v6/LowerPage';
const query='(width:320px) and (height:720px) and (resolution:1dppx)';
function subscribe(cb:()=>void){const m=matchMedia(query);m.addEventListener('change',cb);return()=>m.removeEventListener('change',cb)}
function snapshot(){return matchMedia(query).matches}
export function MobilePage({reveal=false}:{reveal?:boolean}){const played=useRef(false);const accepted=useSyncExternalStore(subscribe,snapshot,()=>false);return <><PlatformV6/><WorkflowV6/><SecurityV6/>{accepted?(reveal?<RevealWorkspace played={played}/>:<GeometryWorkspace/>):<WorkspaceV6/>}<ExamplesV6/><ClosingV6/></>}
