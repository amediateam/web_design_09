import { useState } from 'react';
// Independent illustration of the observed public/private concept. Exact original state machine remains HOLD.
const icons=['◇','▤','✦','▧','☷','◉','▦','⌁','△','▥','⊕','□'];
export function NetworkPreview(){
 const [secured,setSecured]=useState(true);
 return <div className="network-preview" data-secured={secured}>
  <button className="network-status" type="button" aria-pressed={secured} onClick={()=>setSecured(v=>!v)}><span aria-hidden="true">{secured?'✓':'!'}</span> {secured?'Private access only':'Public access demo'}</button>
  <div className="network-board" aria-hidden="true"><div className="network-grid">{icons.map((icon,i)=><div className="network-cell" key={i}><span>{icon}</span></div>)}</div><div className="network-core"><span>◇</span></div></div>
 </div>
}
