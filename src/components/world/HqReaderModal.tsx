/*
    HqReaderModal.tsx

    In-world Atomic Age reader for all four LANZAR Headquarters stations:
    - Story Archive (10 chapters of "The Future They Imagined")
    - Mission Log / Field Notes (Transmissions 001-007)
    - Transmission / Contact Desk (email, phone, Calendly, Dispatch, quiet IT link)
    - Compliance Terminal (Draft Privacy Policy & Draft Terms of Service)

    Built directly on top of InWorldReader (focus trap + Escape + accessible dialog).
*/

import { InWorldReader } from './InWorldReader';
import {
  HQ_STORY_CHAPTERS,
  type StoryChapter,
  type StoryBlock
} from '../../data/hqStoryChapters';
import {
  HQ_FIELD_NOTES,
  type FieldNoteEssay,
  type FieldNoteBlock
} from '../../data/hqFieldNotes';
import { HQ_POLICIES } from '../../data/hqPolicies';

// =====================================
// Types
// =====================================

export type HqReaderState =
  | { mode: 'story'; slug: string }
  | { mode: 'blog'; slug: string | null }
  | { mode: 'contact' }
  | { mode: 'privacy' }
  | { mode: 'terms' };

interface HqReaderModalProps {
  reader: HqReaderState | null;
  onClose: () => void;
  onNavigate: (path: string) => void;
}

// =====================================
// Content Block Renderers
// =====================================

function renderStoryBlock(block: StoryBlock, idx: number) {
  if (block.type === 'h2') {
    return (
      <h2 key={idx} className="hq-reader-subheading">
        {block.text}
      </h2>
    );
  }
  if (block.parts) {
    return (
      <p key={idx} className="hq-reader-p">
        {block.parts.map((part, pIdx) => {
          if (part.strong) return <strong key={pIdx}>{part.text}</strong>;
          if (part.em) return <em key={pIdx}>{part.text}</em>;
          return <span key={pIdx}>{part.text}</span>;
        })}
      </p>
    );
  }
  return (
    <p key={idx} className="hq-reader-p">
      {block.strong ? (
        <strong>{block.text}</strong>
      ) : block.em ? (
        <em>{block.text}</em>
      ) : (
        block.text
      )}
    </p>
  );
}

function renderFieldNoteBlock(block: FieldNoteBlock, idx: number) {
  if (block.type === 'h2') {
    return (
      <h2 key={idx} className="hq-reader-subheading">
        {block.text}
      </h2>
    );
  }
  if (block.type === 'closing') {
    return (
      <p key={idx} className="hq-reader-closing">
        {block.lines
          ? block.lines.map((line, i) => (
              <span key={i}>
                {line}
                {i < block.lines!.length - 1 && <br />}
              </span>
            ))
          : block.text}
      </p>
    );
  }
  if (block.parts) {
    return (
      <p key={idx} className="hq-reader-p">
        {block.parts.map((part, pIdx) => {
          if (part.href) {
            return (
              <a
                key={pIdx}
                href={part.href}
                target="_blank"
                rel="noopener noreferrer"
                className="hq-reader-inline-link"
              >
                {part.text}
              </a>
            );
          }
          if (part.strong) return <strong key={pIdx}>{part.text}</strong>;
          if (part.em) return <em key={pIdx}>{part.text}</em>;
          return <span key={pIdx}>{part.text}</span>;
        })}
      </p>
    );
  }
  return (
    <p key={idx} className="hq-reader-p">
      {block.strong ? (
        <strong>{block.text}</strong>
      ) : block.em ? (
        <em>{block.text}</em>
      ) : (
        block.text
      )}
    </p>
  );
}

// =====================================
// Component
// =====================================

export function HqReaderModal({ reader, onClose, onNavigate }: HqReaderModalProps) {
  if (!reader) return null;

  // =====================================
  // 1. Story Archive (10 Chapters)
  // =====================================
  if (reader.mode === 'story') {
    const activeIndex = Math.max(
      0,
      HQ_STORY_CHAPTERS.findIndex((c) => c.slug === reader.slug)
    );
    const chapter: StoryChapter = HQ_STORY_CHAPTERS[activeIndex];
    const prevChapter = activeIndex > 0 ? HQ_STORY_CHAPTERS[activeIndex - 1] : null;
    const nextChapter =
      activeIndex < HQ_STORY_CHAPTERS.length - 1
        ? HQ_STORY_CHAPTERS[activeIndex + 1]
        : null;

    return (
      <InWorldReader
        isOpen
        eyebrow={`STORY ARCHIVE // CHAPTER ${chapter.numberLabel} OF 10`}
        title="The Future They Imagined"
        accentColor="#f5c444"
        onClose={onClose}
      >
        <div className="hq-reader-stack">
          <nav className="hq-pill-strip" aria-label="Story Chapters">
            {HQ_STORY_CHAPTERS.map((ch) => (
              <button
                key={ch.slug}
                type="button"
                className={`hq-pill ${ch.slug === chapter.slug ? 'is-active' : ''}`}
                aria-current={ch.slug === chapter.slug ? 'page' : undefined}
                onClick={() => onNavigate(ch.route)}
              >
                {ch.numberLabel}
              </button>
            ))}
          </nav>

          <figure className="hq-story-figure">
            <img
              src={chapter.artworkUrl}
              alt={chapter.artworkAlt}
              className="hq-story-artwork"
            />
          </figure>

          <article className="hq-reader-article">
            <h1 className="hq-reader-h1">{chapter.title}</h1>
            {chapter.blocks.map(renderStoryBlock)}
          </article>

          {chapter.slug === 'more' && (
            <div className="hq-reader-cta-row">
              <button
                type="button"
                className="telemetry-cta is-primary"
                style={{ width: 'auto', paddingInline: '18px' }}
                onClick={() => onNavigate('/contact')}
              >
                Open Contact Desk →
              </button>
              <a
                className="telemetry-cta is-secondary"
                style={{ width: 'auto', paddingInline: '18px' }}
                href="mailto:jon@lanzar.me"
              >
                Email jon@lanzar.me ↗
              </a>
            </div>
          )}

          <div className="hq-reader-pager">
            <button
              type="button"
              className="nav-pill-btn"
              disabled={!prevChapter}
              onClick={() => prevChapter && onNavigate(prevChapter.route)}
            >
              ◀ {prevChapter ? `${prevChapter.numberLabel} · Prev` : 'Start'}
            </button>
            <button
              type="button"
              className="nav-pill-btn is-accent"
              disabled={!nextChapter}
              onClick={() => nextChapter && onNavigate(nextChapter.route)}
            >
              {nextChapter ? `Next · ${nextChapter.numberLabel}` : 'End'} ▶
            </button>
          </div>
        </div>
      </InWorldReader>
    );
  }

  // =====================================
  // 2. Mission Log / Field Notes (7 Essays)
  // =====================================
  if (reader.mode === 'blog') {
    const activeEssay: FieldNoteEssay | null = reader.slug
      ? HQ_FIELD_NOTES.find((n) => n.slug === reader.slug) ?? null
      : null;

    if (!activeEssay) {
      return (
        <InWorldReader
          isOpen
          eyebrow="MISSION LOG // FIELD NOTES INDEX"
          title="Field Notes (Transmissions 001–007)"
          accentColor="#38bdf8"
          onClose={onClose}
        >
          <div className="hq-reader-stack">
            <p className="in-world-reader-copy">
              Thoughts, stories, and engineering transmissions from a veteran-owned technology company in Massachusetts. Each essay lives at its own independently crawlable URL.
            </p>
            <div className="hq-essay-grid">
              {HQ_FIELD_NOTES.map((note) => (
                <button
                  key={note.slug}
                  type="button"
                  className="hq-essay-card"
                  onClick={() => onNavigate(note.route)}
                >
                  <span className="hq-essay-kicker">{note.transmissionLabel}</span>
                  <strong className="hq-essay-title">{note.title}</strong>
                  <span className="hq-essay-desc">{note.description}</span>
                </button>
              ))}
            </div>
          </div>
        </InWorldReader>
      );
    }

    const idx = HQ_FIELD_NOTES.findIndex((n) => n.slug === activeEssay.slug);
    const prev = idx > 0 ? HQ_FIELD_NOTES[idx - 1] : null;
    const next = idx < HQ_FIELD_NOTES.length - 1 ? HQ_FIELD_NOTES[idx + 1] : null;

    return (
      <InWorldReader
        isOpen
        eyebrow={`MISSION LOG // ${activeEssay.transmissionLabel}`}
        title="Field Notes"
        accentColor="#38bdf8"
        onClose={onClose}
      >
        <div className="hq-reader-stack">
          <div className="hq-essay-nav-top">
            <button
              type="button"
              className="nav-pill-btn"
              onClick={() => onNavigate('/blog')}
            >
              ← All 7 Field Notes
            </button>
            <span className="telemetry-status">{activeEssay.transmissionLabel}</span>
          </div>

          <article className="hq-reader-article">
            <h1 className="hq-reader-h1">{activeEssay.title}</h1>
            {activeEssay.blocks.map(renderFieldNoteBlock)}
          </article>

          <div className="hq-reader-pager">
            <button
              type="button"
              className="nav-pill-btn"
              disabled={!prev}
              onClick={() => prev && onNavigate(prev.route)}
            >
              ◀ {prev ? prev.transmissionLabel : 'First'}
            </button>
            <button
              type="button"
              className="nav-pill-btn is-accent"
              disabled={!next}
              onClick={() => next && onNavigate(next.route)}
            >
              {next ? next.transmissionLabel : 'Latest'} ▶
            </button>
          </div>
        </div>
      </InWorldReader>
    );
  }

  // =====================================
  // 3. Transmission / Contact Desk
  // =====================================
  if (reader.mode === 'contact') {
    return (
      <InWorldReader
        isOpen
        eyebrow="TRANSMISSION DESK // DIRECT CONTACT"
        title="Transmission Desk"
        accentColor="#f46b45"
        onClose={onClose}
      >
        <div className="hq-reader-stack">
          <h1 className="hq-reader-h1">Contact LANZAR</h1>
          <p className="in-world-reader-copy">
            There’s always a real person on the other side of the screen. Reach out directly for websites, custom software, collaborations, or questions about the LANZAR ecosystem.
          </p>

          <div className="hq-contact-grid">
            <a className="hq-contact-card" href="mailto:jon@lanzar.me">
              <span className="hq-essay-kicker">DIRECT EMAIL</span>
              <strong className="hq-essay-title">jon@lanzar.me</strong>
              <span className="hq-essay-desc">Best for project specs, inquiries, and privacy/data requests.</span>
            </a>

            <a className="hq-contact-card" href="tel:+15085718819">
              <span className="hq-essay-kicker">DIRECT PHONE</span>
              <strong className="hq-essay-title">(508) 571-8819</strong>
              <span className="hq-essay-desc">Call Jon directly — veteran-owned, based in Massachusetts.</span>
            </a>

            <a
              className="hq-contact-card"
              href="https://calendly.com/jonny-scott79/web-design-consultation"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="hq-essay-kicker">SCHEDULE BRIEFING</span>
              <strong className="hq-essay-title">Book Consultation ↗</strong>
              <span className="hq-essay-desc">Free discovery call for web design and custom builds.</span>
            </a>

            <a
              className="hq-contact-card"
              href="https://auth.lanzar.me"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="hq-essay-kicker">OPT-IN UPDATES</span>
              <strong className="hq-essay-title">The LANZAR Dispatch ↗</strong>
              <span className="hq-essay-desc">Manage your optional newsletter preference inside LANZAR ID.</span>
            </a>
          </div>

          <div className="hq-quiet-footer">
            <span>Looking for local Managed IT support plans?</span>{' '}
            <a
              href="https://it.lanzar.me"
              target="_blank"
              rel="noopener noreferrer"
              className="hq-reader-inline-link"
            >
              Visit it.lanzar.me ↗
            </a>
          </div>
        </div>
      </InWorldReader>
    );
  }

  // =====================================
  // 4. Compliance Terminal (Draft Privacy / Terms)
  // =====================================
  const policy = HQ_POLICIES[reader.mode];

  return (
    <InWorldReader
      isOpen
      eyebrow="COMPLIANCE TERMINAL // DRAFT REVIEW"
      title="Policies & Terms"
      accentColor="#14b8a6"
      onClose={onClose}
    >
      <div className="hq-reader-stack">
        <div className="hq-pill-strip" role="tablist" aria-label="Policy Documents">
          <button
            type="button"
            role="tab"
            aria-selected={reader.mode === 'privacy'}
            className={`hq-pill ${reader.mode === 'privacy' ? 'is-active' : ''}`}
            onClick={() => onNavigate('/privacy')}
          >
            Privacy Policy (Draft)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={reader.mode === 'terms'}
            className={`hq-pill ${reader.mode === 'terms' ? 'is-active' : ''}`}
            onClick={() => onNavigate('/terms')}
          >
            Terms of Service (Draft)
          </button>
        </div>

        <div className="facility-brief-notice" role="note">
          <strong>{policy.draftReviewBanner}</strong>
          <div style={{ marginTop: '4px', opacity: 0.9 }}>
            {policy.lastUpdatedLabel} — Not yet reviewed or finalized as a formal legal agreement.
          </div>
        </div>

        <article className="hq-reader-article">
          <h1 className="hq-reader-h1">{policy.title}</h1>
          {policy.sections.map((section) => (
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
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </article>

        <section className="facility-brief-section" aria-label="Items Flagged for Founder Review">
          <div className="facility-brief-head">
            <h3>Flagged for Founder &amp; Legal Review</h3>
            <span className="telemetry-status">ACTION REQUIRED</span>
          </div>
          <ul className="facility-brief-highlights" style={{ marginTop: '10px' }}>
            {policy.reviewItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </div>
    </InWorldReader>
  );
}
