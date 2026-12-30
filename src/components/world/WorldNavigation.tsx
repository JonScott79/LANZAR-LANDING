/*
    WorldNavigation.tsx

    Consistent top navigation bar & location breadcrumbs across all 3 levels.

    Responsibilities

    - Render LANZAR wordmark and clickable breadcrumbs (World -> Exterior -> Interior)
    - Provide context-aware return/exit actions so visitors are never trapped
*/

import { Link } from 'react-router-dom';
import type { BuildingConfig, ExplorationLevel } from '../../config/buildings';

// =====================================
// Props
// =====================================

interface WorldNavigationProps {
  level: ExplorationLevel;
  selectedBuilding: BuildingConfig | null;
  directoryOpen: boolean;
  onToggleDirectory: () => void;
  onReturnToWorld: () => void;
  onExitInterior: () => void;
  onEnterInterior: (buildingId: string) => void;
  onReplayIntro: () => void;
}

// =====================================
// Component
// =====================================

export function WorldNavigation({
  level,
  selectedBuilding,
  directoryOpen,
  onToggleDirectory,
  onReturnToWorld,
  onExitInterior,
  onEnterInterior,
  onReplayIntro
}: WorldNavigationProps) {
  return (
    <header className="world-nav" role="banner">
      <div className="world-nav-left">
        <button
          type="button"
          className="hud-brand hud-brand-btn"
          onClick={onReturnToWorld}
          aria-label="Return to LANZAR World"
        >
          <img
            className="hud-brand-logo"
            src="/assets/svg/logo.svg"
            alt="LANZAR"
          />
        </button>

        <nav className="breadcrumb-trail" aria-label="Location Breadcrumbs">
          <button
            type="button"
            className={`breadcrumb-btn ${level === 'world' ? 'is-current' : ''}`}
            onClick={onReturnToWorld}
            aria-current={level === 'world' ? 'location' : undefined}
          >
            LANZAR WORLD
          </button>

          {selectedBuilding && (level === 'exterior' || level === 'interior') && (
            <>
              <span className="breadcrumb-sep" aria-hidden="true">→</span>
              <button
                type="button"
                className={`breadcrumb-btn ${level === 'exterior' ? 'is-current' : ''}`}
                onClick={level === 'interior' ? onExitInterior : undefined}
                aria-current={level === 'exterior' ? 'location' : undefined}
              >
                {selectedBuilding.buildingName.toUpperCase()}
              </button>
            </>
          )}

          {selectedBuilding?.interior && level === 'interior' && (
            <>
              <span className="breadcrumb-sep" aria-hidden="true">→</span>
              <span className="breadcrumb-btn is-current" aria-current="location">
                {selectedBuilding.interior.roomTitle}
              </span>
            </>
          )}
        </nav>
      </div>

      <div className="world-nav-actions">
        <button
          type="button"
          className={`nav-pill-btn ${directoryOpen ? 'is-accent' : ''}`}
          aria-pressed={directoryOpen}
          aria-label="Open Projects and World Directory"
          onClick={onToggleDirectory}
        >
          Projects
        </button>

        {level === 'world' && (
          <>
            <Link className="nav-pill-link" to="/blog">
              Field Notes
            </Link>
            <button
              type="button"
              className="hud-replay-btn"
              onClick={onReplayIntro}
            >
              &#8635; Replay Intro
            </button>
          </>
        )}

        {level === 'exterior' && (
          <>
            <button
              type="button"
              className="nav-pill-btn"
              onClick={onReturnToWorld}
            >
              ← Return to World
            </button>
            {selectedBuilding?.hasInterior && (
              <button
                type="button"
                className="nav-pill-btn is-accent"
                onClick={() => onEnterInterior(selectedBuilding.id)}
              >
                {selectedBuilding.enterLabel ?? 'Enter Facility →'}
              </button>
            )}
          </>
        )}

        {level === 'interior' && (
          <>
            <button
              type="button"
              className="nav-pill-btn"
              onClick={onExitInterior}
            >
              ← Exit Building
            </button>
            <button
              type="button"
              className="nav-pill-btn is-subtle"
              onClick={onReturnToWorld}
            >
              Return to World
            </button>
          </>
        )}
      </div>
    </header>
  );
}
