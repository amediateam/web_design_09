import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles/tokens.css';
import './styles/global.css';
import './styles/dashboard.css';
const geometry=new URLSearchParams(location.search).get('geometry');
if (geometry === 'v4' || geometry === 'v5' || geometry === 'v6' || geometry === 'v7' || geometry === 'v7-closing' || geometry === 'v80-container' || geometry === 'v80-static' || geometry === 'v79-graphical' || geometry === 'v79-static' || geometry === 'v76-reveal' || geometry === 'v76-mobile' || geometry === 'v75-phase' || geometry === 'v75-geometry' || geometry === 'v74-settled' || geometry === 'v73-motion' || geometry === 'v72-tablet' || geometry === 'v71-workspace' || geometry === 'v71-workspace-phase' || geometry === 'v71-mobile-workspace' || geometry === 'v71-mobile-examples') document.documentElement.dataset.geometry = geometry;
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);

import './styles/hero-measured.css';

import './styles/hero-geometry-candidate.css';

import './styles/v5-candidate.css';

import './styles/v6-candidate.css';

import './styles/v7-candidate.css';

import './styles/v71-lab.css';

import './styles/v72-tablet.css';

import './styles/v73-motion.css';

import './styles/v74-settled.css';

import './styles/v75-geometry.css';

import './styles/v76-mobile.css';

import './styles/v79-graphical.css';

import './styles/v80-container.css';
