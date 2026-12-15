import { Section } from '../components/Section';
import { workflow } from '../data/content';
export function Workflow(){return <Section id="workflow" title="From idea to team tool"><div className="grid three">{workflow.map((x,i)=><article className="panel" key={x.title}><span className="number">0{i+1}</span><h3>{x.title}</h3><p>{x.body}</p></article>)}</div></Section>}
