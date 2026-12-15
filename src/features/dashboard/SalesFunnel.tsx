import {stages} from './fixtures';
export function SalesFunnel(){return <article className="dashboard-card"><h4>Conversion funnel</h4><p className="chart-note">Lead to customer</p><ol className="funnel">{stages.map(([name,value])=><li key={name}><span>{name}</span><span>{value}</span><div className="funnel-track"><div style={{width:(value/840*100)+'%'}}/></div></li>)}</ol></article>}
