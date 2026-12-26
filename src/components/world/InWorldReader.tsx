/*
    InWorldReader.tsx

    Reusable Atomic Age holographic console drawer layered over the live 3D world.

    Responsibilities

    - Present long-form content (future HQ chapters, Field Notes, docs) in-world
    - Render graceful archival notices for retired products without hard 404s
    - Support Escape key dismissal and accessible dialog semantics
*/

import { useEffect } from 'react';

// =====================================
// Props
// =====================================

interface InWorldReaderProps {
  isOpen: boolean;
  eyebrow: string;
  title: string;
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
  accentColor = '#14b8a6',
  onClose,
  children
}: InWorldReaderProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="in-world-reader-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="in-world-reader"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        style={{ '--reader-accent': accentColor } as React.CSSProperties}
      >
        <header className="in-world-reader-header">
          <div>
            <span className="in-world-reader-eyebrow">{eyebrow}</span>
            <h2 className="in-world-reader-title">{title}</h2>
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
