import {useSyncExternalStore,useRef} from 'react';
import {ContainerWorkspace} from './ContainerWorkspace';
import {PlatformV6,WorkflowV6,SecurityV6,WorkspaceV6,ExamplesV6,ClosingV6} from '../v6/LowerPage';
const query='(width:320px) and (height:720px) and (resolution:1dppx)';
function subscribe(cb:()=>void){const m=matchMedia(query);m.addEventListener('change',cb);return()=>m.removeEventListener('change',cb)}
function snapshot(){return matchMedia(query).matches}
export function ContainerPage({animated=true}:{animated?:boolean}){const played=useRef(false);const accepted=useSyncExternalStore(subscribe,snapshot,()=>false);return <><PlatformV6/><WorkflowV6/><SecurityV6/>{accepted?<ContainerWorkspace played={played} animated={animated}/>:<WorkspaceV6/>}<ExamplesV6/><ClosingV6/></>}
