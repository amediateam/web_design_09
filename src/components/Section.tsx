import type { ReactNode } from 'react';
export function Section({id,title,description,children}:{id:string;title:string;description?:string;children:ReactNode}){return <section id={id} className="section shell"><header className="section-heading"><h2>{title}</h2>{description&&<p>{description}</p>}</header>{children}</section>}
