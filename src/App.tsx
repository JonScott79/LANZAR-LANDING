/*
    App.tsx

    Root router for LANZAR Mothership.

    Responsibilities

    - Route '/' and every registered public building/product deep-link into the 3D world
    - Route all Phase 1D HQ destinations (/hq, /about/, /about/:slug, /blog, /blog/:slug,
      /contact, /privacy, /terms) while keeping a single mounted HomePage instance so
      station/camera state survives essay <-> /hq navigation
    - Route all Phase 1E Web Studio destinations (/web, /services, /web/portfolio,
      /web/pricing, /web/brief, /web/meet-jon, /web/consultation) directly into the
      Butterfly-Roof Design Studio interior
    - Route all Phase 1F LANZAR ID Complex destinations (/id, /id/auth-server,
      /id/developers, /id/pricing, /id/documentation, /id/my-account, /id/security)
      directly into the Identity Atrium interior
    - Route all Phase 1G facility destinations (/threadline/*, /clients/*, /support,
      /labs/*) directly into their reusable immersive interiors
*/

import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { Analytics } from './utils/analytics';

// =====================================
// Analytics Route Tracker
// =====================================

function AnalyticsRouteTracker() {
  const location = useLocation();

  useEffect(() => {
    Analytics.trackPageView(location.pathname + location.search);
  }, [location.pathname, location.search]);

  return null;
}

// =====================================
// Application Root
// =====================================

export function App() {
  return (
    <BrowserRouter>
      <AnalyticsRouteTracker />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/pythos" element={<HomePage />} />
        <Route path="/pythos/terminal" element={<HomePage />} />
        <Route path="/pythos/equations" element={<HomePage />} />
        <Route path="/pythos/physics-lab" element={<HomePage />} />
        <Route path="/pythos/research" element={<HomePage />} />
        <Route path="/hq" element={<HomePage />} />
        <Route path="/about" element={<Navigate to="/about/" replace />} />
        <Route path="/about/" element={<HomePage />} />
        <Route path="/about/:chapterSlug" element={<HomePage />} />
        <Route path="/blog.html" element={<Navigate to="/blog" replace />} />
        <Route path="/blog" element={<HomePage />} />
        <Route path="/blog/:essaySlug" element={<HomePage />} />
        <Route path="/contact" element={<HomePage />} />
        <Route path="/privacy" element={<HomePage />} />
        <Route path="/terms" element={<HomePage />} />
        <Route path="/web" element={<HomePage />} />
        <Route path="/services" element={<HomePage />} />
        <Route path="/web/capabilities" element={<Navigate to="/services" replace />} />
        <Route path="/web/portfolio" element={<HomePage />} />
        <Route path="/web/pricing" element={<HomePage />} />
        <Route path="/web/brief" element={<HomePage />} />
        <Route path="/web/meet-jon" element={<HomePage />} />
        <Route path="/web/consultation" element={<HomePage />} />
        <Route path="/id" element={<HomePage />} />
        <Route path="/id/docs" element={<Navigate to="/id/documentation" replace />} />
        <Route path="/id/auth-server" element={<HomePage />} />
        <Route path="/id/developers" element={<HomePage />} />
        <Route path="/id/pricing" element={<HomePage />} />
        <Route path="/id/documentation" element={<HomePage />} />
        <Route path="/id/my-account" element={<HomePage />} />
        <Route path="/id/security" element={<HomePage />} />
        <Route path="/threadline" element={<HomePage />} />
        <Route path="/threadline/engine" element={<HomePage />} />
        <Route path="/threadline/cases" element={<HomePage />} />
        <Route path="/threadline/launch" element={<HomePage />} />
        <Route path="/clients" element={<HomePage />} />
        <Route path="/clients/portal" element={<HomePage />} />
        <Route path="/support" element={<HomePage />} />
        <Route path="/clients/it-plans" element={<HomePage />} />
        <Route path="/labs" element={<HomePage />} />
        <Route path="/labs/ai" element={<HomePage />} />
        <Route path="/labs/thermopredict" element={<HomePage />} />
        <Route path="/labs/stir-my-coffee" element={<Navigate to="/coffee" replace />} />
        <Route path="/coffee" element={<HomePage />} />
        <Route path="/coffee/patrol-map" element={<HomePage />} />
        <Route path="/coffee/coffeenomics" element={<HomePage />} />
        <Route path="/coffee/rankings" element={<HomePage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </BrowserRouter>
  );
}
