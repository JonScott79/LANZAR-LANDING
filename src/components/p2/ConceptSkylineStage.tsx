/*
    ConceptSkylineStage.tsx

    P2 Concept C: Illustrated Atomic Age Skyline Stage.
    Opens on a fast, zero-WebGL cinematic skyline panorama featuring the
    six LANZAR cast members, high-visibility IT Help beacon, Web Studio &
    PROJECTS entry cards, and a one-click transition into the live 3D planet.
*/

import { Link } from 'react-router-dom';
import { getAllCharacters } from '../../config/characters';
import { getBuildingById } from '../../config/buildings';

// =====================================
// Props
// =====================================

interface ConceptSkylineStageProps {
  onLaunchWorld: () => void;
  onSelectBuilding: (buildingId: string) => void;
  onOpenProjects: () => void;
}

// =====================================
// Component
// =====================================

export function ConceptSkylineStage({
  onLaunchWorld,
  onSelectBuilding,
  onOpenProjects
}: ConceptSkylineStageProps) {
  const cast = getAllCharacters();

  return (
    <section
      className="p2-skyline-stage"
      aria-label="LANZAR Atomic Age Skyline Stage"
    >
      <div className="p2-skyline-backdrop" aria-hidden="true">
        <img
          className="p2-skyline-img"
          src="/assets/textures/hq/hq-skyline-panorama.webp"
          alt=""
          decoding="async"
        />
        <div className="p2-skyline-scrim" />
      </div>

      <div className="p2-skyline-content">
        <div className="p2-skyline-hero">
          <p className="p2-eyebrow">LANZAR // ATOMIC AGE ECOSYSTEM</p>
          <h2 className="p2-skyline-title">Launch Bigger.</h2>
          <p className="p2-skyline-lead">
            Engineered software, AI tools, bespoke websites, and down-to-earth IT
            support — connected inside one interactive world.
          </p>

          <div className="p2-skyline-cta-row">
            <button
              type="button"
              className="p2-cta is-teal is-lg"
              onClick={onLaunchWorld}
            >
              Launch Interactive 3D Planet →
            </button>

            <a
              className="p2-cta is-amber is-lg"
              href="https://it.lanzar.me"
              target="_blank"
              rel="noopener noreferrer"
            >
              Need IT Help Now? ↗
            </a>
          </div>
          <p className="p2-skyline-scope">
            IT Support via HomeNet Hudson (<strong>it.lanzar.me</strong>):{' '}
            <strong>Boston–Worcester in-person</strong> ·{' '}
            <strong>Remote support available</strong>
          </p>
        </div>

        {/* Cast Medallion Row linking straight into each 3D facility */}
        <div className="p2-cast-strip" aria-label="Meet the LANZAR Cast">
          {cast.map((member) => {
            const targetId = member.assignedBuildingId ?? 'hq';
            const building = getBuildingById(targetId);
            return (
              <button
                key={member.id}
                type="button"
                className="p2-cast-card"
                onClick={() => onSelectBuilding(targetId)}
                style={{ '--cast-accent': building?.accentColor ?? '#14b8a6' } as React.CSSProperties}
              >
                <img
                  className="p2-cast-avatar"
                  src={member.portraitUrl}
                  alt={member.name}
                  width={54}
                  height={54}
                  decoding="async"
                />
                <span className="p2-cast-name">{member.name}</span>
                <span className="p2-cast-home">{building?.shortLabel ?? 'HQ'}</span>
              </button>
            );
          })}
        </div>

        {/* 3 Clean Service / PROJECTS Pillars */}
        <div className="p2-pillars-grid">
          <div className="p2-pillar-card">
            <span className="p2-card-tag is-coral">WEB STUDIO</span>
            <h3>Websites &amp; Apps</h3>
            <p>Landing from $500 · Business from $1,200 · Custom from $5,000.</p>
            <Link className="p2-inline-link" to="/web">
              Explore Web Studio →
            </Link>
          </div>
          <div className="p2-pillar-card">
            <span className="p2-card-tag is-teal">PROJECTS</span>
            <h3>Software &amp; AI</h3>
            <p>Pythos, Threadline, LANZAR ID, LANZAR AI, and Client Portal.</p>
            <button
              type="button"
              className="p2-inline-link"
              onClick={onOpenProjects}
            >
              Open PROJECTS Directory →
            </button>
          </div>
          <div className="p2-pillar-card">
            <span className="p2-card-tag is-amber">LOCAL IT</span>
            <h3>HomeNet Hudson</h3>
            <p>Boston–Worcester in-person service &amp; remote help ($49–$500/mo · $150/hr).</p>
            <a
              className="p2-inline-link"
              href="https://it.lanzar.me"
              target="_blank"
              rel="noopener noreferrer"
            >
              Visit it.lanzar.me ↗
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
