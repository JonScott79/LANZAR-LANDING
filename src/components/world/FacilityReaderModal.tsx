/*
    FacilityReaderModal.tsx

    Reusable in-world Atomic Age reader for the Phase 1G facilities & Coffee Police Precinct:
    - Threadline Communications Facility (/threadline/engine, /threadline/cases, /threadline/launch)
    - Operations Center (/clients/portal, /support, /clients/it-plans)
    - LANZAR Labs (/labs/ai, /labs/thermopredict)
    - Coffee Police Precinct (/coffee/patrol-map, /coffee/coffeenomics, /coffee/rankings)

    Uses a single InWorldReader mount across tab switches so focus restoration
    returns cleanly to the originating console control on close, with strict
    single-<h1> and clean h1 -> h2 heading hierarchy per active destination.
*/

import { InWorldReader } from './InWorldReader';
import { PHASE1G_DATA } from '../../data/phase1gFacilitiesData';

// =====================================
// Types
// =====================================

export type FacilityReaderState =
  | { facility: 'threadline'; mode: 'engine' | 'cases' | 'launch' }
  | { facility: 'clients'; mode: 'portal' | 'support' | 'it-plans' }
  | { facility: 'labs'; mode: 'ai' | 'thermopredict' }
  | { facility: 'coffee'; mode: 'patrol-map' | 'coffeenomics' | 'rankings' };

interface FacilityReaderModalProps {
  reader: FacilityReaderState | null;
  onClose: () => void;
  onNavigate: (path: string) => void;
}

interface TabItem {
  mode: string;
  label: string;
  route: string;
}

const TABS_BY_FACILITY: Record<FacilityReaderState['facility'], TabItem[]> = {
  threadline: [
    { mode: 'engine', label: 'Engine & Parsers', route: '/threadline/engine' },
    { mode: 'cases', label: '.tl Case Files', route: '/threadline/cases' },
    { mode: 'launch', label: 'Launch', route: '/threadline/launch' }
  ],
  clients: [
    { mode: 'portal', label: 'Client Portal', route: '/clients/portal' },
    { mode: 'support', label: 'Support Tickets', route: '/support' },
    { mode: 'it-plans', label: 'Local IT (HomeNet)', route: '/clients/it-plans' }
  ],
  labs: [
    { mode: 'ai', label: 'LANZAR AI', route: '/labs/ai' },
    { mode: 'thermopredict', label: 'ThermoPredict', route: '/labs/thermopredict' }
  ],
  coffee: [
    { mode: 'patrol-map', label: 'Patrol Map', route: '/coffee/patrol-map' },
    { mode: 'coffeenomics', label: 'Coffeenomics', route: '/coffee/coffeenomics' },
    { mode: 'rankings', label: 'Patrol Rankings', route: '/coffee/rankings' }
  ]
};

const FACILITY_TITLE: Record<FacilityReaderState['facility'], string> = {
  threadline: 'Threadline Communications Facility',
  clients: 'Operations Center',
  labs: 'LANZAR Labs',
  coffee: 'Coffee Police Precinct'
};

function FacilityNavStrip({
  facility,
  activeMode,
  onNavigate
}: {
  facility: FacilityReaderState['facility'];
  activeMode: string;
  onNavigate: (path: string) => void;
}) {
  return (
    <nav className="hq-section-nav" aria-label={`${FACILITY_TITLE[facility]} Sections`}>
      {TABS_BY_FACILITY[facility].map((tab) => (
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

export function FacilityReaderModal({
  reader,
  onClose,
  onNavigate
}: FacilityReaderModalProps) {
  if (!reader) return null;

  const getMeta = (): { eyebrow: string; accentColor: string; dialogLabel: string } => {
    if (reader.facility === 'threadline') {
      if (reader.mode === 'engine') {
        return {
          eyebrow: 'THREADLINE // TIMELINE ENGINE & PARSERS',
          accentColor: '#38bdf8',
          dialogLabel: `${PHASE1G_DATA.threadline.engine.heading} — Threadline`
        };
      }
      if (reader.mode === 'cases') {
        return {
          eyebrow: 'THREADLINE // PORTABLE .TL CASE FILES',
          accentColor: '#14b8a6',
          dialogLabel: `${PHASE1G_DATA.threadline.cases.heading} — Threadline`
        };
      }
      return {
        eyebrow: 'THREADLINE // BETA LAUNCH BRIEFING',
        accentColor: '#f5c444',
        dialogLabel: `${PHASE1G_DATA.threadline.launch.heading} — Threadline`
      };
    }

    if (reader.facility === 'clients') {
      if (reader.mode === 'portal') {
        return {
          eyebrow: 'OPERATIONS CENTER // CLIENT PORTAL',
          accentColor: '#38bdf8',
          dialogLabel: `${PHASE1G_DATA.clients.portal.heading} — Operations Center`
        };
      }
      if (reader.mode === 'support') {
        return {
          eyebrow: 'OPERATIONS CENTER // GUIDED TICKET INTAKE',
          accentColor: '#14b8a6',
          dialogLabel: `${PHASE1G_DATA.clients.support.heading} — Operations Center`
        };
      }
      return {
        eyebrow: 'OPERATIONS CENTER // LOCAL IT (HOMENET HUDSON)',
        accentColor: '#f5c444',
        dialogLabel: `${PHASE1G_DATA.clients.itPlans.heading} — Operations Center`
      };
    }

    if (reader.facility === 'labs') {
      if (reader.mode === 'ai') {
        return {
          eyebrow: 'LANZAR LABS // DUAL-PERSONA AI WORKBENCH',
          accentColor: '#f5c444',
          dialogLabel: `${PHASE1G_DATA.labs.ai.heading} — LANZAR Labs`
        };
      }
      return {
        eyebrow: 'LANZAR LABS // WPI RESEARCH COLLABORATION',
        accentColor: '#38bdf8',
        dialogLabel: `${PHASE1G_DATA.labs.thermopredict.heading} — LANZAR Labs`
      };
    }

    if (reader.mode === 'patrol-map') {
      return {
        eyebrow: 'COFFEE POLICE PRECINCT // PATROL MAP',
        accentColor: '#f59e0b',
        dialogLabel: `${PHASE1G_DATA.coffee.patrolMap.heading} — Stir My Coffee™`
      };
    }
    if (reader.mode === 'coffeenomics') {
      return {
        eyebrow: 'COFFEE POLICE PRECINCT // COFFEENOMICS',
        accentColor: '#38bdf8',
        dialogLabel: `${PHASE1G_DATA.coffee.coffeenomics.heading} — Stir My Coffee™`
      };
    }
    return {
      eyebrow: 'COFFEE POLICE PRECINCT // PATROL RANKINGS',
      accentColor: '#f46b45',
      dialogLabel: `${PHASE1G_DATA.coffee.rankings.heading} — Stir My Coffee™`
    };
  };

  const renderContent = () => {
    // ---- THREADLINE ----
    if (reader.facility === 'threadline') {
      const tl = PHASE1G_DATA.threadline;

      if (reader.mode === 'engine') {
        const d = tl.engine;
        return (
          <div className="hq-reader-stack">
            <FacilityNavStrip facility="threadline" activeMode="engine" onNavigate={onNavigate} />
            <h1 className="hq-reader-h1">{d.heading}</h1>
            <p className="in-world-reader-copy">{d.lead}</p>

            <div className="ws-card-grid">
              {d.architecture.map((item) => (
                <article
                  key={item.title}
                  className="ws-card"
                  style={{ '--ws-accent': '#38bdf8' } as React.CSSProperties}
                >
                  <h2 className="ws-card-title">{item.title}</h2>
                  <p className="ws-card-copy">{item.detail}</p>
                </article>
              ))}
            </div>

            <section className="facility-brief-section" aria-label="Supported v0.3.0 Parsers">
              <div className="facility-brief-head">
                <h2>Supported Ingestion Formats (v0.3.0)</h2>
                <span className="telemetry-status">{d.parsers.length} FORMATS + PASTE</span>
              </div>
              <div className="ws-card-grid">
                {d.parsers.map((p) => (
                  <article
                    key={p.format}
                    className="ws-card"
                    style={{ '--ws-accent': '#14b8a6' } as React.CSSProperties}
                  >
                    <h2 className="ws-card-title">{p.format}</h2>
                    <p className="ws-card-copy">{p.detail}</p>
                  </article>
                ))}
              </div>
            </section>

            <div className="hq-reader-cta-row">
              <a
                className="telemetry-cta is-primary"
                style={{ width: 'auto', paddingInline: '18px' }}
                href={tl.primaryAppUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Launch Threadline ↗
              </a>
              <button
                type="button"
                className="telemetry-cta is-secondary"
                style={{ width: 'auto', paddingInline: '18px' }}
                onClick={() => onNavigate('/threadline/cases')}
              >
                Explore .tl Case Files →
              </button>
            </div>
          </div>
        );
      }

      if (reader.mode === 'cases') {
        const d = tl.cases;
        return (
          <div className="hq-reader-stack">
            <FacilityNavStrip facility="threadline" activeMode="cases" onNavigate={onNavigate} />
            <h1 className="hq-reader-h1">{d.heading}</h1>
            <p className="in-world-reader-copy">{d.lead}</p>

            <div className="ws-card-grid">
              {d.capabilities.map((cap) => (
                <article
                  key={cap.title}
                  className="ws-card"
                  style={{ '--ws-accent': '#14b8a6' } as React.CSSProperties}
                >
                  <span className="ws-status-pill">VERIFIED v0.3.0</span>
                  <h2 className="ws-card-title">{cap.title}</h2>
                  <p className="ws-card-copy">{cap.detail}</p>
                </article>
              ))}
            </div>

            <div className="hq-reader-cta-row">
              <a
                className="telemetry-cta is-primary"
                style={{ width: 'auto', paddingInline: '18px' }}
                href={tl.primaryAppUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Launch Threadline ↗
              </a>
              <button
                type="button"
                className="telemetry-cta is-secondary"
                style={{ width: 'auto', paddingInline: '18px' }}
                onClick={() => onNavigate('/threadline/launch')}
              >
                Open Launch Briefing →
              </button>
            </div>
          </div>
        );
      }

      const d = tl.launch;
      return (
        <div className="hq-reader-stack">
          <FacilityNavStrip facility="threadline" activeMode="launch" onNavigate={onNavigate} />
          <h1 className="hq-reader-h1">{d.heading}</h1>
          <p className="in-world-reader-copy">{d.lead}</p>

          <div className="ws-note-box" role="note">
            <strong>LIFECYCLE STATUS · {tl.status}</strong>
            <p>{d.note}</p>
          </div>

          <div className="ws-card-grid">
            {d.principles.map((pr) => (
              <article
                key={pr.title}
                className="ws-card"
                style={{ '--ws-accent': '#f5c444' } as React.CSSProperties}
              >
                <h2 className="ws-card-title">{pr.title}</h2>
                <p className="ws-card-copy">{pr.detail}</p>
              </article>
            ))}
          </div>

          <div className="hq-reader-cta-row">
            <a
              className="telemetry-cta is-primary"
              style={{ width: 'auto', paddingInline: '18px' }}
              href={tl.primaryAppUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Launch Threadline ↗
            </a>
            <button
              type="button"
              className="telemetry-cta is-secondary"
              style={{ width: 'auto', paddingInline: '18px' }}
              onClick={() => onNavigate('/threadline/engine')}
            >
              Inspect Engine &amp; Parsers →
            </button>
          </div>
        </div>
      );
    }

    // ---- OPERATIONS CENTER (CLIENTS) ----
    if (reader.facility === 'clients') {
      const ops = PHASE1G_DATA.clients;

      if (reader.mode === 'portal') {
        const d = ops.portal;
        return (
          <div className="hq-reader-stack">
            <FacilityNavStrip facility="clients" activeMode="portal" onNavigate={onNavigate} />
            <h1 className="hq-reader-h1">{d.heading}</h1>
            <p className="in-world-reader-copy">{d.lead}</p>

            <div className="ws-card-grid">
              {d.modules.map((m) => (
                <article
                  key={m.title}
                  className="ws-card"
                  style={{ '--ws-accent': '#38bdf8' } as React.CSSProperties}
                >
                  <h2 className="ws-card-title">{m.title}</h2>
                  <p className="ws-card-copy">{m.detail}</p>
                </article>
              ))}
            </div>

            <div className="ws-note-box" role="note">
              <strong>IDENTITY SECURITY</strong>
              <p>{d.securityNote}</p>
            </div>

            <div className="hq-reader-cta-row">
              <a
                className="telemetry-cta is-primary"
                style={{ width: 'auto', paddingInline: '18px' }}
                href={ops.portalUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open Client Portal ↗
              </a>
              <button
                type="button"
                className="telemetry-cta is-secondary"
                style={{ width: 'auto', paddingInline: '18px' }}
                onClick={() => onNavigate('/support')}
              >
                Guided Support Tickets →
              </button>
            </div>
          </div>
        );
      }

      if (reader.mode === 'support') {
        const d = ops.support;
        return (
          <div className="hq-reader-stack">
            <FacilityNavStrip facility="clients" activeMode="support" onNavigate={onNavigate} />
            <h1 className="hq-reader-h1">{d.heading}</h1>
            <p className="in-world-reader-copy">{d.lead}</p>

            <section className="facility-brief-section" aria-label="Supported Service Scopes">
              <div className="facility-brief-head">
                <h2>Supported Service Scopes</h2>
                <span className="telemetry-status">3 SCOPES</span>
              </div>
              <div className="ops-three-grid">
                {d.scopes.map((s) => (
                  <article
                    key={s.title}
                    className="ws-card"
                    style={{ '--ws-accent': '#14b8a6' } as React.CSSProperties}
                  >
                    <h2 className="ws-card-title">{s.title}</h2>
                    <p className="ws-card-copy">{s.detail}</p>
                  </article>
                ))}
              </div>
            </section>

            <section className="facility-brief-section" aria-label="5-Stage Intake Flow">
              <div className="facility-brief-head">
                <h2>5-Stage Diagnostic Workflow</h2>
                <span className="telemetry-status">5 STAGES</span>
              </div>
              <ol className="id-flow-list">
                {d.stages.map((st) => (
                  <li key={st.step}>
                    <strong>{st.title}:</strong> {st.detail}
                  </li>
                ))}
              </ol>
            </section>

            <div className="hq-reader-cta-row">
              <a
                className="telemetry-cta is-primary"
                style={{ width: 'auto', paddingInline: '18px' }}
                href={ops.ticketsUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open Support Tickets ↗
              </a>
              <button
                type="button"
                className="telemetry-cta is-secondary"
                style={{ width: 'auto', paddingInline: '18px' }}
                onClick={() => onNavigate('/clients/it-plans')}
              >
                View Local IT Plans →
              </button>
            </div>
          </div>
        );
      }

      const d = ops.itPlans;
      return (
        <div className="hq-reader-stack">
          <FacilityNavStrip facility="clients" activeMode="it-plans" onNavigate={onNavigate} />
          <h1 className="hq-reader-h1">{d.heading}</h1>
          <p className="in-world-reader-copy">{d.lead}</p>

          {d.homenetNote && (
            <div className="ws-note-box" role="note">
              <strong>STANDALONE LOCAL IT · HOMENET HUDSON</strong>
              <p>{d.homenetNote}</p>
            </div>
          )}

          <div className="ws-card-grid">
            {d.plans.map((plan) => (
              <article
                key={plan.name}
                className="ws-card ws-pricing-card"
                style={{ '--ws-accent': plan.accent } as React.CSSProperties}
              >
                <span className="ws-status-pill">STANDALONE · HOMENET HUDSON · IT.LANZAR.ME</span>
                <h2 className="ws-card-title">{plan.name}</h2>
                <div className="ws-price-hero">{plan.price}</div>
                <p className="ws-card-copy">{plan.summary}</p>
              </article>
            ))}
          </div>

          <div className="hq-reader-cta-row">
            <a
              className="telemetry-cta is-primary"
              style={{ width: 'auto', paddingInline: '18px' }}
              href={ops.itPricingUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              View Full IT Pricing ↗
            </a>
            <a
              className="telemetry-cta is-secondary"
              style={{ width: 'auto', paddingInline: '18px' }}
              href={ops.itCalendlyUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Book IT Consultation ↗
            </a>
          </div>
        </div>
      );
    }

    // ---- COFFEE POLICE PRECINCT (STIR MY COFFEE™) ----
    if (reader.facility === 'coffee') {
      const coffee = PHASE1G_DATA.coffee;

      if (reader.mode === 'patrol-map') {
        const d = coffee.patrolMap;
        return (
          <div className="hq-reader-stack">
            <FacilityNavStrip facility="coffee" activeMode="patrol-map" onNavigate={onNavigate} />
            <h1 className="hq-reader-h1">{d.heading}</h1>
            <p className="in-world-reader-copy">
              <strong>{coffee.tagline}</strong> — {d.lead}
            </p>

            <div className="ws-card-grid">
              {d.highlights.map((h) => (
                <article
                  key={h.title}
                  className="ws-card"
                  style={{ '--ws-accent': '#f59e0b' } as React.CSSProperties}
                >
                  <h2 className="ws-card-title">{h.title}</h2>
                  <p className="ws-card-copy">{h.detail}</p>
                </article>
              ))}
            </div>

            <div className="hq-reader-cta-row">
              <a
                className="telemetry-cta is-primary"
                style={{ width: 'auto', paddingInline: '18px' }}
                href={coffee.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open Live Patrol Map ↗
              </a>
              <button
                type="button"
                className="telemetry-cta is-secondary"
                style={{ width: 'auto', paddingInline: '18px' }}
                onClick={() => onNavigate('/coffee/coffeenomics')}
              >
                Inspect Coffeenomics →
              </button>
            </div>
          </div>
        );
      }

      if (reader.mode === 'coffeenomics') {
        const d = coffee.coffeenomics;
        return (
          <div className="hq-reader-stack">
            <FacilityNavStrip facility="coffee" activeMode="coffeenomics" onNavigate={onNavigate} />
            <h1 className="hq-reader-h1">{d.heading}</h1>
            <p className="in-world-reader-copy">{d.lead}</p>

            <div className="ws-card-grid">
              {d.pillars.map((p) => (
                <article
                  key={p.title}
                  className="ws-card"
                  style={{ '--ws-accent': '#38bdf8' } as React.CSSProperties}
                >
                  <h2 className="ws-card-title">{p.title}</h2>
                  <p className="ws-card-copy">{p.detail}</p>
                </article>
              ))}
            </div>

            <div className="hq-reader-cta-row">
              <a
                className="telemetry-cta is-primary"
                style={{ width: 'auto', paddingInline: '18px' }}
                href={coffee.coffeenomicsUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open Coffeenomics ↗
              </a>
              <a
                className="telemetry-cta is-secondary"
                style={{ width: 'auto', paddingInline: '18px' }}
                href={coffee.myRecordUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open My Record ↗
              </a>
            </div>
          </div>
        );
      }

      const d = coffee.rankings;
      return (
        <div className="hq-reader-stack">
          <FacilityNavStrip facility="coffee" activeMode="rankings" onNavigate={onNavigate} />
          <h1 className="hq-reader-h1">{d.heading}</h1>
          <p className="in-world-reader-copy">{d.lead}</p>

          <div className="ws-card-grid">
            {d.highlights.map((h) => (
              <article
                key={h.title}
                className="ws-card"
                style={{ '--ws-accent': '#f46b45' } as React.CSSProperties}
              >
                <h2 className="ws-card-title">{h.title}</h2>
                <p className="ws-card-copy">{h.detail}</p>
              </article>
            ))}
          </div>

          <div className="hq-reader-cta-row">
            <a
              className="telemetry-cta is-primary"
              style={{ width: 'auto', paddingInline: '18px' }}
              href={coffee.rankingsUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              View Patrol Rankings ↗
            </a>
            <a
              className="telemetry-cta is-secondary"
              style={{ width: 'auto', paddingInline: '18px' }}
              href={coffee.recognitionUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              QCC Feature Article ↗
            </a>
          </div>
        </div>
      );
    }

    // ---- LANZAR LABS ----
    const labs = PHASE1G_DATA.labs;

    if (reader.mode === 'ai') {
      const d = labs.ai;
      return (
        <div className="hq-reader-stack">
          <FacilityNavStrip facility="labs" activeMode="ai" onNavigate={onNavigate} />
          <h1 className="hq-reader-h1">{d.heading}</h1>
          <p className="in-world-reader-copy">
            <strong>{d.tagline}</strong> — {d.lead}
          </p>

          <div className="ws-note-box" role="note">
            <strong>CORE AXIOM</strong>
            <p>“{d.axiom}”</p>
          </div>

          <section className="facility-brief-section" aria-label="Dual-Persona Framework">
            <div className="facility-brief-head">
              <h2>Dual-Persona Cognitive Architecture</h2>
              <span className="telemetry-status">LIVE SWITCHING</span>
            </div>
            <div className="ws-card-grid">
              {d.personas.map((p) => (
                <article
                  key={p.name}
                  className="ws-card"
                  style={{ '--ws-accent': p.accent } as React.CSSProperties}
                >
                  <span className="ws-status-pill">{p.loop}</span>
                  {p.worldHome && <span className="ws-url-label">{p.worldHome}</span>}
                  <h2 className="ws-card-title">{p.name}</h2>
                  <p className="ws-card-copy">{p.style}</p>
                  {p.worldRoute && p.worldHome && (
                    <button
                      type="button"
                      className="telemetry-cta is-secondary"
                      style={{ width: 'auto', paddingInline: '14px', marginTop: 'auto' }}
                      onClick={() => onNavigate(p.worldRoute!)}
                    >
                      Visit {p.worldHome.split(' · ')[0]} →
                    </button>
                  )}
                </article>
              ))}
            </div>
          </section>

          <section className="facility-brief-section" aria-label="3-Tier Memory System">
            <div className="facility-brief-head">
              <h2>3-Tier Memory &amp; Adaptation</h2>
              <span className="telemetry-status">3 TIERS</span>
            </div>
            <div className="ops-three-grid">
              {d.memoryTiers.map((m) => (
                <article
                  key={m.title}
                  className="ws-card"
                  style={{ '--ws-accent': '#f5c444' } as React.CSSProperties}
                >
                  <h2 className="ws-card-title">{m.title}</h2>
                  <p className="ws-card-copy">{m.detail}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="facility-brief-section" aria-label="8 Canonical Engineering Instruments">
            <div className="facility-brief-head">
              <h2>8 Canonical Engineering Instruments</h2>
              <span className="telemetry-status">BETA</span>
            </div>
            <ul className="ws-included-grid">
              {d.instruments.map((inst) => (
                <li key={inst}>{inst}</li>
              ))}
            </ul>
          </section>

          <div className="hq-reader-cta-row">
            <a
              className="telemetry-cta is-primary"
              style={{ width: 'auto', paddingInline: '18px' }}
              href={d.appUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Launch LANZAR AI ↗
            </a>
            <button
              type="button"
              className="telemetry-cta is-secondary"
              style={{ width: 'auto', paddingInline: '18px' }}
              onClick={() => onNavigate('/labs/thermopredict')}
            >
              View ThermoPredict →
            </button>
          </div>
        </div>
      );
    }

    const d = labs.thermopredict;
    return (
      <div className="hq-reader-stack">
        <FacilityNavStrip facility="labs" activeMode="thermopredict" onNavigate={onNavigate} />
        <h1 className="hq-reader-h1">{d.heading}</h1>
        <p className="in-world-reader-copy">{d.lead}</p>

        <div className="ws-note-box" role="note">
          <strong>STATUS: {d.status} · WPI ACADEMIC COLLABORATION</strong>
          <p>{d.attributionNotice}</p>
        </div>

        <div className="hq-reader-cta-row">
          <a
            className="telemetry-cta is-primary"
            style={{ width: 'auto', paddingInline: '18px' }}
            href={d.appUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Visit ThermoPredict (WPI) ↗
          </a>
          <button
            type="button"
            className="telemetry-cta is-secondary"
            style={{ width: 'auto', paddingInline: '18px' }}
            onClick={() => onNavigate('/coffee')}
          >
            Visit Coffee Police Precinct →
          </button>
        </div>
      </div>
    );
  };

  const meta = getMeta();

  return (
    <InWorldReader
      isOpen
      eyebrow={meta.eyebrow}
      title={FACILITY_TITLE[reader.facility]}
      titleAs="p"
      dialogLabel={meta.dialogLabel}
      accentColor={meta.accentColor}
      onClose={onClose}
    >
      {renderContent()}
    </InWorldReader>
  );
}
