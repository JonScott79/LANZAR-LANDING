/*
    HqReaderModal.tsx

    In-world Atomic Age reader for all four LANZAR Headquarters stations:
    - Story Archive (10 chapters of "The Future They Imagined", incl. Meet Jon at Ch 09)
    - Field Notes (7 essays grouped into Engineering & Craft + Philosophy & Vision)
    - Contact Desk (4 inquiry paths, Dispatch info, discreet HomeNet Hudson link)
    - Privacy & Terms (plain-language Privacy Policy & Terms of Service)

    Uses a single InWorldReader mount across HQ reader views so focus restoration
    always returns to the originating control on close, with one semantic <h1>
    per view and clean h1 -> h2 hierarchy.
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
// Types & Navigation Constants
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

const CHAPTER_PILL_LABELS: Record<string, string> = {
  future: 'Future',
  build: 'Tomorrow',
  help: 'People',
  endless: 'Ecosystem',
  box: 'The Box',
  way: 'LANZAR Way',
  world: 'Our World',
  unfinished: 'Unfinished',
  human: 'Meet Jon',
  more: 'Know More'
};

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

function HqNavStrip({
  activeMode,
  onNavigate
}: {
  activeMode: HqReaderState['mode'];
  onNavigate: (path: string) => void;
}) {
  const isPolicies = activeMode === 'privacy' || activeMode === 'terms';
  return (
    <nav className="hq-section-nav" aria-label="LANZAR Headquarters Sections">
      <button
        type="button"
        className={`hq-section-tab ${activeMode === 'story' ? 'is-active' : ''}`}
        aria-current={activeMode === 'story' ? 'true' : undefined}
        onClick={() => onNavigate('/about/')}
      >
        Story Archive
      </button>
      <button
        type="button"
        className={`hq-section-tab ${activeMode === 'blog' ? 'is-active' : ''}`}
        aria-current={activeMode === 'blog' ? 'true' : undefined}
        onClick={() => onNavigate('/blog')}
      >
        Field Notes
      </button>
      <button
        type="button"
        className={`hq-section-tab ${activeMode === 'contact' ? 'is-active' : ''}`}
        aria-current={activeMode === 'contact' ? 'true' : undefined}
        onClick={() => onNavigate('/contact')}
      >
        Contact
      </button>
      <button
        type="button"
        className={`hq-section-tab ${isPolicies ? 'is-active' : ''}`}
        aria-current={isPolicies ? 'true' : undefined}
        onClick={() => onNavigate('/privacy')}
      >
        Privacy &amp; Terms
      </button>
    </nav>
  );
}

// =====================================
// Component
// =====================================

export function HqReaderModal({ reader, onClose, onNavigate }: HqReaderModalProps) {
  if (!reader) return null;

  const headerTitle = 'LANZAR Headquarters';
  let eyebrow = '';
  let dialogLabel = '';
  let accentColor = '#f5c444';
  let body: React.ReactNode = null;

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

    eyebrow = `STORY ARCHIVE // ${chapter.arcLabel} · ${chapter.numberLabel} OF 10`;
    dialogLabel = `${chapter.title} — Story Archive`;
    accentColor = '#f5c444';

    body = (
      <div className="hq-reader-stack">
        <HqNavStrip activeMode="story" onNavigate={onNavigate} />

        <nav className="hq-pill-strip hq-chapter-pill-strip" aria-label="Story Chapters">
          {HQ_STORY_CHAPTERS.map((ch) => (
            <button
              key={ch.slug}
              type="button"
              className={`hq-pill ${ch.slug === chapter.slug ? 'is-active' : ''}`}
              aria-current={ch.slug === chapter.slug ? 'page' : undefined}
              aria-label={`Chapter ${ch.numberLabel}: ${ch.title}`}
              onClick={() => onNavigate(ch.route)}
            >
              {ch.numberLabel} · {CHAPTER_PILL_LABELS[ch.slug] ?? ch.shortTitle}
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
          <span className="hq-arc-kicker">
            {chapter.arcLabel} · CHAPTER {chapter.numberLabel}
          </span>
          <h1 className="hq-reader-h1">{chapter.title}</h1>
          {chapter.blocks.map(renderStoryBlock)}
        </article>

        {(chapter.slug === 'human' || chapter.slug === 'more') && (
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
              href="https://calendly.com/jonny-scott79/web-design-consultation"
              target="_blank"
              rel="noopener noreferrer"
            >
              Book Consultation ↗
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
            ◀ {prevChapter ? `${prevChapter.numberLabel} · ${CHAPTER_PILL_LABELS[prevChapter.slug] ?? 'Prev'}` : 'Start'}
          </button>
          <button
            type="button"
            className="nav-pill-btn is-accent"
            disabled={!nextChapter}
            onClick={() => nextChapter && onNavigate(nextChapter.route)}
          >
            {nextChapter ? `${nextChapter.numberLabel} · ${CHAPTER_PILL_LABELS[nextChapter.slug] ?? 'Next'}` : 'End'} ▶
          </button>
        </div>
      </div>
    );
  } else if (reader.mode === 'blog') {
    const activeEssay: FieldNoteEssay | null = reader.slug
      ? HQ_FIELD_NOTES.find((n) => n.slug === reader.slug) ?? null
      : null;

    accentColor = '#38bdf8';

    if (!activeEssay) {
      const featuredEssay = HQ_FIELD_NOTES.find((n) => n.number === 7) ?? null;
      const engineeringRest = HQ_FIELD_NOTES.filter(
        (n) => n.category === 'Engineering & Craft' && n.number !== 7
      );
      const philosophyNotes = HQ_FIELD_NOTES.filter(
        (n) => n.category === 'Philosophy & Vision'
      );

      eyebrow = 'FIELD NOTES // ESSAYS & TRANSMISSIONS';
      dialogLabel = 'Field Notes — LANZAR Headquarters';
      body = (
        <div className="hq-reader-stack">
          <HqNavStrip activeMode="blog" onNavigate={onNavigate} />

          <div>
            <h1 className="hq-reader-h1">Field Notes</h1>
            <p className="in-world-reader-copy">
              Essays on building software, navigating unfamiliar code, open identity, and the
              optimism behind LANZAR.
            </p>
          </div>

          <section className="hq-field-group" aria-label="Engineering and Craft">
            <h2 className="hq-reader-subheading">Engineering &amp; Craft</h2>
            {featuredEssay && (
              <button
                type="button"
                className="hq-essay-card is-featured"
                onClick={() => onNavigate(featuredEssay.route)}
              >
                <span className="hq-essay-kicker">
                  FEATURED · {featuredEssay.transmissionLabel}
                </span>
                <strong className="hq-essay-title">{featuredEssay.title}</strong>
                <span className="hq-essay-desc">{featuredEssay.description}</span>
              </button>
            )}
            <div className="hq-essay-grid-2">
              {engineeringRest.map((note) => (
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
          </section>

          <section className="hq-field-group" aria-label="Philosophy and Vision">
            <h2 className="hq-reader-subheading">Philosophy &amp; Vision</h2>
            <div className="hq-essay-grid-2">
              {philosophyNotes.map((note) => (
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
          </section>
        </div>
      );
    } else {
      const idx = HQ_FIELD_NOTES.findIndex((n) => n.slug === activeEssay.slug);
      const prev = idx > 0 ? HQ_FIELD_NOTES[idx - 1] : null;
      const next = idx < HQ_FIELD_NOTES.length - 1 ? HQ_FIELD_NOTES[idx + 1] : null;

      eyebrow = `FIELD NOTES // ${activeEssay.category.toUpperCase()} · ${activeEssay.transmissionLabel}`;
      dialogLabel = `${activeEssay.title} — Field Notes`;
      body = (
        <div className="hq-reader-stack">
          <HqNavStrip activeMode="blog" onNavigate={onNavigate} />

          <div className="hq-essay-nav-top">
            <button
              type="button"
              className="nav-pill-btn"
              onClick={() => onNavigate('/blog')}
            >
              ← All Field Notes
            </button>
            <span className="telemetry-status">{activeEssay.category}</span>
          </div>

          <article className="hq-reader-article">
            <span className="hq-arc-kicker">{activeEssay.transmissionLabel}</span>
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
      );
    }
  } else if (reader.mode === 'contact') {
    eyebrow = 'TRANSMISSION DESK // DIRECT CONTACT';
    dialogLabel = 'Contact LANZAR — Transmission Desk';
    accentColor = '#f46b45';
    body = (
      <div className="hq-reader-stack">
        <HqNavStrip activeMode="contact" onNavigate={onNavigate} />

        <div>
          <h1 className="hq-reader-h1">Contact LANZAR</h1>
          <p className="in-world-reader-copy">
            There’s always a real person on the other side of the screen. Pick the best way to
            reach Jon for a new project, collaboration, product question, or data request.
          </p>
        </div>

        <div className="hq-contact-grid">
          <a className="hq-contact-card" href="mailto:jon@lanzar.me">
            <span className="hq-essay-kicker">PROJECT &amp; GENERAL EMAIL</span>
            <strong className="hq-essay-title">jon@lanzar.me</strong>
            <span className="hq-essay-desc">
              Share project specs, software ideas, collaborations, or privacy requests directly.
            </span>
          </a>

          <a className="hq-contact-card" href="tel:+15085718819">
            <span className="hq-essay-kicker">DIRECT PHONE</span>
            <strong className="hq-essay-title">(508) 571-8819</strong>
            <span className="hq-essay-desc">
              Talk with Jon directly — veteran-owned company based in Hudson, Massachusetts.
            </span>
          </a>

          <a
            className="hq-contact-card"
            href="https://calendly.com/jonny-scott79/web-design-consultation"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="hq-essay-kicker">DISCOVERY CALL</span>
            <strong className="hq-essay-title">Book Consultation ↗</strong>
            <span className="hq-essay-desc">
              Schedule a free, no-obligation call for custom websites and web applications.
            </span>
          </a>

          <a
            className="hq-contact-card"
            href="https://auth.lanzar.me"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="hq-essay-kicker">OPT-IN UPDATES</span>
            <strong className="hq-essay-title">The LANZAR Dispatch ↗</strong>
            <span className="hq-essay-desc">
              Engineering notes and launch updates — strictly opt-in and managed inside your
              LANZAR ID account preferences.
            </span>
          </a>
        </div>

        <div className="hq-quiet-footer">
          <div>
            <span>Looking for local IT support in Massachusetts?</span>{' '}
            <a
              href="https://it.lanzar.me"
              target="_blank"
              rel="noopener noreferrer"
              className="hq-reader-inline-link"
            >
              Visit HomeNet Hudson / it.lanzar.me ↗
            </a>
          </div>
          <div className="hq-quiet-footer-links">
            <button
              type="button"
              className="hq-footer-link-btn"
              onClick={() => onNavigate('/privacy')}
            >
              Privacy Policy
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              className="hq-footer-link-btn"
              onClick={() => onNavigate('/terms')}
            >
              Terms of Service
            </button>
          </div>
        </div>
      </div>
    );
  } else {
    const policy = HQ_POLICIES[reader.mode];
    eyebrow = 'COMPLIANCE TERMINAL // POLICIES';
    dialogLabel = `${policy.title} — LANZAR Headquarters`;
    accentColor = '#14b8a6';
    body = (
      <div className="hq-reader-stack">
        <HqNavStrip activeMode={reader.mode} onNavigate={onNavigate} />

        <div className="hq-pill-strip" role="tablist" aria-label="Policy Documents">
          <button
            type="button"
            role="tab"
            aria-selected={reader.mode === 'privacy'}
            className={`hq-pill ${reader.mode === 'privacy' ? 'is-active' : ''}`}
            onClick={() => onNavigate('/privacy')}
          >
            Privacy Policy
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={reader.mode === 'terms'}
            className={`hq-pill ${reader.mode === 'terms' ? 'is-active' : ''}`}
            onClick={() => onNavigate('/terms')}
          >
            Terms of Service
          </button>
        </div>

        <article className="hq-reader-article">
          <span className="hq-policy-meta">{policy.lastUpdatedLabel}</span>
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
      </div>
    );
  }

  return (
    <InWorldReader
      isOpen
      eyebrow={eyebrow}
      title={headerTitle}
      titleAs="p"
      dialogLabel={dialogLabel}
      accentColor={accentColor}
      onClose={onClose}
    >
      {body}
    </InWorldReader>
  );
}
