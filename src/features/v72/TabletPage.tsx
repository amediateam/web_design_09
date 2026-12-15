import {useSyncExternalStore} from 'react';
import {PlatformV6,WorkflowV6,SecurityV6,WorkspaceV6,ExamplesV6,ClosingV6} from '../v6/LowerPage';
import {WorkspaceV7} from '../v7/LowerPageV7';
// Exact validated viewport, not a broad tablet breakpoint. Re-evaluate on media changes.
const query='(width: 768px) and (height: 1024px) and (resolution: 1dppx)';
function subscribe(cb:()=>void){const m=matchMedia(query);m.addEventListener('change',cb);return()=>m.removeEventListener('change',cb)}
function snapshot(){return matchMedia(query).matches}
export function TabletPage(){const enabled=useSyncExternalStore(subscribe,snapshot,()=>false);return <><PlatformV6/><WorkflowV6/><SecurityV6/>{enabled?<WorkspaceV7/>:<WorkspaceV6/>}<ExamplesV6/><ClosingV6/></>}
