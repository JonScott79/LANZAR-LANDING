/*
    App.tsx

    Root router for LANZAR Mothership.

    Responsibilities

    - Route '/' and every registered public building/product deep-link into the 3D world
    - Mount /web studio route until its bespoke interior ships in Phase 1E
*/

import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { WebStudioPage } from './pages/WebStudioPage';

// =====================================
// Application Root
// =====================================

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/pythos" element={<HomePage />} />
        <Route path="/id" element={<HomePage />} />
        <Route path="/threadline" element={<HomePage />} />
        <Route path="/clients" element={<HomePage />} />
        <Route path="/labs" element={<HomePage />} />
        <Route path="/hq" element={<HomePage />} />
        <Route path="/web" element={<WebStudioPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </BrowserRouter>
  );
}
