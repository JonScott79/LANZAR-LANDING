/*
    PythosReaderModal.tsx

    In-world Atomic Age reader for the four PYTHOS Observatory research consoles:
    - Main Terminal & Study Hub (/pythos/terminal)
    - Equations & Symbolic Verification (/pythos/equations)
    - Physics Lab & 17 Live Sim Lab Models (/pythos/physics-lab)
    - Research, Mission & Pythos for Education (/pythos/research)

    Uses a single InWorldReader mount across Observatory tabs so focus restoration
    always returns cleanly to the originating station control, with exactly one
    semantic <h1> per active view.
*/

import { InWorldReader } from './InWorldReader';
import { PYTHOS_DATA } from '../../data/pythosData';

// =====================================
// Types
// =====================================

export type PythosReaderState = {
  mode: 'terminal' | 'equations' | 'physics-lab' | 'research';
};

interface PythosReaderModalProps {
  reader: PythosReaderState | null;
  onClose: () => void;
  onNavigate: (path: string) => void;
}

const PYTHOS_TABS: Array<{
  mode: PythosReaderState['mode'];
  label: string;
  route: string;
}> = [
  { mode: 'terminal', label: 'Main Terminal', route: '/pythos/terminal' },
  { mode: 'equations', label: 'Equations & CAS', route: '/pythos/equations' },
  { mode: 'physics-lab', label: 'Physics Lab', route: '/pythos/physics-lab' },
  { mode: 'research', label: 'Research & Mission', route: '/pythos/research' }
];

function PythosNavStrip({
  activeMode,
  onNavigate
}: {
  activeMode: PythosReaderState['mode'];
  onNavigate: (path: string) => void;
}) {
  return (
    <nav className="hq-section-nav" aria-label="PYTHOS Observatory Sections">
      {PYTHOS_TABS.map((tab) => (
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
// Component
// =====================================

export function PythosReaderModal({
  reader,
  onClose,
  onNavigate
}: PythosReaderModalProps) {
  if (!reader) return null;

  let eyebrow = '';
  let dialogLabel = '';
  let accentColor = '#14b8a6';
  let body: React.ReactNode = null;

  if (reader.mode === 'terminal') {
    const d = PYTHOS_DATA.terminal;
    eyebrow = `MAIN TERMINAL // PYTHOS ${PYTHOS_DATA.version}`;
    dialogLabel = `${d.heading} — PYTHOS Observatory`;
    accentColor = '#38bdf8';

    body = (
      <div className="hq-reader-stack">
        <PythosNavStrip activeMode="terminal" onNavigate={onNavigate} />

        <div>
          <h1 className="hq-reader-h1">{d.heading}</h1>
          <p className="in-world-reader-copy">{d.lead}</p>
        </div>

        <section className="facility-brief-section" aria-label="Study Hub Modules">
          <div className="facility-brief-head">
            <h2>Study Hub</h2>
            <span className="telemetry-status">LIVE · {PYTHOS_DATA.version}</span>
          </div>
          <div className="ws-card-grid" style={{ marginTop: '10px' }}>
            {d.studyHub.map((item) => (
              <article
                key={item.title}
                className="ws-card"
                style={{ '--ws-accent': item.accent ?? '#38bdf8' } as React.CSSProperties}
              >
                {item.badge && <span className="ws-status-pill">{item.badge}</span>}
                <h2 className="ws-card-title">{item.title}</h2>
                <p className="ws-card-copy">{item.detail}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="facility-brief-section" aria-label="SymPy CAS-Verified Drill Topics">
          <div className="facility-brief-head">
            <h2>CAS-Verified Drill Topics</h2>
            <span className="telemetry-status">8 TOPICS</span>
          </div>
          <ul className="facility-brief-highlights">
            {d.drillTopics.map((topic) => (
              <li key={topic}>{topic}</li>
            ))}
          </ul>
        </section>

        <section className="facility-brief-section" aria-label="Getting Started">
          <div className="facility-brief-head">
            <h2>How to Start</h2>
            <span className="telemetry-status">FREE · NO PAYWALL</span>
          </div>
          <div className="ws-card-grid" style={{ marginTop: '10px' }}>
            {d.howToStart.map((step) => (
              <article
                key={step.title}
                className="ws-card"
                style={{ '--ws-accent': '#14b8a6' } as React.CSSProperties}
              >
                <h2 className="ws-card-title">{step.title}</h2>
                <p className="ws-card-copy">{step.detail}</p>
              </article>
            ))}
          </div>
        </section>

        <div className="hq-reader-cta-row">
          <a
            className="telemetry-cta is-primary"
            style={{ width: 'auto', paddingInline: '18px' }}
            href={PYTHOS_DATA.appUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Launch Pythos App ↗
          </a>
          <button
            type="button"
            className="telemetry-cta is-secondary"
            style={{ width: 'auto', paddingInline: '18px' }}
            onClick={() => onNavigate('/pythos/equations')}
          >
            Inspect Equations &amp; CAS →
          </button>
        </div>
      </div>
    );
  } else if (reader.mode === 'equations') {
    const d = PYTHOS_DATA.equations;
    eyebrow = 'EQUATION BOARD // SYMBOLIC & CAS VERIFICATION';
    dialogLabel = `${d.heading} — PYTHOS Observatory`;
    accentColor = '#f5c444';

    body = (
      <div className="hq-reader-stack">
        <PythosNavStrip activeMode="equations" onNavigate={onNavigate} />

        <div>
          <h1 className="hq-reader-h1">{d.heading}</h1>
          <p className="in-world-reader-copy">{d.lead}</p>
        </div>

        <div className="ws-card-grid">
          {d.capabilities.map((cap) => (
            <article
              key={cap.title}
              className="ws-card"
              style={{ '--ws-accent': cap.accent ?? '#f5c444' } as React.CSSProperties}
            >
              {cap.badge && <span className="ws-status-pill">{cap.badge}</span>}
              <h2 className="ws-card-title">{cap.title}</h2>
              <p className="ws-card-copy">{cap.detail}</p>
            </article>
          ))}
        </div>

        <section className="facility-brief-section" aria-label="Supported Mathematics and Tools">
          <div className="facility-brief-head">
            <h2>Subjects, Rendering &amp; Instruments</h2>
            <span className="telemetry-status">MATH ENGINE</span>
          </div>
          <ul className="facility-brief-highlights">
            {d.tools.map((tool) => (
              <li key={tool}>{tool}</li>
            ))}
          </ul>
        </section>

        <div className="hq-reader-cta-row">
          <a
            className="telemetry-cta is-primary"
            style={{ width: 'auto', paddingInline: '18px' }}
            href={PYTHOS_DATA.appUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Solve in Pythos App ↗
          </a>
          <button
            type="button"
            className="telemetry-cta is-secondary"
            style={{ width: 'auto', paddingInline: '18px' }}
            onClick={() => onNavigate('/pythos/physics-lab')}
          >
            Explore Physics Lab →
          </button>
        </div>
      </div>
    );
  } else if (reader.mode === 'physics-lab') {
    const d = PYTHOS_DATA.physicsLab;
    eyebrow = 'PHYSICS LAB // 17 LIVE SIM LAB INSTRUMENTS';
    dialogLabel = `${d.heading} — PYTHOS Observatory`;
    accentColor = '#f46b45';

    body = (
      <div className="hq-reader-stack">
        <PythosNavStrip activeMode="physics-lab" onNavigate={onNavigate} />

        <div>
          <h1 className="hq-reader-h1">{d.heading}</h1>
          <p className="in-world-reader-copy">{d.lead}</p>
        </div>

        <div className="facility-brief-notice" role="note">
          <strong>Interactive Exploration:</strong> {d.distinctionNote}
        </div>

        {d.categories.map((cat) => (
          <section key={cat.id} className="facility-brief-section" aria-label={cat.heading}>
            <div className="facility-brief-head">
              <h2>{cat.heading}</h2>
              <span className="telemetry-status">{cat.models.length} LIVE</span>
            </div>
            <div className="ws-card-grid" style={{ marginTop: '10px' }}>
              {cat.models.map((m) => (
                <article
                  key={m.title}
                  className="ws-card"
                  style={{ '--ws-accent': cat.accent } as React.CSSProperties}
                >
                  <span className="ws-status-pill">{m.badge}</span>
                  <h2 className="ws-card-title" style={{ fontSize: '1.22rem' }}>
                    {m.title}
                  </h2>
                  <p
                    className="ws-card-copy"
                    style={{ fontFamily: 'var(--font-mono)', color: 'var(--warm-cream)' }}
                  >
                    {m.formula}
                  </p>
                </article>
              ))}
            </div>
          </section>
        ))}

        <div className="hq-reader-cta-row">
          <a
            className="telemetry-cta is-primary"
            style={{ width: 'auto', paddingInline: '18px' }}
            href={PYTHOS_DATA.appUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open Sim Lab in Pythos ↗
          </a>
          <button
            type="button"
            className="telemetry-cta is-secondary"
            style={{ width: 'auto', paddingInline: '18px' }}
            onClick={() => onNavigate('/pythos/research')}
          >
            Read Research &amp; Mission →
          </button>
        </div>
      </div>
    );
  } else {
    const d = PYTHOS_DATA.research;
    eyebrow = 'RESEARCH DESK // MISSION & EDUCATION';
    dialogLabel = `${d.heading} — PYTHOS Observatory`;
    accentColor = '#f5c444';

    body = (
      <div className="hq-reader-stack">
        <PythosNavStrip activeMode="research" onNavigate={onNavigate} />

        <div>
          <h1 className="hq-reader-h1">{d.heading}</h1>
          <p className="in-world-reader-copy">{d.lead}</p>
        </div>

        <div className="ws-card-grid">
          {d.missionPillars.map((pillar) => (
            <article
              key={pillar.title}
              className="ws-card"
              style={{ '--ws-accent': pillar.accent ?? '#f5c444' } as React.CSSProperties}
            >
              {pillar.badge && <span className="ws-status-pill">{pillar.badge}</span>}
              <h2 className="ws-card-title">{pillar.title}</h2>
              <p className="ws-card-copy">{pillar.detail}</p>
            </article>
          ))}
        </div>

        <div className="facility-brief-notice" role="note">
          <strong>Institutional Classroom Pricing:</strong> {d.educationPricingSummary}
        </div>

        <button
          type="button"
          className="hq-essay-card is-featured"
          onClick={() => onNavigate(d.fieldNote.route)}
        >
          <span className="hq-essay-kicker">{d.fieldNote.kicker}</span>
          <strong className="hq-essay-title">{d.fieldNote.title}</strong>
          <span className="hq-essay-desc">{d.fieldNote.description}</span>
        </button>

        <div className="hq-reader-cta-row">
          <a
            className="telemetry-cta is-primary"
            style={{ width: 'auto', paddingInline: '18px' }}
            href={PYTHOS_DATA.educationUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Visit Pythos for Education ↗
          </a>
          <button
            type="button"
            className="telemetry-cta is-secondary"
            style={{ width: 'auto', paddingInline: '18px' }}
            onClick={() => onNavigate(d.fieldNote.route)}
          >
            Read Field Note 007 →
          </button>
          <a
            className="telemetry-cta is-secondary"
            style={{ width: 'auto', paddingInline: '18px' }}
            href={PYTHOS_DATA.appUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Launch Pythos App ↗
          </a>
        </div>
      </div>
    );
  }

  return (
    <InWorldReader
      isOpen
      eyebrow={eyebrow}
      title="PYTHOS Observatory"
      titleAs="p"
      dialogLabel={dialogLabel}
      accentColor={accentColor}
      onClose={onClose}
    >
      {body}
    </InWorldReader>
  );
}
