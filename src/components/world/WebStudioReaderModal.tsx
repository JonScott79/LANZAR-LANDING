/*
    WebStudioReaderModal.tsx

    In-world Atomic Age reader for all six LANZAR Web Studio stations:
    - Capabilities Wall (/services)
    - Active Missions / Portfolio Gallery (/web/portfolio)
    - Pricing Console (/web/pricing)
    - Service Brief — Escape the SaaS Trap (/web/brief)
    - Meet Jon (/web/meet-jon)
    - Consultation Terminal (/web/consultation)

    Uses a single InWorldReader mount across tab switches so focus restoration
    always returns to the originating studio control on close, with a single <h1>
    per active destination and clean h1 -> h2 heading hierarchy.
*/

import { InWorldReader } from './InWorldReader';
import { WEB_STUDIO_DATA } from '../../data/webStudioData';

// =====================================
// Types
// =====================================

export type WebStudioReaderMode =
  | 'capabilities'
  | 'portfolio'
  | 'pricing'
  | 'brief'
  | 'meet-jon'
  | 'consultation';

export interface WebStudioReaderState {
  mode: WebStudioReaderMode;
}

interface WebStudioReaderModalProps {
  reader: WebStudioReaderState | null;
  onClose: () => void;
  onNavigate: (path: string) => void;
}

const NAV_TABS: Array<{ mode: WebStudioReaderMode; label: string; route: string }> = [
  { mode: 'capabilities', label: 'Capabilities', route: '/services' },
  { mode: 'portfolio', label: 'Portfolio', route: '/web/portfolio' },
  { mode: 'pricing', label: 'Pricing', route: '/web/pricing' },
  { mode: 'brief', label: 'Service Brief', route: '/web/brief' },
  { mode: 'meet-jon', label: 'Meet Jon', route: '/web/meet-jon' },
  { mode: 'consultation', label: 'Consult', route: '/web/consultation' }
];

function StudioNavStrip({
  activeMode,
  onNavigate
}: {
  activeMode: WebStudioReaderMode;
  onNavigate: (path: string) => void;
}) {
  return (
    <nav className="hq-pill-strip" aria-label="Web Studio Sections">
      {NAV_TABS.map((tab) => (
        <button
          key={tab.mode}
          type="button"
          className={`hq-pill ${tab.mode === activeMode ? 'is-active' : ''}`}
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

export function WebStudioReaderModal({
  reader,
  onClose,
  onNavigate
}: WebStudioReaderModalProps) {
  if (!reader) return null;

  const metaByMode: Record<
    WebStudioReaderMode,
    { eyebrow: string; accentColor: string; dialogLabel: string }
  > = {
    capabilities: {
      eyebrow: 'WEB STUDIO // CAPABILITIES WALL',
      accentColor: '#f46b45',
      dialogLabel: `${WEB_STUDIO_DATA.capabilities.heading} — LANZAR Web Studio`
    },
    portfolio: {
      eyebrow: 'WEB STUDIO // ACTIVE MISSIONS GALLERY',
      accentColor: '#38bdf8',
      dialogLabel: `${WEB_STUDIO_DATA.portfolio.heading} — LANZAR Web Studio`
    },
    pricing: {
      eyebrow: 'WEB STUDIO // PRICING CONSOLE',
      accentColor: '#f5c444',
      dialogLabel: `${WEB_STUDIO_DATA.pricing.heading} — LANZAR Web Studio`
    },
    brief: {
      eyebrow: WEB_STUDIO_DATA.serviceBrief.eyebrow,
      accentColor: '#14b8a6',
      dialogLabel: `${WEB_STUDIO_DATA.serviceBrief.heading} — LANZAR Web Studio`
    },
    'meet-jon': {
      eyebrow: 'WEB STUDIO // FOUNDER INTRODUCTION',
      accentColor: '#f5c444',
      dialogLabel: `${WEB_STUDIO_DATA.meetJon.heading} — LANZAR Web Studio`
    },
    consultation: {
      eyebrow: 'WEB STUDIO // CONSULTATION TERMINAL',
      accentColor: '#f46b45',
      dialogLabel: `${WEB_STUDIO_DATA.consultation.heading} — LANZAR Web Studio`
    }
  };

  const meta = metaByMode[reader.mode];

  const renderContent = () => {
    if (reader.mode === 'capabilities') {
      const cap = WEB_STUDIO_DATA.capabilities;
      return (
        <div className="hq-reader-stack">
          <StudioNavStrip activeMode="capabilities" onNavigate={onNavigate} />
          <h1 className="hq-reader-h1">{cap.heading}</h1>
          <p className="in-world-reader-copy">{cap.intro}</p>

          <div className="ws-card-grid">
            {cap.services.map((svc) => (
              <article
                key={svc.id}
                className="ws-card"
                style={{ '--ws-accent': svc.accent } as React.CSSProperties}
              >
                <div className="ws-card-head">
                  <span className="ws-status-pill">{svc.status}</span>
                  {svc.priceLabel && <span className="ws-price-tag">{svc.priceLabel}</span>}
                </div>
                <h2 className="ws-card-title">{svc.name}</h2>
                <p className="ws-card-copy">{svc.description}</p>
                {svc.checklist && (
                  <ul className="ws-checklist">
                    {svc.checklist.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
                <button
                  type="button"
                  className="ws-card-btn"
                  onClick={() => onNavigate(svc.actionRoute)}
                >
                  {svc.actionLabel} →
                </button>
              </article>
            ))}
          </div>

          <div className="ws-note-box">
            <strong>EXPANDING ECOSYSTEM</strong>
            <p>{cap.expandingNote}</p>
          </div>

          <div className="hq-reader-cta-row">
            <button
              type="button"
              className="telemetry-cta is-primary"
              style={{ width: 'auto', paddingInline: '18px' }}
              onClick={() => onNavigate('/web/consultation')}
            >
              Schedule Free Briefing →
            </button>
            <button
              type="button"
              className="telemetry-cta is-secondary"
              style={{ width: 'auto', paddingInline: '18px' }}
              onClick={() => onNavigate('/web/brief')}
            >
              Read Full Service Brief →
            </button>
          </div>
        </div>
      );
    }

    if (reader.mode === 'portfolio') {
      const port = WEB_STUDIO_DATA.portfolio;
      return (
        <div className="hq-reader-stack">
          <StudioNavStrip activeMode="portfolio" onNavigate={onNavigate} />
          <h1 className="hq-reader-h1">{port.heading}</h1>

          <div className="ws-note-box">
            <strong>WATCH US BUILD</strong>
            {port.watchUsBuild.map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>

          <div className="ws-card-grid">
            {port.projects.map((proj) => (
              <article
                key={proj.id}
                className="ws-card"
                style={{ '--ws-accent': proj.accent } as React.CSSProperties}
              >
                <div className="ws-card-head">
                  <span className="ws-status-pill">{proj.status}</span>
                  <span className="ws-url-label">{proj.displayUrl}</span>
                </div>
                <h2 className="ws-card-title">{proj.name}</h2>
                <p className="ws-card-copy">{proj.description}</p>
                {proj.internalRoute ? (
                  <button
                    type="button"
                    className="ws-card-btn"
                    onClick={() => onNavigate(proj.internalRoute!)}
                  >
                    Return to {proj.displayUrl} →
                  </button>
                ) : (
                  <a
                    className="ws-card-btn"
                    href={proj.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Visit {proj.displayUrl} ↗
                  </a>
                )}
              </article>
            ))}
          </div>

          <div className="hq-reader-cta-row">
            <button
              type="button"
              className="telemetry-cta is-primary"
              style={{ width: 'auto', paddingInline: '18px' }}
              onClick={() => onNavigate('/web/consultation')}
            >
              Start Your Mission →
            </button>
            <button
              type="button"
              className="telemetry-cta is-secondary"
              style={{ width: 'auto', paddingInline: '18px' }}
              onClick={() => onNavigate('/web/pricing')}
            >
              View Official Pricing →
            </button>
          </div>
        </div>
      );
    }

    if (reader.mode === 'pricing') {
      const pricing = WEB_STUDIO_DATA.pricing;
      return (
        <div className="hq-reader-stack">
          <StudioNavStrip activeMode="pricing" onNavigate={onNavigate} />
          <h1 className="hq-reader-h1">{pricing.heading}</h1>
          <p className="in-world-reader-copy">{pricing.intro}</p>

          <div className="ws-card-grid">
            {pricing.tiers.map((tier) => (
              <article
                key={tier.id}
                className="ws-card ws-pricing-card"
                style={{ '--ws-accent': tier.accent } as React.CSSProperties}
              >
                <span className="ws-status-pill">
                  {tier.id === 'brand-identity' ? 'CUSTOM QUOTE' : 'STARTING PRICE'}
                </span>
                <h2 className="ws-card-title">{tier.name}</h2>
                <div className="ws-price-hero">{tier.price}</div>
                <p className="ws-card-copy">{tier.summary}</p>
                <button
                  type="button"
                  className="ws-card-btn"
                  onClick={() => onNavigate('/web/consultation')}
                >
                  Discuss This Scope →
                </button>
              </article>
            ))}
          </div>

          <section className="facility-brief-section" aria-label={pricing.includedHeading}>
            <div className="facility-brief-head">
              <h2>{pricing.includedHeading}</h2>
              <span className="telemetry-status">FLAT-RATE</span>
            </div>
            <ul className="ws-included-grid">
              {pricing.included.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <div className="hq-reader-cta-row">
            <button
              type="button"
              className="telemetry-cta is-primary"
              style={{ width: 'auto', paddingInline: '18px' }}
              onClick={() => onNavigate('/web/consultation')}
            >
              Schedule Free Briefing →
            </button>
            <button
              type="button"
              className="telemetry-cta is-secondary"
              style={{ width: 'auto', paddingInline: '18px' }}
              onClick={() => onNavigate('/web/brief')}
            >
              Read Service Brief →
            </button>
          </div>
        </div>
      );
    }

    if (reader.mode === 'brief') {
      const brief = WEB_STUDIO_DATA.serviceBrief;
      return (
        <div className="hq-reader-stack">
          <StudioNavStrip activeMode="brief" onNavigate={onNavigate} />
          <article className="hq-reader-article">
            <h1 className="hq-reader-h1">{brief.heading}</h1>
            <p className="hq-reader-p">{brief.lead}</p>
            {brief.sections.map((section) => (
              <section key={section.heading} className="hq-policy-section">
                <h2 className="hq-reader-subheading">{section.heading}</h2>
                {section.paragraphs.map((p, idx) => (
                  <p key={idx} className="hq-reader-p">
                    {p}
                  </p>
                ))}
                {section.bullets && (
                  <ul className="facility-brief-highlights">
                    {section.bullets.map((b) => (
                      <li key={b.label}>
                        <strong>{b.label}:</strong> {b.text}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </article>

          <div className="hq-reader-cta-row">
            <button
              type="button"
              className="telemetry-cta is-primary"
              style={{ width: 'auto', paddingInline: '18px' }}
              onClick={() => onNavigate('/web/consultation')}
            >
              Ready for Launch →
            </button>
            <button
              type="button"
              className="telemetry-cta is-secondary"
              style={{ width: 'auto', paddingInline: '18px' }}
              onClick={() => onNavigate('/web/pricing')}
            >
              Open Pricing Console →
            </button>
          </div>
        </div>
      );
    }

    if (reader.mode === 'meet-jon') {
      const jon = WEB_STUDIO_DATA.meetJon;
      return (
        <div className="hq-reader-stack">
          <StudioNavStrip activeMode="meet-jon" onNavigate={onNavigate} />
          <article className="hq-reader-article">
            <h1 className="hq-reader-h1">{jon.heading}</h1>
            <p className="hq-reader-p">
              <strong>{jon.greeting}</strong>
            </p>
            {jon.paragraphs.map((p, i) => (
              <p key={i} className="hq-reader-p">
                {p}
              </p>
            ))}
            <p className="hq-reader-closing">{jon.closing}</p>
          </article>

          <div className="hq-reader-cta-row">
            <button
              type="button"
              className="telemetry-cta is-primary"
              style={{ width: 'auto', paddingInline: '18px' }}
              onClick={() => onNavigate('/web/consultation')}
            >
              Open Consultation Terminal →
            </button>
            <a
              className="telemetry-cta is-secondary"
              style={{ width: 'auto', paddingInline: '18px' }}
              href={WEB_STUDIO_DATA.consultation.calendlyUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Book on Calendly ↗
            </a>
          </div>
        </div>
      );
    }

    const consult = WEB_STUDIO_DATA.consultation;
    return (
      <div className="hq-reader-stack">
        <StudioNavStrip activeMode="consultation" onNavigate={onNavigate} />
        <h1 className="hq-reader-h1">{consult.heading}</h1>
        <p className="hq-reader-p">
          <strong>{consult.lead}</strong>
        </p>
        {consult.paragraphs.map((p, i) => (
          <p key={i} className="in-world-reader-copy">
            {p}
          </p>
        ))}

        <div className="ws-consult-primary">
          <a
            className="telemetry-cta is-primary"
            href={consult.calendlyUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Schedule Your Free Mission Briefing (Calendly) ↗
          </a>
        </div>

        <div className="hq-contact-grid">
          <a className="hq-contact-card" href={`mailto:${consult.email}`}>
            <span className="hq-essay-kicker">SEND AN EMAIL</span>
            <strong className="hq-essay-title">{consult.email}</strong>
            <span className="hq-essay-desc">
              Share your goals, timeline, and links directly with Jon.
            </span>
          </a>
          <a className="hq-contact-card" href={consult.phoneHref}>
            <span className="hq-essay-kicker">CALL DIRECT</span>
            <strong className="hq-essay-title">{consult.phoneDisplay}</strong>
            <span className="hq-essay-desc">
              Talk directly with a veteran-owned Massachusetts studio.
            </span>
          </a>
        </div>

        <ul className="ws-trust-row" aria-label="Studio Commitments">
          {consult.trustPoints.map((pt) => (
            <li key={pt}>✓ {pt}</li>
          ))}
        </ul>
      </div>
    );
  };

  return (
    <InWorldReader
      isOpen
      eyebrow={meta.eyebrow}
      title="LANZAR Web Studio"
      titleAs="p"
      dialogLabel={meta.dialogLabel}
      accentColor={meta.accentColor}
      onClose={onClose}
    >
      {renderContent()}
    </InWorldReader>
  );
}
