import { lazy,Suspense } from 'react';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';
import { Actions } from '../components/Actions';
import { Section } from '../components/Section';
import { HeroV5 } from '../features/hero/HeroV5';
import { HeaderV5 } from '../components/HeaderV5';
import { ConversationMockup } from '../features/ConversationMockup';
import { Hero } from '../features/Hero';
import { Platform } from '../features/Platform';
import { Workflow } from '../features/Workflow';
import { Security } from '../features/Security';
import { Examples } from '../features/Examples';
// TODO: inferred from build — independently chosen lazy boundary.
const Dashboard=lazy(()=>import('../features/Dashboard'));
export function AtlasPage(){const v5=document.documentElement.dataset.geometry==='v5';return <>{v5?<HeaderV5/>:<SiteHeader/>}<main>{v5?<HeroV5/>:<Hero/>}<Platform/><Workflow/><Security/><Suspense fallback={<p className="shell" role="status">Loading example…</p>}><Dashboard/></Suspense>{v5&&<ConversationMockup/>}<Examples/><Section id="closing" title="Build with confidence"><Actions/></Section></main><SiteFooter/></>}
