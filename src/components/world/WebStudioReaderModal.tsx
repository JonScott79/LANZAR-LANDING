/*
    WebStudioReaderModal.tsx

    In-world Atomic Age reader for all six LANZAR Web Studio stations:
    - Capabilities Wall (/services)
    - Active Missions / Portfolio Gallery (/web/portfolio)
    - Pricing Console (/web/pricing)
    - Service Brief & Interactive Project Brief Builder (/web/brief)
    - Meet Jon — Studio Approach (/web/meet-jon)
    - Consultation Terminal (/web/consultation)

    Uses a single InWorldReader mount across tab switches so focus restoration
    always returns to the originating studio control on close, with a single <h1>
    per active destination and clean h1 -> h2 heading hierarchy.
*/

import { useState, type FormEvent } from 'react';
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
    <nav className="hq-section-nav" aria-label="Web Studio Sections">
      {NAV_TABS.map((tab) => (
        <button
          key={tab.mode}
          type="button"
          className={`hq-section-tab ${tab.mode === activeMode ? 'is-active' : ''}`}
          aria-current={tab.mode === activeMode ? 'true' : undefined}
          onClick={() => onNavigate(tab.route)}
        >
          {tab.label}
        </button>
      ))}
    </nav>
  );
}

// =====================================
// Interactive Project Brief Builder
// =====================================

function ProjectBriefBuilder() {
  const cfg = WEB_STUDIO_DATA.serviceBrief.briefBuilder;
  const email = WEB_STUDIO_DATA.consultation.email;

  const [projectType, setProjectType] = useState(cfg.projectTypes[1] ?? cfg.projectTypes[0]);
  const [businessName, setBusinessName] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [existingUrl, setExistingUrl] = useState('');
  const [features, setFeatures] = useState<string[]>([]);
  const [budget, setBudget] = useState(cfg.budgetRanges[1] ?? '');
  const [timeline, setTimeline] = useState(cfg.timelines[1] ?? '');
  const [goals, setGoals] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const [preparedBrief, setPreparedBrief] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const toggleFeature = (feat: string) => {
    setFeatures((prev) =>
      prev.includes(feat) ? prev.filter((item) => item !== feat) : [...prev, feat]
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: string[] = [];

    if (!contactName.trim()) {
      nextErrors.push('Please enter your name.');
    }
    if (!contactEmail.trim()) {
      nextErrors.push('Please enter your email address.');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) {
      nextErrors.push('Please enter a valid email address.');
    }
    if (!goals.trim()) {
      nextErrors.push('Please share a short summary of your goals or required functionality.');
    }

    if (nextErrors.length > 0) {
      setErrors(nextErrors);
      setPreparedBrief(null);
      return;
    }

    setErrors([]);
    setCopied(false);

    const lines = [
      'LANZAR Web Studio — Project Brief',
      `Project Type: ${projectType}`,
      businessName.trim() ? `Business / Project: ${businessName.trim()}` : null,
      `Name: ${contactName.trim()}`,
      `Email: ${contactEmail.trim()}`,
      existingUrl.trim() ? `Existing Site: ${existingUrl.trim()}` : null,
      features.length > 0 ? `Requested Capabilities: ${features.join(', ')}` : null,
      budget ? `Estimated Budget: ${budget}` : null,
      timeline ? `Target Timeline: ${timeline}` : null,
      '',
      'Goals & Required Functionality:',
      goals.trim()
    ].filter((line): line is string => line !== null);

    setPreparedBrief(lines.join('\n'));
  };

  const handleCopy = async () => {
    if (!preparedBrief) return;
    try {
      await navigator.clipboard.writeText(preparedBrief);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleReset = () => {
    setBusinessName('');
    setContactName('');
    setContactEmail('');
    setExistingUrl('');
    setFeatures([]);
    setGoals('');
    setErrors([]);
    setPreparedBrief(null);
    setCopied(false);
  };

  const mailtoHref = preparedBrief
    ? `mailto:${email}?subject=${encodeURIComponent(
        `Project Brief: ${businessName.trim() || projectType}`
      )}&body=${encodeURIComponent(preparedBrief)}`
    : `mailto:${email}`;

  return (
    <section className="facility-brief-section" aria-label={cfg.heading}>
      <div className="facility-brief-head">
        <h2>{cfg.heading}</h2>
        <span className="telemetry-status">NO AUTO-SEND</span>
      </div>
      <p className="in-world-reader-copy" style={{ marginTop: '6px' }}>
        {cfg.intro}
      </p>

      <form className="ws-brief-form" onSubmit={handleSubmit} noValidate>
        <div className="ws-form-grid">
          <label className="ws-field">
            <span>Project Type</span>
            <select
              value={projectType}
              onChange={(e) => setProjectType(e.target.value)}
            >
              {cfg.projectTypes.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>

          <label className="ws-field">
            <span>Business or Project Name</span>
            <input
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="Optional"
            />
          </label>

          <label className="ws-field">
            <span>Your Name *</span>
            <input
              type="text"
              required
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="Required"
            />
          </label>

          <label className="ws-field">
            <span>Your Email *</span>
            <input
              type="email"
              required
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </label>

          <label className="ws-field">
            <span>Existing Website or Platform</span>
            <input
              type="url"
              value={existingUrl}
              onChange={(e) => setExistingUrl(e.target.value)}
              placeholder="https:// (optional)"
            />
          </label>

          <label className="ws-field">
            <span>Target Timeline</span>
            <select value={timeline} onChange={(e) => setTimeline(e.target.value)}>
              {cfg.timelines.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>

          <label className="ws-field">
            <span>Estimated Budget</span>
            <select value={budget} onChange={(e) => setBudget(e.target.value)}>
              {cfg.budgetRanges.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        </div>

        <fieldset className="ws-fieldset">
          <legend>Required Functionality (Optional)</legend>
          <div className="ws-checkbox-grid">
            {cfg.featureOptions.map((feat) => (
              <label key={feat} className="ws-checkbox-item">
                <input
                  type="checkbox"
                  checked={features.includes(feat)}
                  onChange={() => toggleFeature(feat)}
                />
                <span>{feat}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <label className="ws-field">
          <span>Goals &amp; What You Want to Build *</span>
          <textarea
            rows={4}
            required
            value={goals}
            onChange={(e) => setGoals(e.target.value)}
            placeholder="Share what you are building, what problem it should solve, and any must-have features..."
          />
        </label>

        {errors.length > 0 && (
          <div className="ws-form-error" role="alert">
            <strong>Please review before preparing your brief:</strong>
            <ul>
              {errors.map((err) => (
                <li key={err}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="hq-reader-cta-row">
          <button
            type="submit"
            className="telemetry-cta is-primary"
            style={{ width: 'auto', paddingInline: '18px' }}
          >
            Prepare Brief →
          </button>
          <button
            type="button"
            className="telemetry-cta is-secondary"
            style={{ width: 'auto', paddingInline: '16px' }}
            onClick={handleReset}
          >
            Reset Form
          </button>
        </div>
      </form>

      {preparedBrief && (
        <div className="ws-brief-ready" role="status">
          <strong>{cfg.deliveryNotice}</strong>
          <pre className="ws-brief-preview">{preparedBrief}</pre>
          <div className="hq-reader-cta-row">
            <a
              className="telemetry-cta is-primary"
              style={{ width: 'auto', paddingInline: '18px' }}
              href={mailtoHref}
            >
              Open in Email Client ({email}) ↗
            </a>
            <button
              type="button"
              className="telemetry-cta is-secondary"
              style={{ width: 'auto', paddingInline: '18px' }}
              onClick={handleCopy}
            >
              {copied ? 'Copied to Clipboard ✓' : 'Copy Brief to Clipboard'}
            </button>
          </div>
        </div>
      )}
    </section>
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
      eyebrow: 'WEB STUDIO // STUDIO APPROACH',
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

          <section className="facility-brief-section" aria-label={cap.comparison.heading}>
            <div className="facility-brief-head">
              <h2>{cap.comparison.heading}</h2>
              <span className="telemetry-status">WHICH FITS?</span>
            </div>
            <div className="ws-comparison-grid">
              {[cap.comparison.standardSite, cap.comparison.customApp].map((col) => (
                <article
                  key={col.title}
                  className="ws-card"
                  style={{ '--ws-accent': col.accent } as React.CSSProperties}
                >
                  <span className="ws-status-pill">{col.badge}</span>
                  <h3 className="ws-card-title" style={{ fontSize: '1.25rem' }}>
                    {col.title}
                  </h3>
                  <p className="ws-card-copy">{col.summary}</p>
                  <ul className="ws-checklist">
                    {col.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>

          <div className="ws-note-box">
            <strong>FOCUSED DIGITAL ENGINEERING</strong>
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
              Open Project Brief →
            </button>
          </div>
        </div>
      );
    }

    if (reader.mode === 'portfolio') {
      const port = WEB_STUDIO_DATA.portfolio;
      const featuredProject = port.projects.find((p) => p.id === 'lanzar-mothership') ?? null;
      const gridProjects = port.projects.filter((p) => p.id !== 'lanzar-mothership');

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

          {featuredProject && (
            <article
              className="ws-card ws-card-featured"
              style={{ '--ws-accent': featuredProject.accent } as React.CSSProperties}
            >
              <div className="ws-card-head">
                <span className="ws-status-pill">
                  {featuredProject.group} · {featuredProject.status}
                </span>
                <span className="ws-url-label">{featuredProject.displayUrl}</span>
              </div>
              <h2 className="ws-card-title">{featuredProject.name}</h2>
              <p className="ws-card-copy">{featuredProject.description}</p>
              <button
                type="button"
                className="ws-card-btn"
                onClick={() => onNavigate(featuredProject.internalRoute ?? '/')}
              >
                Explore Planet World →
              </button>
            </article>
          )}

          <div className="hq-essay-grid-2">
            {gridProjects.map((proj) => (
              <article
                key={proj.id}
                className="ws-card"
                style={{ '--ws-accent': proj.accent } as React.CSSProperties}
              >
                <span className="ws-group-kicker">{proj.group}</span>
                <div className="ws-card-head">
                  <span className="ws-status-pill">{proj.status}</span>
                  <span className="ws-url-label">{proj.displayUrl}</span>
                </div>
                <h2 className="ws-card-title">{proj.name}</h2>
                <p className="ws-card-copy">{proj.description}</p>
                <a
                  className="ws-card-btn"
                  href={proj.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Visit {proj.displayUrl} ↗
                </a>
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
              View Starting Prices →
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

          <div className="facility-brief-notice" role="note">
            <strong>Pricing Transparency:</strong> {pricing.pricingNotice}
          </div>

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
              <span className="telemetry-status">WRITTEN SCOPE</span>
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
              Open Project Brief →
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
          <div>
            <h1 className="hq-reader-h1">{brief.heading}</h1>
            <p className="hq-reader-p">{brief.lead}</p>
          </div>

          <ProjectBriefBuilder />

          <article className="hq-reader-article">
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
              onClick={() => onNavigate(jon.storyArchiveRoute)}
            >
              Read Full Founder Story (HQ Ch 09) →
            </button>
            <button
              type="button"
              className="telemetry-cta is-secondary"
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

        <section className="facility-brief-section" aria-label="What Happens Next">
          <div className="facility-brief-head">
            <h2>What Happens Next</h2>
            <span className="telemetry-status">3 STEPS</span>
          </div>
          <div className="ws-card-grid" style={{ marginTop: '10px' }}>
            {consult.whatHappensNext.map((s) => (
              <article
                key={s.step}
                className="ws-card"
                style={{ '--ws-accent': '#f46b45' } as React.CSSProperties}
              >
                <span className="ws-status-pill">STEP {s.step}</span>
                <h3 className="ws-card-title" style={{ fontSize: '1.18rem' }}>
                  {s.title}
                </h3>
                <p className="ws-card-copy">{s.detail}</p>
              </article>
            ))}
          </div>
        </section>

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

        <div className="hq-reader-cta-row">
          <button
            type="button"
            className="telemetry-cta is-secondary"
            style={{ width: 'auto', paddingInline: '18px' }}
            onClick={() => onNavigate('/web/brief')}
          >
            Prefer to write out scope first? Open Project Brief →
          </button>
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
