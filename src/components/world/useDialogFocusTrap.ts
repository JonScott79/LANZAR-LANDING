/*
    useDialogFocusTrap.ts

    Accessible modal focus management hook for LANZAR in-world dialogs.

    Responsibilities

    - Move focus into the dialog when opened and restore originating focus on close
    - Keep onClose inside a ref so re-renders/tab switches never reset previouslyFocused
    - Trap Tab / Shift+Tab cycling strictly inside the active dialog
    - Handle Escape key dismissal cleanly without leaking to background world
*/

import { useEffect, useRef } from 'react';

// =====================================
// Constants
// =====================================

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const FALLBACK_RESTORE_SELECTORS = [
  '.interior-station-dock .dock-chip.is-active',
  '.interior-info-panel .telemetry-cta.is-primary',
  '.world-nav-actions button'
];

// =====================================
// Hook
// =====================================

export function useDialogFocusTrap(
  isOpen: boolean,
  onClose: () => void
): React.RefObject<HTMLDivElement> {
  const containerRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const container = containerRef.current;

    const getFocusable = () =>
      container
        ? Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
            (el) => el.offsetParent !== null
          )
        : [];

    // Move focus immediately to the first interactive element inside the dialog
    const focusTimer = window.requestAnimationFrame(() => {
      const items = getFocusable();
      if (items.length > 0) {
        items[0].focus();
      } else {
        container?.focus();
      }
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        onCloseRef.current();
        return;
      }

      if (e.key !== 'Tab') return;
      const items = getFocusable();
      if (items.length === 0) {
        e.preventDefault();
        return;
      }

      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (e.shiftKey) {
        if (!active || active === first || !container?.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else if (!active || active === last || !container?.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      window.cancelAnimationFrame(focusTimer);
      window.removeEventListener('keydown', onKeyDown, true);
      window.requestAnimationFrame(() => {
        if (
          previouslyFocused &&
          previouslyFocused.isConnected &&
          previouslyFocused !== document.body &&
          !container?.contains(previouslyFocused)
        ) {
          previouslyFocused.focus();
          return;
        }
        for (const selector of FALLBACK_RESTORE_SELECTORS) {
          const fallback = document.querySelector<HTMLElement>(selector);
          if (fallback) {
            fallback.focus();
            break;
          }
        }
      });
    };
  }, [isOpen]);

  return containerRef;
}
