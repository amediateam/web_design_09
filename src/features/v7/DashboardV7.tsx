import {useState} from 'react';
import {useDemoTabs,demoTabs} from '../../hooks/useDemoTabs';
import {metrics} from '../dashboard/fixtures';
import {RevenueChart} from '../dashboard/RevenueChart';
import {SalesFunnel} from '../dashboard/SalesFunnel';
import {AcquisitionTable} from '../dashboard/AcquisitionTable';
export function DashboardV7(){const [tab,setTab]=useDemoTabs();const [detail,setDetail]=useState<'trend'|'funnel'|'channels'>('trend');return <article id="dashboard" className="v7-dashboard" aria-label="Synthetic dashboard"><h3>Growth summary</h3><div className="v7-tab-row" aria-label="Dashboard views">{demoTabs.map(t=><button key={t} aria-pressed={tab===t} onClick={()=>setTab(t)}>{t}</button>)}</div><div className="v7-metrics">{metrics[tab].map(([k,v])=><div className="metric" key={k}><span>{k}</span><strong>{v}</strong></div>)}</div><div className="v7-tab-row" aria-label="Dashboard details">{(['trend','funnel','channels'] as const).map(t=><button key={t} aria-pressed={detail===t} onClick={()=>setDetail(t)}>{({trend:'Revenue',funnel:'Funnel',channels:'Channels'})[t]}</button>)}</div>{detail==='trend'?<RevenueChart/>:detail==='funnel'?<SalesFunnel/>:<AcquisitionTable/>}</article>}
