import { Section } from '../components/Section';
import { exampleApps } from '../data/content';
export function Examples(){return <Section id="examples" title="Tools for everyday work"><div className="grid four">{exampleApps.map((x,i)=><article className="panel app-card" key={x}><span className="number">{String(i+1).padStart(2,'0')}</span><h3>{x}</h3><span className="tag">Illustration</span></article>)}</div></Section>}
