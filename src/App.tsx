/*
    App.tsx

    Root router for LANZAR Mothership.

    Responsibilities

    - Route '/' and every registered public building/product deep-link into the 3D world
    - Route all Phase 1D HQ destinations (/hq, /about/, /about/:slug, /blog, /blog/:slug,
      /contact, /privacy, /terms) with clean canonical redirects for legacy .html URLs
    - Mount /web studio route until its bespoke interior ships in Phase 1E
*/

import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { WebStudioPage } from './pages/WebStudioPage';

function BlogLegacySlugRedirect() {
  const { essaySlug } = useParams();
  if (essaySlug && essaySlug.endsWith('.html')) {
    return <Navigate to={`/blog/${essaySlug.replace(/\.html$/i, '')}`} replace />;
  }
  return <HomePage />;
}

// =====================================
// Application Root
// =====================================

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/pythos" element={<HomePage />} />
        <Route path="/hq" element={<HomePage />} />
        <Route path="/about" element={<Navigate to="/about/" replace />} />
        <Route path="/about/" element={<HomePage />} />
        <Route path="/about/:chapterSlug" element={<HomePage />} />
        <Route path="/blog.html" element={<Navigate to="/blog" replace />} />
        <Route path="/blog" element={<HomePage />} />
        <Route path="/blog/:essaySlug" element={<BlogLegacySlugRedirect />} />
        <Route path="/contact" element={<HomePage />} />
        <Route path="/privacy" element={<HomePage />} />
        <Route path="/terms" element={<HomePage />} />
        <Route path="/id" element={<HomePage />} />
        <Route path="/threadline" element={<HomePage />} />
        <Route path="/clients" element={<HomePage />} />
        <Route path="/labs" element={<HomePage />} />
        <Route path="/web" element={<WebStudioPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </BrowserRouter>
  );
}
