import { Section } from '../components/Section';
import { securityGroups,integrations } from '../data/content';
export function Security(){return <><Section id="security" title="Security at every layer"><div className="grid three">{securityGroups.map(g=><article className="panel" key={g.title}><h3>{g.title}</h3><ul>{g.items.map(x=><li key={x}>{x}</li>)}</ul></article>)}</div></Section><Section id="integrations" title="Connected tools"><div className="integrations">{integrations.map(x=><span key={x}>{x}</span>)}</div></Section></>}
