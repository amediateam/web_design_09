import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles/tokens.css';
import './styles/global.css';
import './styles/dashboard.css';
if (new URLSearchParams(location.search).get('geometry') === 'v4') document.documentElement.dataset.geometry = 'v4';
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);

import './styles/hero-measured.css';

import './styles/hero-geometry-candidate.css';
