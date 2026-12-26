/*
    WebStudioPage.tsx

    Phase 1C placeholder route for LANZAR Web Studio (/web) proving clean SPA
    navigation from the interactive 3D planet Design Studio landmark.
*/

import { Link } from 'react-router-dom';
import { resolveWorldRoute } from '../config/routes';
import { RouteMetadata } from '../seo/RouteMetadata';

// =====================================
// Component
// =====================================

export function WebStudioPage() {
  const route = resolveWorldRoute('/web');

  return (
    <main className="studio-page" aria-label="LANZAR Web Studio">
      <RouteMetadata seo={route.seo} />
      <header className="world-nav" role="banner">
        <div className="world-nav-left">
          <Link className="hud-brand" to="/" aria-label="Return to LANZAR World">
            <img className="hud-brand-logo" src="/assets/svg/logo.svg" alt="LANZAR" />
          </Link>
          <nav className="breadcrumb-trail" aria-label="Location Breadcrumbs">
            <Link className="breadcrumb-btn" to="/">
              LANZAR WORLD
            </Link>
            <span className="breadcrumb-sep" aria-hidden="true">→</span>
            <span className="breadcrumb-btn is-current">WEB STUDIO</span>
          </nav>
        </div>
        <div className="world-nav-actions">
          <Link className="nav-pill-btn" to="/">
            ← Return to World
          </Link>
        </div>
      </header>

      <section className="studio-card">
        <span className="studio-eyebrow">LANZAR DESIGN STUDIO // PHASE 1C PREVIEW</span>
        <h1 className="studio-title">WEBSITES WORTH REMEMBERING.</h1>
        <p className="studio-copy">
          Custom-engineered websites, interactive web applications, and brand identities built without bloated templates. Full Phase 1C Web Studio migration (services, portfolio, transparent pricing, and consultation flow) is queued next once you review the PYTHOS Observatory vertical slice.
        </p>
        <div className="studio-actions">
          <a
            className="telemetry-cta is-primary"
            style={{ width: 'auto', paddingInline: '22px' }}
            href="https://calendly.com/jonny-scott79/web-design-consultation"
            target="_blank"
            rel="noopener noreferrer"
          >
            Schedule Free Briefing ↗
          </a>
          <Link
            className="telemetry-cta is-secondary"
            style={{ width: 'auto', paddingInline: '22px' }}
            to="/"
          >
            ← Back to LANZAR World
          </Link>
        </div>
      </section>
    </main>
  );
}
