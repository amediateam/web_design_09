import { Section } from '../components/Section';
import { platformGroups } from '../data/content';
export function Platform(){return <Section id="platform" title="A platform for every app" description="Infrastructure and controls, organized into two groups."><div className="grid two">{platformGroups.map(g=><article className="panel" key={g.title}><h3>{g.title}</h3><ul>{g.items.map(x=><li key={x}>{x}</li>)}</ul></article>)}</div></Section>}
