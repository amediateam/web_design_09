import { lazy,Suspense } from 'react';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';
import { Actions } from '../components/Actions';
import { Section } from '../components/Section';
import { HeroV5 } from '../features/hero/HeroV5';
import { HeaderV5 } from '../components/HeaderV5';
import { ConversationMockup } from '../features/ConversationMockup';
import {LowerPageV6,FooterV6,PlatformV6,WorkflowV6,SecurityV6,WorkspaceV6,ExamplesV6} from '../features/v6/LowerPage';
import {LowerPageV7,ClosingV7} from '../features/v7/LowerPageV7';
import {Laboratory} from '../features/v71/Laboratory';
import {TabletPage} from '../features/v72/TabletPage';
import {MotionPage} from '../features/v73/MotionWorkspace';
import {SettledPage} from '../features/v74/SettledWorkspace';
import {GeometryPage} from '../features/v75/GeometryWorkspace';
import {ContainerPage} from '../features/v80/ContainerPage';
import {GraphicalPage} from '../features/v79/GraphicalPage';
import {MobilePage} from '../features/v76/MobilePage';
import { Hero } from '../features/Hero';
import { Platform } from '../features/Platform';
import { Workflow } from '../features/Workflow';
import { Security } from '../features/Security';
import { Examples } from '../features/Examples';
// TODO: inferred from build — independently chosen lazy boundary.
const Dashboard=lazy(()=>import('../features/Dashboard'));
export function AtlasPage(){const variant=document.documentElement.dataset.geometry||'';if(variant==='v80-container'||variant==='v80-static')return <><HeaderV5/><main><HeroV5/><ContainerPage animated={variant==='v80-container'}/></main><FooterV6/></>;if(variant==='v79-graphical'||variant==='v79-static')return <><HeaderV5/><main><HeroV5/><GraphicalPage animated={variant==='v79-graphical'}/></main><FooterV6/></>;if(variant==='v76-reveal'||variant==='v76-mobile')return <><HeaderV5/><main><HeroV5/><MobilePage reveal={variant==='v76-reveal'}/></main><FooterV6/></>;if(variant==='v75-geometry'||variant==='v75-phase')return <><HeaderV5/><main><HeroV5/><GeometryPage/></main><FooterV6/></>;if(variant==='v74-settled')return <><HeaderV5/><main><HeroV5/><SettledPage/></main><FooterV6/></>;if(variant==='v73-motion')return <><HeaderV5/><main><HeroV5/><MotionPage/></main><FooterV6/></>;if(variant==='v72-tablet')return <><HeaderV5/><main><HeroV5/><TabletPage/></main><FooterV6/></>;if(variant.startsWith('v71-'))return <><HeaderV5/><main><HeroV5/><Laboratory variant={variant}/></main><FooterV6/></>;if(document.documentElement.dataset.geometry==='v7-closing')return <><HeaderV5/><main><HeroV5/><PlatformV6/><WorkflowV6/><SecurityV6/><WorkspaceV6/><ExamplesV6/><ClosingV7/></main><FooterV6/></>;if(document.documentElement.dataset.geometry==='v7')return <><HeaderV5/><main><HeroV5/><LowerPageV7/></main><FooterV6/></>;if(document.documentElement.dataset.geometry==='v6')return <><HeaderV5/><main><HeroV5/><LowerPageV6/></main><FooterV6/></>;const v5=document.documentElement.dataset.geometry==='v5';return <>{v5?<HeaderV5/>:<SiteHeader/>}<main>{v5?<HeroV5/>:<Hero/>}<Platform/><Workflow/><Security/><Suspense fallback={<p className="shell" role="status">Loading example…</p>}><Dashboard/></Suspense>{v5&&<ConversationMockup/>}<Examples/><Section id="closing" title="Build with confidence"><Actions/></Section></main><SiteFooter/></>}
