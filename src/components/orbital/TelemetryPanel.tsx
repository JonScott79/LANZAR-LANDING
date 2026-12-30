/*
    TelemetryPanel.tsx

    Upper-right floating Atomic Age information panel for World & Exterior views.

    Responsibilities

    - Display building name, status, character portrait/greeting, highlights, and CTAs
    - Support SPA links (/web), static legacy links (/about/), and external subdomains
    - Provide Approach Building (Level 1 -> 2), Enter Interior (Level 2 -> 3), and Return controls
*/

import { Link } from 'react-router-dom';
import type { BuildingConfig, ExplorationLevel } from '../../config/buildings';
import { getProductsByBuilding } from '../../config/products';

// =====================================
// Props
// =====================================

interface TelemetryPanelProps {
  building: BuildingConfig | null;
  level: ExplorationLevel;
  onApproach: (buildingId: string) => void;
  onEnterInterior: (buildingId: string) => void;
  onOpenBrief?: (buildingId: string) => void;
  onReturnToWorld: () => void;
  panelRef?: React.RefObject<HTMLElement>;
  compactMobile?: boolean;
}

// =====================================
// Component
// =====================================

export function TelemetryPanel({
  building,
  level,
  onApproach,
  onEnterInterior,
  onOpenBrief,
  onReturnToWorld,
  panelRef,
  compactMobile = false
}: TelemetryPanelProps) {
  if (!building) {
    return (
      <aside
        ref={panelRef}
        className="telemetry-panel telemetry-panel-idle"
        aria-live="polite"
      >
        <div className="telemetry-strip">
          <span className="telemetry-kicker">ORBITAL TELEMETRY // READY</span>
        </div>
        <h2 className="telemetry-title">EXPLORE LANZAR</h2>
        <p className="telemetry-desc">
          Drag to orbit the planet. Hover any Atomic Age landmark to illuminate it, or click a building to approach.
        </p>
      </aside>
    );
  }

  const isExterior = level === 'exterior';
  const accentStyle = { '--panel-accent': building.accentColor } as React.CSSProperties;
  const facilityProducts = getProductsByBuilding(building.id);

  const renderPrimaryLink = () => {
    const { label, href, external } = building.primaryAction;
    if (external) {
      return (
        <a
          className={`telemetry-cta ${isExterior && building.hasInterior ? 'is-secondary' : 'is-primary'}`}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
        >
          {label} ↗
        </a>
      );
    }
    return (
      <Link
        className={`telemetry-cta ${isExterior && building.hasInterior ? 'is-secondary' : 'is-primary'}`}
        to={href}
      >
        {label} →
      </Link>
    );
  };

  if (compactMobile) {
    return (
      <aside
        ref={panelRef}
        className="telemetry-panel telemetry-panel-compact"
        style={accentStyle}
        aria-live="polite"
        aria-label={`${building.buildingName} Brief`}
      >
        <div className="telemetry-strip">
          <span className="telemetry-kicker">{building.buildingName.toUpperCase()}</span>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <span className="telemetry-status">{building.status}</span>
            <button
              type="button"
              className="telemetry-dismiss-btn"
              onClick={onReturnToWorld}
              aria-label={`Dismiss ${building.buildingName} panel`}
            >
              ×
            </button>
          </div>
        </div>
        <h2 className="telemetry-title">{building.name}</h2>
        <p className="telemetry-tagline">{building.tagline}</p>

        {building.character && (
          <div className="telemetry-character-card">
            <img
              className="telemetry-character-avatar"
              src={building.character.portraitUrl}
              alt={building.character.name}
              width={34}
              height={34}
              decoding="async"
            />
            <div>
              <div className="telemetry-character-name">
                {building.character.name} • <span>{building.character.role}</span>
              </div>
            </div>
          </div>
        )}

        <div className="telemetry-actions">
          {!isExterior && (
            <button
              type="button"
              className="telemetry-cta is-primary"
              onClick={() => onApproach(building.id)}
            >
              Approach →
            </button>
          )}
          {isExterior && building.hasInterior && (
            <button
              type="button"
              className="telemetry-cta is-primary"
              onClick={() => onEnterInterior(building.id)}
            >
              {building.enterLabel ?? 'Enter →'}
            </button>
          )}
          {onOpenBrief && (
            <button
              type="button"
              className="telemetry-cta is-secondary telemetry-brief-btn"
              onClick={() => onOpenBrief(building.id)}
            >
              Brief
            </button>
          )}
        </div>
      </aside>
    );
  }

  return (
    <aside
      ref={panelRef}
      className="telemetry-panel"
      style={accentStyle}
      aria-live="polite"
      aria-label={`${building.buildingName} Information`}
    >
      <div className="telemetry-strip">
        <span className="telemetry-kicker">{building.buildingName.toUpperCase()}</span>
        <span className="telemetry-status">{building.status}</span>
      </div>

      <h2 className="telemetry-title">{building.name}</h2>
      <p className="telemetry-tagline">{building.tagline}</p>

      {building.character && (
        <div className="telemetry-character-card">
          <img
            className="telemetry-character-avatar"
            src={building.character.portraitUrl}
            alt={building.character.name}
            width={44}
            height={44}
            decoding="async"
          />
          <div>
            <div className="telemetry-character-name">
              {building.character.name} • <span>{building.character.role}</span>
            </div>
            <p className="telemetry-character-quote">
              “{building.character.exteriorGreeting}”
            </p>
          </div>
        </div>
      )}

      <p className="telemetry-desc">{building.description}</p>

      <ul className="telemetry-highlights">
        {building.highlights.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      {facilityProducts.length > 1 && (
        <div className="telemetry-facility-products" aria-label="Products inside this facility">
          <span className="telemetry-section-label">INSIDE THIS FACILITY</span>
          <div className="telemetry-product-list">
            {facilityProducts.map((product) => {
              const internalRoute = product.routing.internalRoute;
              const externalUrl = product.routing.externalAppUrl;
              if (internalRoute) {
                return (
                  <Link
                    key={product.id}
                    className="telemetry-product-chip"
                    style={{ '--chip-accent': product.branding.accentColor } as React.CSSProperties}
                    to={internalRoute}
                  >
                    <span>{product.name}</span>
                    <span className="telemetry-product-status">{product.branding.statusLabel}</span>
                  </Link>
                );
              }
              if (externalUrl) {
                return (
                  <a
                    key={product.id}
                    className="telemetry-product-chip"
                    style={{ '--chip-accent': product.branding.accentColor } as React.CSSProperties}
                    href={externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>{product.name}</span>
                    <span className="telemetry-product-status">{product.branding.statusLabel}</span>
                  </a>
                );
              }
              return (
                <span
                  key={product.id}
                  className="telemetry-product-chip"
                  style={{ '--chip-accent': product.branding.accentColor } as React.CSSProperties}
                >
                  <span>{product.name}</span>
                  <span className="telemetry-product-status">{product.branding.statusLabel}</span>
                </span>
              );
            })}
          </div>
        </div>
      )}

      <div className="telemetry-actions">
        {!isExterior && (
          <button
            type="button"
            className="telemetry-cta is-primary"
            onClick={() => onApproach(building.id)}
          >
            Approach Building →
          </button>
        )}

        {isExterior && building.hasInterior && (
          <button
            type="button"
            className="telemetry-cta is-primary"
            onClick={() => onEnterInterior(building.id)}
          >
            {building.enterLabel ?? 'Enter Facility →'}
          </button>
        )}

        {renderPrimaryLink()}

        {onOpenBrief && (
          <button
            type="button"
            className="telemetry-cta is-secondary telemetry-brief-btn"
            onClick={() => onOpenBrief(building.id)}
          >
            Read Facility Brief
          </button>
        )}

        {isExterior && (
          <button
            type="button"
            className="telemetry-back-link"
            onClick={onReturnToWorld}
          >
            ← Return to World
          </button>
        )}
      </div>

      <div className="telemetry-footer">
        <span>SIGNAGE: {building.signageText}</span>
        <span>
          {building.primaryAction.external
            ? building.primaryAction.href.replace(/^https?:\/\//, '')
            : building.primaryAction.href}
        </span>
      </div>
    </aside>
  );
}
