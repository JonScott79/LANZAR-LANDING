/*
    main.tsx

    Vite entry point for LANZAR Mothership.

    Responsibilities

    - Load shared design tokens, global styles, and 3-level orbital HUD styles
    - Mount the React application into #root
*/

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/global.css';
import './styles/orbital-hud.css';
import './styles/p2-concepts.css';
import { App } from './App';
import { Analytics } from './utils/analytics';

// =====================================
// Bootstrap
// =====================================

Analytics.init();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
