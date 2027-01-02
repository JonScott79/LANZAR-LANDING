/*
    UtilityStrip.tsx

    High-visibility Atomic Age utility strip for Concept A:
    surfaces Need IT Help Now (it.lanzar.me), Boston-Worcester in-person
    vs. remote support clarity, Web Studio, PROJECTS, and Client Portal
    without blocking the 3D planet hero.
*/

import { Link } from 'react-router-dom';

// =====================================
// Props
// =====================================

interface UtilityStripProps {
  onOpenProjects: () => void;
}

// =====================================
// Component
// =====================================

export function UtilityStrip({ onOpenProjects }: UtilityStripProps) {
  return (
    <section
      className="p2-utility-strip"
      aria-label="Quick Services and IT Support"
    >
      <a
        className="p2-it-beacon"
        href="https://it.lanzar.me"
        target="_blank"
        rel="noopener noreferrer"
      >
        <span className="p2-it-beacon-left">
          <span className="p2-it-beacon-dot" aria-hidden="true" />
          <span className="p2-it-beacon-main">Need IT Help Now?</span>
        </span>
        <span className="p2-it-beacon-right">
          <span className="p2-it-beacon-scope">Boston–Worcester In-Person · Remote</span>
          <span className="p2-it-beacon-scope-short">Boston–Worcester · Remote</span>
          <span className="p2-it-beacon-arrow" aria-hidden="true">↗</span>
        </span>
      </a>

      <div className="p2-utility-links">
        <Link className="p2-utility-chip is-auth" to="/id/pricing">
          LANZAR ID
        </Link>
        <a
          className="p2-utility-chip is-auth-cta"
          href="https://auth.lanzar.me/?view=account&mode=signup&plan=developer"
          target="_blank"
          rel="noopener noreferrer"
        >
          Free Auth ↗
        </a>
        <Link className="p2-utility-chip" to="/web">
          Web Studio
        </Link>
        <button
          type="button"
          className="p2-utility-chip is-projects"
          onClick={onOpenProjects}
        >
          PROJECTS
        </button>
        <a
          className="p2-utility-chip is-quiet"
          href="https://portal.lanzar.me"
          target="_blank"
          rel="noopener noreferrer"
        >
          Client Portal ↗
        </a>
      </div>
    </section>
  );
}
