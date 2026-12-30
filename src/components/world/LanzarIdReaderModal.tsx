/*
    LanzarIdReaderModal.tsx

    In-world Atomic Age reader for all six LANZAR ID Complex stations:
    - Auth Server Central (/id/auth-server)
    - Developer Gateway (/id/developers)
    - Identity Plans / Live Commercial Pricing (/id/pricing)
    - OIDC Documentation (/id/documentation)
    - My LANZAR Account Hub (/id/my-account)
    - Security & Trust (/id/security)

    Uses a single InWorldReader mount across tab switches so focus restoration
    always returns to the originating atrium control on close, with a single <h1>
    per active destination and clean h1 -> h2 heading hierarchy.
*/

import { InWorldReader } from './InWorldReader';
import { LanzarIdHybridPanel } from './LanzarIdHybridPanel';
import { LANZAR_ID_DATA } from '../../data/lanzarIdData';

// =====================================
// Types
// =====================================

export type LanzarIdReaderMode =
  | 'auth-server'
  | 'developers'
  | 'pricing'
  | 'documentation'
  | 'my-account'
  | 'security';

export interface LanzarIdReaderState {
  mode: LanzarIdReaderMode;
}

interface LanzarIdReaderModalProps {
  reader: LanzarIdReaderState | null;
  onClose: () => void;
  onNavigate: (path: string) => void;
}

const NAV_TABS: Array<{ mode: LanzarIdReaderMode; label: string; route: string }> = [
  { mode: 'auth-server', label: 'Auth Server', route: '/id/auth-server' },
  { mode: 'developers', label: 'Developers', route: '/id/developers' },
  { mode: 'pricing', label: 'Pricing', route: '/id/pricing' },
  { mode: 'documentation', label: 'OIDC Docs', route: '/id/documentation' },
  { mode: 'my-account', label: 'My LANZAR', route: '/id/my-account' },
  { mode: 'security', label: 'Security', route: '/id/security' }
];

function IdNavStrip({
  activeMode,
  onNavigate
}: {
  activeMode: LanzarIdReaderMode;
  onNavigate: (path: string) => void;
}) {
  return (
    <nav className="hq-section-nav" aria-label="LANZAR ID Complex Sections">
      {NAV_TABS.map((tab) => (
        <button
          key={tab.mode}
          type="button"
          className={`hq-section-tab ${tab.mode === activeMode ? 'is-active' : ''}`}
          aria-current={tab.mode === activeMode ? 'page' : undefined}
          onClick={() => onNavigate(tab.route)}
        >
          {tab.label}
        </button>
      ))}
    </nav>
  );
}

// =====================================
// Component
// =====================================

export function LanzarIdReaderModal({
  reader,
  onClose,
  onNavigate
}: LanzarIdReaderModalProps) {
  if (!reader) return null;

  const metaByMode: Record<
    LanzarIdReaderMode,
    { eyebrow: string; accentColor: string; dialogLabel: string }
  > = {
    'auth-server': {
      eyebrow: 'LANZAR ID // AUTH SERVER CENTRAL',
      accentColor: '#38bdf8',
      dialogLabel: `${LANZAR_ID_DATA.authServer.heading} — LANZAR ID Complex`
    },
    developers: {
      eyebrow: 'LANZAR ID // DEVELOPER GATEWAY',
      accentColor: '#14b8a6',
      dialogLabel: `${LANZAR_ID_DATA.developers.heading} — LANZAR ID Complex`
    },
    pricing: {
      eyebrow: 'LANZAR ID // LIVE COMMERCIAL PRICING',
      accentColor: '#22d3ee',
      dialogLabel: `${LANZAR_ID_DATA.pricing.heading} — LANZAR ID Complex`
    },
    documentation: {
      eyebrow: 'LANZAR ID // OIDC DISCOVERY REFERENCE',
      accentColor: '#38bdf8',
      dialogLabel: `${LANZAR_ID_DATA.documentation.heading} — LANZAR ID Complex`
    },
    'my-account': {
      eyebrow: 'LANZAR ID // UNIFIED ACCOUNT HUB',
      accentColor: '#f46b45',
      dialogLabel: `${LANZAR_ID_DATA.myAccount.heading} — LANZAR ID Complex`
    },
    security: {
      eyebrow: 'LANZAR ID // SECURITY & TRUST',
      accentColor: '#ef4444',
      dialogLabel: `${LANZAR_ID_DATA.security.heading} — LANZAR ID Complex`
    }
  };

  const meta = metaByMode[reader.mode];

  const renderContent = () => {
    if (reader.mode === 'auth-server') {
      const data = LANZAR_ID_DATA.authServer;
      return (
        <div className="hq-reader-stack">
          <IdNavStrip activeMode="auth-server" onNavigate={onNavigate} />
          <h1 className="hq-reader-h1">{data.heading}</h1>
          <p className="in-world-reader-copy">{data.lead}</p>

          <LanzarIdHybridPanel />

          <div className="ws-card-grid">
            {data.pillars.map((pillar) => (
              <article
                key={pillar.title}
                className="ws-card"
                style={{ '--ws-accent': '#38bdf8' } as React.CSSProperties}
              >
                <h2 className="ws-card-title">{pillar.title}</h2>
                <p className="ws-card-copy">{pillar.detail}</p>
              </article>
            ))}
          </div>

          <section className="facility-brief-section" aria-label="Identity Architecture Layers">
            <div className="facility-brief-head">
              <h2>Auth Server vs. My LANZAR vs. Developer Gateway</h2>
              <span className="telemetry-status">3 LAYERS</span>
            </div>
            <div className="ws-card-grid">
              {data.layerDistinction.map((layer) => (
                <article
                  key={layer.layer}
                  className="ws-card"
                  style={{ '--ws-accent': '#f5c444' } as React.CSSProperties}
                >
                  <span className="ws-url-label">{layer.destination}</span>
                  <h2 className="ws-card-title">{layer.layer}</h2>
                  <p className="ws-card-copy">{layer.role}</p>
                </article>
              ))}
            </div>
          </section>

          <div className="hq-reader-cta-row">
            <a
              className="telemetry-cta is-primary"
              style={{ width: 'auto', paddingInline: '18px' }}
              href={data.primaryAppUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open auth.lanzar.me ↗
            </a>
            <button
              type="button"
              className="telemetry-cta is-secondary"
              style={{ width: 'auto', paddingInline: '18px' }}
              onClick={() => onNavigate('/id/documentation')}
            >
              View OIDC Discovery Docs →
            </button>
          </div>
        </div>
      );
    }

    if (reader.mode === 'developers') {
      const data = LANZAR_ID_DATA.developers;
      return (
        <div className="hq-reader-stack">
          <IdNavStrip activeMode="developers" onNavigate={onNavigate} />
          <h1 className="hq-reader-h1">{data.heading}</h1>
          <p className="in-world-reader-copy">{data.lead}</p>

          <div className="ws-note-box" role="note">
            <strong>ONBOARDING STATUS</strong>
            <p>{data.statusNote}</p>
          </div>

          <section className="facility-brief-section" aria-label="Live vs Planned Capabilities">
            <div className="facility-brief-head">
              <h2>Live Today vs. Planned</h2>
              <span className="telemetry-status">STATUS</span>
            </div>
            <div className="ws-card-grid">
              <article
                className="ws-card"
                style={{ '--ws-accent': '#14b8a6' } as React.CSSProperties}
              >
                <span className="ws-status-pill">LIVE TODAY</span>
                <h2 className="ws-card-title">Operational Endpoints &amp; Onboarding</h2>
                <ul className="id-plan-specs">
                  {data.statusBreakdown.operational.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
              <article
                className="ws-card"
                style={{ '--ws-accent': '#f5c444' } as React.CSSProperties}
              >
                <span className="ws-status-pill">PLANNED</span>
                <h2 className="ws-card-title">Upcoming Carrier &amp; Domain Tools</h2>
                <ul className="id-plan-specs">
                  {data.statusBreakdown.planned.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            </div>
          </section>

          <section className="facility-brief-section" aria-label="Integration Steps">
            <div className="facility-brief-head">
              <h2>Standard OIDC Integration Flow</h2>
              <span className="telemetry-status">PKCE S256</span>
            </div>
            <div className="ws-card-grid">
              {data.steps.map((s) => (
                <article
                  key={s.step}
                  className="ws-card"
                  style={{ '--ws-accent': '#14b8a6' } as React.CSSProperties}
                >
                  <span className="ws-status-pill">STEP {s.step}</span>
                  <h2 className="ws-card-title">{s.title}</h2>
                  <p className="ws-card-copy">{s.detail}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="facility-brief-section" aria-label="Verified Developer Resources">
            <div className="facility-brief-head">
              <h2>Verified Endpoints &amp; Resources</h2>
              <span className="telemetry-status">LIVE</span>
            </div>
            <div className="ws-card-grid">
              {data.resources.map((res) => (
                <article
                  key={res.href}
                  className="ws-card"
                  style={{ '--ws-accent': '#38bdf8' } as React.CSSProperties}
                >
                  <h2 className="ws-card-title">{res.label}</h2>
                  <p className="ws-card-copy">{res.description}</p>
                  <a
                    className="ws-card-btn"
                    href={res.href}
                    target={res.href.startsWith('http') ? '_blank' : undefined}
                    rel={res.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  >
                    {res.href.startsWith('mailto:') ? 'Send Email →' : 'Open Resource ↗'}
                  </a>
                </article>
              ))}
            </div>
          </section>

          <div className="hq-reader-cta-row">
            <button
              type="button"
              className="telemetry-cta is-primary"
              style={{ width: 'auto', paddingInline: '18px' }}
              onClick={() => onNavigate('/id/documentation')}
            >
              Inspect OIDC Metadata →
            </button>
            <button
              type="button"
              className="telemetry-cta is-secondary"
              style={{ width: 'auto', paddingInline: '18px' }}
              onClick={() => onNavigate('/id/pricing')}
            >
              View Live Plans →
            </button>
          </div>
        </div>
      );
    }

    if (reader.mode === 'pricing') {
      const data = LANZAR_ID_DATA.pricing;
      return (
        <div className="hq-reader-stack">
          <IdNavStrip activeMode="pricing" onNavigate={onNavigate} />
          <h1 className="hq-reader-h1">{data.heading}</h1>
          <p className="in-world-reader-copy">{data.intro}</p>

          <div className="id-billing-banner is-live" role="note">
            <strong>{data.billingBanner}</strong>
            <p>{data.billingNote}</p>
          </div>

          <LanzarIdHybridPanel />

          <div className="ws-card-grid">
            {data.tiers
              .filter((t) => t.id !== 'enterprise')
              .map((tier) => (
                <article
                  key={tier.id}
                  className="ws-card ws-pricing-card"
                  style={{ '--ws-accent': tier.accent } as React.CSSProperties}
                >
                  <span className="ws-status-pill">LIVE PLAN</span>
                  <h2 className="ws-card-title">{tier.name}</h2>
                  <div className="ws-price-hero">
                    {tier.price}
                    {tier.cadence && <span className="id-price-cadence">{tier.cadence}</span>}
                  </div>
                  <ul className="id-plan-specs">
                    <li>{tier.apps}</li>
                    <li>{tier.mau}</li>
                    <li>{tier.smsMfa}</li>
                    <li>{tier.customDomain}</li>
                  </ul>
                  <a
                    className="ws-card-btn"
                    href={`https://auth.lanzar.me/?view=account&mode=signup&plan=${tier.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {tier.id === 'developer' ? 'Start Free →' : `Choose ${tier.name} →`}
                  </a>
                </article>
              ))}
          </div>

          {data.tiers
            .filter((t) => t.id === 'enterprise')
            .map((tier) => (
              <article
                key={tier.id}
                className="ws-card ws-pricing-card id-enterprise-card"
                style={{ '--ws-accent': tier.accent } as React.CSSProperties}
              >
                <div className="id-enterprise-head">
                  <div>
                    <span className="ws-status-pill">CUSTOM TIER // HIGH VOLUME</span>
                    <h2 className="ws-card-title">{tier.name}</h2>
                  </div>
                  <div className="ws-price-hero">{tier.price}</div>
                </div>
                <ul className="id-plan-specs id-enterprise-specs">
                  <li>{tier.apps}</li>
                  <li>{tier.mau}</li>
                  <li>{tier.smsMfa}</li>
                  <li>{tier.customDomain}</li>
                </ul>
                <a
                  className="ws-card-btn"
                  href="mailto:jon@lanzar.me?subject=LANZAR%20ID%20Enterprise"
                >
                  Contact Sales →
                </a>
              </article>
            ))}

          <div className="hq-reader-cta-row">
            <a
              className="telemetry-cta is-primary"
              style={{ width: 'auto', paddingInline: '18px' }}
              href="https://auth.lanzar.me/?view=account&mode=signup&plan=developer"
              target="_blank"
              rel="noopener noreferrer"
            >
              Create Free Auth Account ↗
            </a>
            <button
              type="button"
              className="telemetry-cta is-secondary"
              style={{ width: 'auto', paddingInline: '18px' }}
              onClick={() => onNavigate('/id/developers')}
            >
              Developer Gateway →
            </button>
          </div>
        </div>
      );
    }

    if (reader.mode === 'documentation') {
      const data = LANZAR_ID_DATA.documentation;
      return (
        <div className="hq-reader-stack">
          <IdNavStrip activeMode="documentation" onNavigate={onNavigate} />
          <h1 className="hq-reader-h1">{data.heading}</h1>
          <p className="in-world-reader-copy">{data.lead}</p>

          <section className="facility-brief-section" aria-label="Live Discovery Metadata">
            <div className="facility-brief-head">
              <h2>Discovery Metadata</h2>
              <span className="telemetry-status">LIVE JSON</span>
            </div>
            <div className="id-table-scroll">
              <table className="id-spec-table">
                <thead>
                  <tr>
                    <th scope="col">Field</th>
                    <th scope="col">Published Value</th>
                  </tr>
                </thead>
                <tbody>
                  {data.metadata.map((row) => (
                    <tr key={row.key}>
                      <th scope="row">{row.key}</th>
                      <td>
                        <code>{row.value}</code>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="facility-brief-section" aria-label="Supported Claims">
            <div className="facility-brief-head">
              <h2>Supported Claims</h2>
              <span className="telemetry-status">{data.claims.length} CLAIMS</span>
            </div>
            <ul className="id-claims-list">
              {data.claims.map((claim) => (
                <li key={claim}>
                  <code>{claim}</code>
                </li>
              ))}
            </ul>
          </section>

          <section className="facility-brief-section" aria-label="Authorization Code PKCE Flow">
            <div className="facility-brief-head">
              <h2>Authorization Code + PKCE S256 Flow</h2>
              <span className="telemetry-status">5 STEPS</span>
            </div>
            <ol className="id-flow-list">
              {data.flowSteps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </section>

          <div className="ws-note-box" role="note">
            <strong>JWKS KEY FORMAT</strong>
            <p>{data.jwksNote}</p>
          </div>

          <section className="facility-brief-section" aria-label="Implemented vs Planned">
            <div className="facility-brief-head">
              <h2>Implemented vs. Planned</h2>
              <span className="telemetry-status">SCOPE</span>
            </div>
            <div className="ws-card-grid">
              <article
                className="ws-card"
                style={{ '--ws-accent': '#14b8a6' } as React.CSSProperties}
              >
                <span className="ws-status-pill">LIVE</span>
                <h2 className="ws-card-title">Implemented Today</h2>
                <ul className="id-plan-specs">
                  {data.implementationStatus.live.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
              <article
                className="ws-card"
                style={{ '--ws-accent': '#f5c444' } as React.CSSProperties}
              >
                <span className="ws-status-pill">PLANNED</span>
                <h2 className="ws-card-title">Planned Capabilities</h2>
                <ul className="id-plan-specs">
                  {data.implementationStatus.planned.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            </div>
          </section>

          <div className="hq-reader-cta-row">
            <a
              className="telemetry-cta is-primary"
              style={{ width: 'auto', paddingInline: '18px' }}
              href={data.discoveryUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open Discovery JSON ↗
            </a>
            <a
              className="telemetry-cta is-secondary"
              style={{ width: 'auto', paddingInline: '18px' }}
              href={data.jwksUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open JWKS Public Keys ↗
            </a>
          </div>
        </div>
      );
    }

    if (reader.mode === 'my-account') {
      const data = LANZAR_ID_DATA.myAccount;
      return (
        <div className="hq-reader-stack">
          <IdNavStrip activeMode="my-account" onNavigate={onNavigate} />
          <h1 className="hq-reader-h1">{data.heading}</h1>
          <p className="in-world-reader-copy">{data.lead}</p>

          <div className="ws-note-box" role="note">
            <strong>LIVE VS. PENDING ACTIVATION</strong>
            <p>{data.plannedNote}</p>
          </div>

          <div className="ws-card-grid">
            {data.features.map((feat) => (
              <article
                key={feat.title}
                className="ws-card"
                style={{ '--ws-accent': '#f46b45' } as React.CSSProperties}
              >
                <h2 className="ws-card-title">{feat.title}</h2>
                <p className="ws-card-copy">{feat.detail}</p>
              </article>
            ))}
          </div>

          <div className="hq-reader-cta-row">
            <a
              className="telemetry-cta is-primary"
              style={{ width: 'auto', paddingInline: '18px' }}
              href={data.accountUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open My LANZAR Account ↗
            </a>
            <a
              className="telemetry-cta is-secondary"
              style={{ width: 'auto', paddingInline: '18px' }}
              href={data.hubUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Visit LANZAR ID Hub ↗
            </a>
          </div>
        </div>
      );
    }

    const data = LANZAR_ID_DATA.security;
    return (
      <div className="hq-reader-stack">
        <IdNavStrip activeMode="security" onNavigate={onNavigate} />
        <h1 className="hq-reader-h1">{data.heading}</h1>
        <p className="in-world-reader-copy">{data.lead}</p>

        <div className="id-billing-banner is-security" role="note">
          <strong>{data.disclaimerTitle}</strong>
          <p>{data.disclaimer}</p>
        </div>

        <div className="ws-card-grid">
          {data.controls.map((ctrl) => (
            <article
              key={ctrl.title}
              className="ws-card"
              style={{ '--ws-accent': '#ef4444' } as React.CSSProperties}
            >
              <span className="ws-status-pill">ENFORCED SERVER-SIDE</span>
              <h2 className="ws-card-title">{ctrl.title}</h2>
              <p className="ws-card-copy">{ctrl.detail}</p>
            </article>
          ))}
        </div>

        <div className="hq-reader-cta-row">
          <button
            type="button"
            className="telemetry-cta is-primary"
            style={{ width: 'auto', paddingInline: '18px' }}
            onClick={() => onNavigate('/id/documentation')}
          >
            Inspect OIDC Specification →
          </button>
          <a
            className="telemetry-cta is-secondary"
            style={{ width: 'auto', paddingInline: '18px' }}
            href={LANZAR_ID_DATA.documentation.jwksUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Verify JWKS Keys ↗
          </a>
        </div>
      </div>
    );
  };

  return (
    <InWorldReader
      isOpen
      eyebrow={meta.eyebrow}
      title="LANZAR ID Complex"
      titleAs="p"
      dialogLabel={meta.dialogLabel}
      accentColor={meta.accentColor}
      onClose={onClose}
    >
      {renderContent()}
    </InWorldReader>
  );
}
