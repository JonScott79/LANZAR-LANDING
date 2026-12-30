/*
    OrbitalOverlay.tsx

    HTML/SVG interaction overlay for Level 1 (World) and Level 2 (Exterior).

    Responsibilities

    - Render crisp front-facing 3D-projected landmark pins updated via DOM refs at 60fps
    - Draw sleek glowing SVG leader line from the active landmark to the Telemetry Panel
    - Mount the accessible bottom Landmark Explorer Dock (desktop bar + mobile split-deck)
    - Keep navigation 100% usable even when WebGL is disabled
*/

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  getVisibleBuildings,
  type BuildingConfig,
  type ExplorationLevel
} from '../../config/buildings';
import { TelemetryPanel } from './TelemetryPanel';
import type { ProjectedLandmarkMap } from './types';

// =====================================
// Props
// =====================================

interface OrbitalOverlayProps {
  level: ExplorationLevel;
  activeBuilding: BuildingConfig | null;
  hoveredId: string | null;
  focusedId: string | null;
  onHoverBuilding: (id: string | null) => void;
  onSelectBuilding: (id: string) => void;
  onEnterInterior: (id: string) => void;
  onOpenBrief: (id: string) => void;
  onReturnToWorld: () => void;
  projectedRef: React.MutableRefObject<ProjectedLandmarkMap>;
}

// =====================================
// Component
// =====================================

export function OrbitalOverlay({
  level,
  activeBuilding,
  hoveredId,
  focusedId,
  onHoverBuilding,
  onSelectBuilding,
  onEnterInterior,
  onOpenBrief,
  onReturnToWorld,
  projectedRef
}: OrbitalOverlayProps) {
  const visibleBuildings = useMemo(() => getVisibleBuildings(), []);
  const [showAllPins, setShowAllPins] = useState(true);
  const pinRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const lineRef = useRef<SVGPolylineElement | null>(null);
  const dotRef = useRef<SVGCircleElement | null>(null);
  const panelRef = useRef<HTMLElement>(null);

  const activeId = hoveredId ?? focusedId ?? activeBuilding?.id ?? null;

  // 60fps DOM-ref sync for live projected landmark pins & SVG telemetry beam
  useEffect(() => {
    let rafId = 0;

    const tick = () => {
      const map = projectedRef.current;
      const showPins = level === 'world';
      const isCompact = window.innerWidth < 900;
      const isShort = window.innerHeight <= 520;
      const topSafe = isCompact ? (isShort ? 78 : 138) : 116;
      const bottomSafe = window.innerHeight - (isCompact ? (isShort ? 64 : 118) : 98);

      visibleBuildings.forEach((b) => {
        const el = pinRefs.current[b.id];
        if (!el) return;
        const proj = map[b.id];
        const minVis = isCompact ? 0.38 : 0.18;
        const inSafeBand = proj ? proj.y > topSafe && proj.y < bottomSafe : false;
        const isHovered = hoveredId === b.id;
        const shouldReveal =
          showPins &&
          Boolean(proj) &&
          (isHovered || (showAllPins && proj.frontFacing && proj.visibility > minVis && inSafeBand));
        if (!proj || !shouldReveal || proj.visibility <= 0.02) {
          if (el.dataset.hidden !== '1') {
            el.style.opacity = '0';
            el.style.visibility = 'hidden';
            el.style.pointerEvents = 'none';
            el.tabIndex = -1;
            el.dataset.hidden = '1';
          }
          return;
        }
        el.dataset.hidden = '0';
        el.style.opacity = proj.visibility.toFixed(2);
        el.style.visibility = 'visible';
        el.style.pointerEvents = proj.frontFacing ? 'auto' : 'none';
        el.tabIndex = proj.frontFacing ? 0 : -1;
        el.style.transform = `translate3d(${proj.x.toFixed(1)}px, ${proj.y.toFixed(1)}px, 0) translate(-50%, -100%)`;
      });

      // Draw crisp SVG telemetry leader line from active building to Upper-Right Telemetry Panel
      const line = lineRef.current;
      const dot = dotRef.current;
      const panelEl = panelRef.current;
      const showBeam = Boolean(hoveredId);
      if (line && dot && panelEl && activeId && map[activeId] && level === 'world' && showBeam) {
        const proj = map[activeId];
        if (proj.frontFacing && proj.visibility > 0.25 && window.innerWidth >= 900) {
          const rect = panelEl.getBoundingClientRect();
          const tx = rect.left;
          const ty = rect.top + 48;
          const elbowX = proj.x + (tx - proj.x) * 0.52;
          line.setAttribute(
            'points',
            `${proj.x.toFixed(1)},${proj.y.toFixed(1)} ${elbowX.toFixed(1)},${ty.toFixed(1)} ${tx.toFixed(1)},${ty.toFixed(1)}`
          );
          dot.setAttribute('cx', proj.x.toFixed(1));
          dot.setAttribute('cy', proj.y.toFixed(1));
          line.style.opacity = (proj.visibility * 0.85).toFixed(2);
          dot.style.opacity = proj.visibility.toFixed(2);
        } else {
          line.style.opacity = '0';
          dot.style.opacity = '0';
        }
      } else if (line && dot) {
        line.style.opacity = '0';
        dot.style.opacity = '0';
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [activeId, hoveredId, level, projectedRef, showAllPins, visibleBuildings]);

  const activeAccent = activeBuilding?.accentColor ?? '#14b8a6';

  return (
    <div className="orbital-hud-layer">
      {/* Desktop/Tablet SVG leader beam (non-blocking) */}
      <svg className="orbital-leader-svg" aria-hidden="true">
        <polyline
          ref={lineRef}
          fill="none"
          stroke={activeAccent}
          strokeWidth="1.6"
          strokeDasharray="5 4"
          style={{ opacity: 0, transition: 'opacity 0.18s ease, stroke 0.2s ease' }}
        />
        <circle
          ref={dotRef}
          r="5"
          fill={activeAccent}
          style={{ opacity: 0, transition: 'opacity 0.18s ease, fill 0.2s ease' }}
        />
      </svg>

      {/* Desktop/Tablet 3D-Projected Building Callout Pins (Level 1 only) */}
      <div className="landmark-pins-layer">
        {visibleBuildings.map((b) => {
          const isSelected = activeId === b.id;
          return (
            <button
              key={b.id}
              type="button"
              ref={(el) => {
                pinRefs.current[b.id] = el;
              }}
              className={`landmark-pin ${isSelected ? 'is-active' : ''} ${b.hasInterior ? 'has-interior' : ''}`}
              style={{ '--pin-accent': b.accentColor } as React.CSSProperties}
              onMouseEnter={() => onHoverBuilding(b.id)}
              onMouseLeave={() => onHoverBuilding(null)}
              onFocus={() => onHoverBuilding(b.id)}
              onClick={() => onSelectBuilding(b.id)}
              aria-label={`Inspect ${b.buildingName} — ${b.name}`}
            >
              <span className="landmark-pin-dot" aria-hidden="true" />
              <span className="landmark-pin-label">{b.shortLabel}</span>
              {b.hasInterior && <span className="landmark-pin-badge">ENTER</span>}
            </button>
          );
        })}
      </div>

      {/* Upper-Right Floating Telemetry Panel (Desktop/Tablet) */}
      <div className="telemetry-panel-desktop">
        <TelemetryPanel
          panelRef={panelRef}
          building={activeBuilding}
          level={level}
          onApproach={onSelectBuilding}
          onEnterInterior={onEnterInterior}
          onOpenBrief={onOpenBrief}
          onReturnToWorld={onReturnToWorld}
        />
      </div>

      {/* Bottom Explorer Dock (Desktop bar / Mobile compact strip) */}
      <div className="explorer-dock-shell is-world-compact">
        {/* Mobile Docked Brief Card (ONLY renders on intentional building selection!) */}
        {activeBuilding && (
          <div className="telemetry-panel-mobile">
            <TelemetryPanel
              building={activeBuilding}
              level={level}
              onApproach={onSelectBuilding}
              onEnterInterior={onEnterInterior}
              onOpenBrief={onOpenBrief}
              onReturnToWorld={onReturnToWorld}
              compactMobile
            />
          </div>
        )}

        <nav className="landmark-dock" aria-label="Planetary Landmarks">
          {visibleBuildings.map((b) => {
            const isSelected = activeId === b.id;
            const isZoomed = focusedId === b.id;
            return (
              <button
                key={b.id}
                type="button"
                className={`dock-chip ${isSelected ? 'is-active' : ''} ${isZoomed ? 'is-focused' : ''}`}
                style={{ '--chip-accent': b.accentColor } as React.CSSProperties}
                aria-pressed={isZoomed}
                onMouseEnter={() => onHoverBuilding(b.id)}
                onMouseLeave={() => onHoverBuilding(null)}
                onFocus={() => onHoverBuilding(b.id)}
                onClick={() => onSelectBuilding(b.id)}
              >
                <span className="dock-chip-dot" aria-hidden="true" />
                <span>{b.name}</span>
              </button>
            );
          })}
        </nav>

        <footer className="hud-bottombar">
          <div className="hud-cue">
            <span>Drag to Orbit</span>
            <span className="hud-cue-sep" aria-hidden="true">•</span>
            <span>Hover or Click Any Building</span>
          </div>

          <div className="hud-footer-right">
            <button
              type="button"
              className={`hud-labels-toggle ${showAllPins ? 'is-active' : ''}`}
              aria-pressed={showAllPins}
              onClick={() => setShowAllPins((v) => !v)}
            >
              {showAllPins ? 'Labels: On' : 'Labels: Off'}
            </button>
            <a
              className="hud-quiet-link"
              href="https://it.lanzar.me"
              target="_blank"
              rel="noopener noreferrer"
            >
              Local IT (HomeNet) ↗
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
}
