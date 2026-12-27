/*
    InteriorNavigation.tsx

    Accessible bottom station selector dock for Level 3 building interiors.

    Responsibilities

    - List every interactive station inside the current interior
    - Sync selection across mouse, keyboard Tab, and touch taps
    - Trigger smooth interior camera glides or direct exit back to Exterior
*/

import type { InteriorObjectConfig } from '../../config/buildings';

// =====================================
// Props
// =====================================

interface InteriorNavigationProps {
  objects: InteriorObjectConfig[];
  activeObjectId: string | null;
  facilityName?: string;
  onSelectObject: (id: string) => void;
  onHoverObject: (id: string | null) => void;
  onExitInterior: () => void;
}

// =====================================
// Component
// =====================================

export function InteriorNavigation({
  objects,
  activeObjectId,
  facilityName,
  onSelectObject,
  onHoverObject,
  onExitInterior
}: InteriorNavigationProps) {
  const dockObjects = objects.filter((obj) => !obj.hideFromDock);

  return (
    <nav
      className="landmark-dock interior-station-dock"
      aria-label={facilityName ? `${facilityName} Stations` : 'Facility Stations'}
    >
      {dockObjects.map((obj) => {
        const active = activeObjectId === obj.id;
        return (
          <button
            key={obj.id}
            type="button"
            className={`dock-chip ${active ? 'is-active is-focused' : ''}`}
            style={{ '--chip-accent': obj.accentColor } as React.CSSProperties}
            aria-pressed={active}
            onMouseEnter={() => onHoverObject(obj.id)}
            onMouseLeave={() => onHoverObject(null)}
            onFocus={() => onHoverObject(obj.id)}
            onClick={() => {
              if (obj.category === 'exit') {
                onExitInterior();
              } else {
                onSelectObject(obj.id);
              }
            }}
          >
            <span className="dock-chip-dot" aria-hidden="true" />
            <span>{obj.shortLabel}</span>
          </button>
        );
      })}
    </nav>
  );
}
