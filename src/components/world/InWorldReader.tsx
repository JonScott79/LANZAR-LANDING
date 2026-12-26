/*
    InWorldReader.tsx

    Reusable Atomic Age holographic console drawer layered over the live 3D world.

    Responsibilities

    - Present long-form content (HQ chapters, Field Notes, Web Studio stations, docs) in-world
    - Render graceful archival notices for retired products without hard 404s
    - Support Escape key dismissal, accessible dialog labeling, and flexible heading level
*/

import { useDialogFocusTrap } from './useDialogFocusTrap';

// =====================================
// Props
// =====================================

interface InWorldReaderProps {
  isOpen: boolean;
  eyebrow: string;
  title: string;
  /** Heading element used for the modal header title (use 'p' when content provides its own <h1>) */
  titleAs?: 'h1' | 'h2' | 'p';
  /** Accessible dialog label announced by screen readers */
  dialogLabel?: string;
  accentColor?: string;
  onClose: () => void;
  children: React.ReactNode;
}

// =====================================
// Component
// =====================================

export function InWorldReader({
  isOpen,
  eyebrow,
  title,
  titleAs = 'h2',
  dialogLabel,
  accentColor = '#14b8a6',
  onClose,
  children
}: InWorldReaderProps) {
  const dialogRef = useDialogFocusTrap(isOpen, onClose);

  if (!isOpen) return null;

  const TitleTag = titleAs;

  return (
    <div
      className="in-world-reader-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="in-world-reader"
        role="dialog"
        aria-modal="true"
        aria-label={dialogLabel ?? title}
        tabIndex={-1}
        style={{ '--reader-accent': accentColor } as React.CSSProperties}
      >
        <header className="in-world-reader-header">
          <div>
            <span className="in-world-reader-eyebrow">{eyebrow}</span>
            <TitleTag className="in-world-reader-title">{title}</TitleTag>
          </div>
          <button
            type="button"
            className="nav-pill-btn"
            onClick={onClose}
            aria-label="Close panel"
          >
            ✕ Close
          </button>
        </header>
        <div className="in-world-reader-body">{children}</div>
      </div>
    </div>
  );
}
