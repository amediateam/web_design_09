import {PlatformV6,WorkflowV6,SecurityV6,ExamplesV6} from '../v6/LowerPage';
import {DashboardV7} from './DashboardV7';
import {ConversationV7} from './ConversationV7';
export function WorkspaceV7(){return <section id="workspace" className="v6-region v6-workspace v7-workspace"><div className="v6-wrap"><div className="v6-heading"><h2>Plan and build in one workspace</h2><p>An independent interactive example using synthetic information.</p></div><div className="v7-workspace-grid"><ConversationV7/><DashboardV7/></div></div></section>}
export function ClosingV7(){return <section id="closing" className="v6-region v6-closing v7-closing"><div className="v6-wrap"><div className="v7-closing-icon" aria-hidden="true">◇</div><div className="v6-heading"><h2>Build with confidence</h2><p>Explore the demo or return to the reference product.</p></div><div className="actions"><a className="button primary" href="#platform">Explore platform</a><a className="button" href="https://workos.com/atlas" rel="noreferrer">Reference site</a></div></div></section>}
export function LowerPageV7(){return <><PlatformV6/><WorkflowV6/><SecurityV6/><WorkspaceV7/><ExamplesV6/><ClosingV7/></>}
