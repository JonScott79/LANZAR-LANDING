/*
    App.tsx

    Root router for LANZAR Mothership.

    Responsibilities

    - Mount HomePage (3-level planetary experience) and /web studio route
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
        <Route path="/web" element={<WebStudioPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </BrowserRouter>
  );
}
