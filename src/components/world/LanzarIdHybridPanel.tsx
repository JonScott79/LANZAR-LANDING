/*
    LanzarIdHybridPanel.tsx

    Approved HYBRID (A1 + A2) LANZAR ID interactive command strip:
    - A1: 60-Second Interactive Launchpad (1. Org -> 2. App -> 3. Ready!) with zero raw code box
    - A2: Security Shield + interactive Monthly Active Users (MAU) cost gauge with direct signup CTAs

    Uses h2/h3 headings (never h1) to preserve single-h1-per-route SEO invariants.
*/

import { useState } from 'react';

const SIGNUP_BASE_URL = 'https://auth.lanzar.me/?view=account&mode=signup&plan=';

type SetupStep = 1 | 2 | 3;

interface MauTier {
  key: 'developer' | 'launch' | 'growth' | 'scale';
  mau: string;
  plan: string;
  cta: string;
  accent: string;
  fg: string;
}

const MAU_TIERS: MauTier[] = [
  {
    key: 'developer',
    mau: 'Up to 1,000 MAUs',
    plan: 'Developer — $0/mo',
    cta: 'Start Free →',
    accent: '#22c55e',
    fg: '#08101a'
  },
  {
    key: 'launch',
    mau: 'Up to 10,000 MAUs',
    plan: 'Launch — $29.99/mo',
    cta: 'Pick Launch →',
    accent: '#22d3ee',
    fg: '#08101a'
  },
  {
    key: 'growth',
    mau: 'Up to 50,000 MAUs',
    plan: 'Growth — $99.99/mo',
    cta: 'Pick Growth →',
    accent: '#f5c444',
    fg: '#08101a'
  },
  {
    key: 'scale',
    mau: 'Up to 250,000 MAUs',
    plan: 'Scale — $299.99/mo',
    cta: 'Pick Scale →',
    accent: '#f46b45',
    fg: '#ffffff'
  }
];

const SECURITY_CHECKS = [
  'PKCE S256 Enforced',
  'RS256 Key Rotation',
  'Replay Revocation',
  'Built-In TOTP MFA'
];

export function LanzarIdHybridPanel() {
  const [step, setStep] = useState<SetupStep>(1);
  const [mauIndex, setMauIndex] = useState(0);

  const selectedTier = MAU_TIERS[mauIndex] ?? MAU_TIERS[0];

  return (
    <section
      className="id-hybrid-section"
      aria-label="LANZAR ID 60-Second Launchpad and Security Cost Telemetry"
    >
      <div className="id-hybrid-grid">
        {/* A1: 60-Second Interactive Setup Card (zero raw code) */}
        <article className="id-hybrid-panel">
          <div className="id-hybrid-panel-body">
            <div className="id-hybrid-head">
              <h2 className="id-hybrid-eyebrow">60-SECOND LAUNCHPAD</h2>
              <span className="id-hybrid-pill is-live">LIVE READY</span>
            </div>

            <div className="id-step-tabs" role="tablist" aria-label="Onboarding preview steps">
              <button
                type="button"
                role="tab"
                aria-selected={step === 1}
                className={`id-step-tab ${step === 1 ? 'is-active' : ''}`}
                onClick={() => setStep(1)}
              >
                1. Org
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={step === 2}
                className={`id-step-tab ${step === 2 ? 'is-active' : ''}`}
                onClick={() => setStep(2)}
              >
                2. App
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={step === 3}
                className={`id-step-tab ${step === 3 ? 'is-active' : ''}`}
                onClick={() => setStep(3)}
              >
                3. Ready!
              </button>
            </div>

            <div className="id-step-card">
              {step === 1 && (
                <>
                  <h3 className="id-step-kicker is-cyan">STEP 1 OF 3 • CREATE TENANT</h3>
                  <div className="id-step-field">
                    <span className="id-step-label">Organization Name</span>
                    <div className="id-step-value">Acme Cloud SaaS</div>
                  </div>
                  <div className="id-step-field">
                    <span className="id-step-label">Starting Plan</span>
                    <div className="id-step-value is-green">
                      Developer ($0/mo • Instant Access)
                    </div>
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <h3 className="id-step-kicker is-gold">STEP 2 OF 3 • REGISTER APP</h3>
                  <div className="id-step-field">
                    <span className="id-step-label">Allowed Callback URL</span>
                    <div className="id-step-value is-mono">
                      https://app.acmesaas.com/callback
                    </div>
                  </div>
                  <div className="id-step-field">
                    <span className="id-step-label">Security Defaults Enabled</span>
                    <div className="id-step-value is-sky">
                      PKCE S256 + Exact Redirect Check + CORS
                    </div>
                  </div>
                </>
              )}

              {step === 3 && (
                <>
                  <h3 className="id-step-kicker is-green">STEP 3 OF 3 • LIVE IN PRODUCTION</h3>
                  <div className="id-step-field">
                    <span className="id-step-label">Issued Client ID</span>
                    <div className="id-step-value is-mono is-green">
                      lz_app_9f41c8a2e710 • ACTIVE
                    </div>
                  </div>
                  <p className="id-step-note">
                    Your users can now sign up, enroll TOTP MFA, and stay isolated inside your
                    tenant automatically.
                  </p>
                </>
              )}
            </div>
          </div>

          <div className="id-hybrid-footer">
            <span className="id-hybrid-muted">No credit card needed</span>
            <a
              className="id-hybrid-cta is-coral"
              href={`${SIGNUP_BASE_URL}developer`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Try This Live →
            </a>
          </div>
        </article>

        {/* A2: Security Shield + Interactive MAU Cost Estimator */}
        <article className="id-hybrid-panel">
          <div className="id-hybrid-panel-body">
            <div className="id-hybrid-head">
              <h2 className="id-hybrid-eyebrow">SECURITY &amp; COST TELEMETRY</h2>
              <span className="id-hybrid-pill is-live">LIVE PRODUCTION</span>
            </div>

            <div className="id-shield-grid" role="list" aria-label="Included security controls">
              {SECURITY_CHECKS.map((label) => (
                <div key={label} className="id-shield-item" role="listitem">
                  <span className="id-shield-check" aria-hidden="true">✓</span>
                  <span>{label}</span>
                </div>
              ))}
            </div>

            <div className="id-mau-box">
              <div className="id-mau-top">
                <label htmlFor="id-mau-range" className="id-mau-label">
                  YOUR MONTHLY USERS:
                </label>
                <span className="id-mau-readout">{selectedTier.mau}</span>
              </div>
              <input
                id="id-mau-range"
                type="range"
                min={0}
                max={3}
                step={1}
                value={mauIndex}
                onChange={(e) => setMauIndex(Number(e.target.value))}
                className="id-mau-slider"
                aria-valuetext={`${selectedTier.mau} — ${selectedTier.plan}`}
              />
              <div className="id-mau-bottom">
                <div>
                  <span className="id-step-label">Recommended Plan</span>
                  <div className="id-mau-plan">{selectedTier.plan}</div>
                </div>
                <a
                  className="id-hybrid-cta"
                  style={{ background: selectedTier.accent, color: selectedTier.fg }}
                  href={`${SIGNUP_BASE_URL}${selectedTier.key}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {selectedTier.cta}
                </a>
              </div>
            </div>
          </div>

          <div className="id-hybrid-footer">
            <span className="id-hybrid-muted">Flat predictable tiers • No surprise spikes</span>
            <span className="id-hybrid-domain">auth.lanzar.me</span>
          </div>
        </article>
      </div>
    </section>
  );
}
