/*
    ConceptSplitDeck.tsx

    P2 Concept B: Split Atomic Age Command Deck.
    Pairs the live interactive 3D OrbitalScene (left 56% on desktop) with a
    crisp direct-entry service & PROJECTS deck (right 44%) highlighting
    Need IT Help Now (it.lanzar.me), Web Studio, and public registry products.
*/

import { Suspense, lazy, type MutableRefObject } from 'react';
import { Link } from 'react-router-dom';
import { getPublicProducts } from '../../config/products';
import { getCharacterById } from '../../config/characters';
import type { ProjectedLandmarkMap } from '../orbital/types';

const OrbitalScene = lazy(() =>
  import('../orbital/OrbitalScene').then((m) => ({ default: m.OrbitalScene }))
);

// =====================================
// Props
// =====================================

interface ConceptSplitDeckProps {
  replayKey: number;
  reducedMotion: boolean;
  hoveredId: string | null;
  focusedId: string | null;
  enteringInterior: boolean;
  onHoverLandmark: (id: string | null) => void;
  onSelectLandmark: (id: string) => void;
  onEnterInterior: (buildingId: string) => void;
  onClickCharacter: (buildingId: string) => void;
  onClearFocus: () => void;
  onExpandWorld: () => void;
  onOpenProjects: () => void;
  projectedRef: MutableRefObject<ProjectedLandmarkMap>;
}

// =====================================
// Component
// =====================================

export function ConceptSplitDeck({
  replayKey,
  reducedMotion,
  hoveredId,
  focusedId,
  enteringInterior,
  onHoverLandmark,
  onSelectLandmark,
  onEnterInterior,
  onClickCharacter,
  onClearFocus,
  onExpandWorld,
  onOpenProjects,
  projectedRef
}: ConceptSplitDeckProps) {
  const featuredProjects = getPublicProducts().filter((p) =>
    ['pythos', 'threadline', 'lanzar-id', 'lanzar-ai', 'client-portal'].includes(p.id)
  );

  return (
    <section className="p2-split-shell" aria-label="LANZAR Split Command Deck">
      {/* Live Interactive 3D Planet Stage */}
      <div className="p2-split-planet">
        <Suspense fallback={<div className="p2-split-fallback" aria-hidden="true" />}>
          <OrbitalScene
            replayKey={replayKey}
            reducedMotion={reducedMotion}
            hoveredId={hoveredId}
            focusedId={focusedId}
            enteringInterior={enteringInterior}
            onHoverLandmark={onHoverLandmark}
            onSelectLandmark={onSelectLandmark}
            onEnterInterior={onEnterInterior}
            onClickCharacter={onClickCharacter}
            onClearFocus={onClearFocus}
            onProjectUpdate={(map) => {
              projectedRef.current = map;
            }}
          />
        </Suspense>

        <div className="p2-split-planet-overlay">
          <span className="p2-planet-kicker">INTERACTIVE ATOMIC AGE WORLD</span>
          <button
            type="button"
            className="p2-expand-world-btn"
            onClick={onExpandWorld}
          >
            Expand Full 3D World →
          </button>
        </div>
      </div>

      {/* Atomic Age Direct-Service Command Deck */}
      <div className="p2-split-deck">
        <div className="p2-deck-header">
          <p className="p2-eyebrow">LANZAR // LAUNCH BIGGER.</p>
          <h2 className="p2-deck-title">Websites, Software, AI &amp; Local IT.</h2>
          <p className="p2-deck-lead">
            Explore the live 3D world on the left, or jump straight to what you need today.
          </p>
        </div>

        {/* High-Visibility Local IT Help Beacon */}
        <article className="p2-card is-it-urgent">
          <div className="p2-card-top">
            <span className="p2-card-tag is-amber">HOME &amp; BUSINESS IT</span>
            <span className="p2-card-status">HOMENET HUDSON</span>
          </div>
          <h3>Need IT Help Now?</h3>
          <p>
            Fast, reliable computer, Wi-Fi, and business IT support.
            <strong> In-person across Boston–Worcester</strong> plus{' '}
            <strong>remote support</strong> anywhere.
          </p>
          <p className="p2-card-meta">
            Plans: $49 / $250 / $500 mo · One-time help $150/hr
          </p>
          <a
            className="p2-cta is-amber"
            href="https://it.lanzar.me"
            target="_blank"
            rel="noopener noreferrer"
          >
            Get IT Help at it.lanzar.me ↗
          </a>
        </article>

        {/* Web Studio Card */}
        <article className="p2-card is-web">
          <div className="p2-card-top">
            <span className="p2-card-tag is-coral">WEB STUDIO</span>
            <span className="p2-card-status">PENNY</span>
          </div>
          <h3>Custom Websites &amp; Web Apps</h3>
          <p>
            Responsive, SEO-ready sites and custom software tailored to your business.
          </p>
          <p className="p2-card-meta">
            Landing from $500 · Business from $1,200 · Custom from $5,000 · Brand: Custom Quote
          </p>
          <div className="p2-card-actions">
            <Link className="p2-cta is-coral" to="/web">
              Enter Web Studio →
            </Link>
            <Link className="p2-cta is-ghost" to="/services">
              View Services
            </Link>
          </div>
        </article>

        {/* PROJECTS Strip (Public Registry Only) */}
        <div className="p2-projects-block">
          <div className="p2-projects-head">
            <span className="p2-eyebrow">PROJECTS</span>
            <button
              type="button"
              className="p2-inline-link"
              onClick={onOpenProjects}
            >
              Browse All →
            </button>
          </div>
          <div className="p2-project-chips">
            {featuredProjects.map((proj) => {
              const char = proj.characterId ? getCharacterById(proj.characterId) : null;
              const dest = proj.routing.internalRoute ?? proj.routing.externalAppUrl ?? '/';
              const isExternal = !proj.routing.internalRoute && Boolean(proj.routing.externalAppUrl);
              const content = (
                <>
                  {char && (
                    <img
                      className="p2-mini-avatar"
                      src={char.portraitUrl}
                      alt={char.name}
                      width={26}
                      height={26}
                      decoding="async"
                    />
                  )}
                  <span className="p2-chip-name">{proj.name}</span>
                  <span className="p2-chip-badge">{proj.branding.statusLabel}</span>
                </>
              );
              return isExternal ? (
                <a
                  key={proj.id}
                  className="p2-project-chip"
                  href={dest}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {content}
                </a>
              ) : (
                <Link key={proj.id} className="p2-project-chip" to={dest}>
                  {content}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
