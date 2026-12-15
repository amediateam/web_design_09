import { lazy,Suspense } from 'react';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';
import { Actions } from '../components/Actions';
import { Section } from '../components/Section';
import { Hero } from '../features/Hero';
import { Platform } from '../features/Platform';
import { Workflow } from '../features/Workflow';
import { Security } from '../features/Security';
import { Examples } from '../features/Examples';
// TODO: inferred from build — independently chosen lazy boundary.
const Dashboard=lazy(()=>import('../features/Dashboard'));
export function AtlasPage(){return <><SiteHeader/><main><Hero/><Platform/><Workflow/><Security/><Suspense fallback={<p className="shell" role="status">Loading example…</p>}><Dashboard/></Suspense><Examples/><Section id="closing" title="Build with confidence"><Actions/></Section></main><SiteFooter/></>}
