import { Section } from '../components/Section';
import { useDemoTabs,demoTabs } from '../hooks/useDemoTabs';
import { metrics } from './dashboard/fixtures';
import { RevenueChart } from './dashboard/RevenueChart';
import { SalesFunnel } from './dashboard/SalesFunnel';
import { AcquisitionTable } from './dashboard/AcquisitionTable';
// Structural roles observed on public reference. Tab behavior, geometry and data are independent.
export default function Dashboard(){const [tab,setTab]=useDemoTabs();return <Section id="dashboard" title="An example workspace" description="Synthetic data. No accounts or external requests."><div className="dashboard"><aside><strong>Workspace</strong><p>Overview</p><p>Leads</p><p>Reports</p><p>Saved</p></aside><div className="dashboard-main"><h3>Growth summary</h3><div className="tabs" aria-label="Dashboard views">{demoTabs.map(t=><button key={t} aria-pressed={tab===t} onClick={()=>setTab(t)}>{t}</button>)}</div><div className="grid four">{metrics[tab].map(([k,v])=><div className="metric" key={k}><span>{k}</span><strong>{v}</strong></div>)}</div><div className="dashboard-panels"><RevenueChart/><SalesFunnel/></div><AcquisitionTable/></div></div></Section>}
