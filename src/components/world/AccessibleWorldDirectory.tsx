/*
    AccessibleWorldDirectory.tsx

    Registry-driven semantic HTML directory & accessible World Atlas overlay.

    Responsibilities

    - Keep every visible facility and public product crawlable inside real HTML links
    - Render silently (.sr-only) when closed and open as an interactive Atlas when toggled
    - Respect visibility, lifecycle status, and feature-flag gating via Product Registry
*/

import { Link } from 'react-router-dom';
import { getVisibleBuildings } from '../../config/buildings';
import { getDirectoryProducts } from '../../config/products';
import { useDialogFocusTrap } from './useDialogFocusTrap';

// =====================================
// Props
// =====================================

interface AccessibleWorldDirectoryProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectBuilding: (buildingId: string) => void;
}

// =====================================
// Component
// =====================================

export function AccessibleWorldDirectory({
  isOpen,
  onClose,
  onSelectBuilding
}: AccessibleWorldDirectoryProps) {
  const buildings = getVisibleBuildings();
  const directoryProducts = getDirectoryProducts();
  const dialogRef = useDialogFocusTrap(isOpen, onClose);

  const content = (
    <section
      className={isOpen ? 'world-directory-sheet' : 'sr-only'}
      aria-label="LANZAR Projects and World Directory"
      role={isOpen ? 'dialog' : undefined}
      aria-modal={isOpen ? true : undefined}
    >
      <div className="world-directory-header">
        <div>
          <span className="in-world-reader-eyebrow">LANZAR PROJECTS // ACCESSIBLE WORLD DIRECTORY</span>
          <h2 className="world-directory-title">LANZAR — Launch Bigger.</h2>
          <p className="world-directory-lead">
            Veteran-owned technology company building bespoke websites, engineered software, AI tools, and digital infrastructure. Explore every visible facility below without requiring 3D interaction.
          </p>
        </div>
        {isOpen && (
          <button
            type="button"
            className="nav-pill-btn"
            onClick={onClose}
            aria-label="Close projects directory"
          >
            ✕ Close
          </button>
        )}
      </div>

      <div className="world-directory-grid">
        {buildings.map((building) => {
          const products = directoryProducts.filter((p) => p.buildingId === building.id);
          return (
            <article
              key={building.id}
              className="world-directory-card"
              style={{ '--card-accent': building.accentColor } as React.CSSProperties}
            >
              <div className="world-directory-card-head">
                <span className="telemetry-kicker">{building.buildingName}</span>
                <span className="telemetry-status">{building.status}</span>
              </div>
              <h3 className="world-directory-card-title">{building.name}</h3>
              <p className="world-directory-card-copy">{building.description}</p>

              {products.length > 0 && (
                <ul className="world-directory-products">
                  {products.map((product) => (
                    <li key={product.id} className="world-directory-product-item">
                      <div>
                        <strong>{product.name}</strong>{' '}
                        <span className="world-directory-badge">{product.branding.statusLabel}</span>
                        <p>{product.tagline}</p>
                      </div>
                      <div className="world-directory-links">
                        {product.routing.internalRoute && (
                          <Link
                            to={product.routing.internalRoute}
                            onClick={onClose}
                            className="world-directory-link"
                          >
                            Explore {product.name} →
                          </Link>
                        )}
                        {product.routing.externalAppUrl && (
                          <a
                            href={product.routing.externalAppUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="world-directory-link is-ext"
                          >
                            Launch App ↗
                          </a>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {isOpen && (
                <button
                  type="button"
                  className="telemetry-cta is-secondary world-directory-approach"
                  onClick={() => {
                    onClose();
                    onSelectBuilding(building.id);
                  }}
                >
                  Approach {building.buildingName} in 3D →
                </button>
              )}
            </article>
          );
        })}
      </div>

      <nav className="world-directory-footer" aria-label="Company Archive Links">
        <Link to="/services/" onClick={onClose}>Web Services</Link>
        <Link to="/web/pricing/" onClick={onClose}>Web Pricing</Link>
        <Link to="/id/pricing/" onClick={onClose}>LANZAR ID Pricing</Link>
        <Link to="/id/documentation/" onClick={onClose}>OIDC Docs</Link>
        <Link to="/support/" onClick={onClose}>Support Tickets</Link>
        <Link to="/labs/ai/" onClick={onClose}>LANZAR AI</Link>
        <Link to="/coffee/" onClick={onClose}>Stir My Coffee™</Link>
        <Link to="/about/" onClick={onClose}>Our Story (10 Chapters)</Link>
        <Link to="/blog/" onClick={onClose}>Field Notes (001–007)</Link>
        <Link to="/contact/" onClick={onClose}>Contact</Link>
        <Link to="/privacy/" onClick={onClose}>Privacy</Link>
        <Link to="/terms/" onClick={onClose}>Terms</Link>
        <a href="https://it.lanzar.me" target="_blank" rel="noopener noreferrer">
          Local IT (HomeNet) ↗
        </a>
        <a
          href="https://calendly.com/jonny-scott79/web-design-consultation"
          target="_blank"
          rel="noopener noreferrer"
        >
          Schedule Consultation ↗
        </a>
      </nav>
    </section>
  );

  if (!isOpen) return content;

  return (
    <div
      ref={dialogRef}
      tabIndex={-1}
      className="in-world-reader-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {content}
    </div>
  );
}
