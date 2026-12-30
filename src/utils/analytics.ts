/*
    analytics.ts

    Centralized analytics implementation for LANZAR Mothership.

    Responsibilities

    - Defer Google Analytics loading asynchronously without blocking initial paint
    - Provide privacy-filtered event tracking via Analytics.track()
    - Track SPA route pageviews and key outbound LANZAR ecosystem conversions
    - Fail gracefully without interrupting application functionality
*/

// =====================================
// Configuration
// =====================================

const GA_MEASUREMENT_ID = 'G-CY8BM4YE8C';
const GA_SCRIPT_ID = 'lanzar-ga-gtag-script';
const IDLE_LOAD_DELAY_MS = 6000;

const SENSITIVE_KEY_PATTERN =
  /password|token|secret|api[-_]?key|email|phone|smiles|chemical/i;

const CONVERSION_HOSTS = new Set([
  'calendly.com',
  'it.lanzar.me',
  'pythos.lanzar.me',
  'auth.lanzar.me',
  'portal.lanzar.me',
  'tickets.lanzar.me',
  'threadline.lanzar.me',
  'ai.lanzar.me',
  'stirmycoffee.com',
  'predict.wpi.edu'
]);

export type AnalyticsCategory =
  | 'Navigation'
  | 'Interaction'
  | 'Search'
  | 'Prediction'
  | 'Research'
  | 'Downloads'
  | 'Errors'
  | 'Performance'
  | 'Conversion';

type GtagFn = (...args: unknown[]) => void;

interface AnalyticsWindow extends Window {
  dataLayer?: unknown[];
  gtag?: GtagFn;
}

// =====================================
// Module State
// =====================================

let initialized = false;
let scriptRequested = false;

// =====================================
// Private Methods
// =====================================

function getGtag(): GtagFn | null {
  if (typeof window === 'undefined') return null;
  const win = window as AnalyticsWindow;
  if (!win.dataLayer) {
    win.dataLayer = [];
  }
  if (typeof win.gtag !== 'function') {
    win.gtag = function gtagProxy() {
      // eslint-disable-next-line prefer-rest-params
      win.dataLayer!.push(arguments);
    };
  }
  return win.gtag;
}

function sanitizeMetadata(
  metadata?: Record<string, string | number | boolean | null | undefined>
): Record<string, string | number | boolean> {
  const clean: Record<string, string | number | boolean> = {};
  if (!metadata) return clean;

  for (const [key, value] of Object.entries(metadata)) {
    if (SENSITIVE_KEY_PATTERN.test(key)) continue;
    if (value === null || value === undefined) continue;
    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
      clean[key] = value;
    }
  }
  return clean;
}

function loadVendorScript(): void {
  if (scriptRequested || typeof document === 'undefined') return;
  if (document.getElementById(GA_SCRIPT_ID)) {
    scriptRequested = true;
    return;
  }

  try {
    scriptRequested = true;
    const script = document.createElement('script');
    script.id = GA_SCRIPT_ID;
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
    document.head.appendChild(script);
  } catch (err) {
    console.warn('[Analytics] Failed to load vendor script:', err);
  }
}

function handleDocumentClick(event: MouseEvent): void {
  try {
    const target = event.target as HTMLElement | null;
    const anchor = target?.closest?.('a[href]') as HTMLAnchorElement | null;
    if (!anchor) return;

    const rawHref = anchor.getAttribute('href');
    if (!rawHref || !/^https?:\/\//i.test(rawHref)) return;

    const parsed = new URL(rawHref);
    if (!CONVERSION_HOSTS.has(parsed.hostname)) return;

    Analytics.track('Conversion', 'OutboundClick', {
      host: parsed.hostname,
      path: parsed.pathname || '/'
    });
  } catch {
    // Never interrupt navigation on telemetry errors.
  }
}

// =====================================
// Public Methods
// =====================================

export const Analytics = {
  init(): void {
    if (initialized || typeof window === 'undefined') return;
    initialized = true;

    try {
      const gtag = getGtag();
      if (gtag) {
        gtag('js', new Date());
        gtag('config', GA_MEASUREMENT_ID, { send_page_view: false });
      }

      const interactionEvents: (keyof WindowEventMap)[] = [
        'pointerdown',
        'keydown',
        'scroll',
        'touchstart'
      ];
      const onFirstInteraction = () => {
        loadVendorScript();
        interactionEvents.forEach((ev) =>
          window.removeEventListener(ev, onFirstInteraction)
        );
      };
      interactionEvents.forEach((ev) =>
        window.addEventListener(ev, onFirstInteraction, { once: true, passive: true })
      );

      window.addEventListener(
        'load',
        () => {
          window.setTimeout(loadVendorScript, IDLE_LOAD_DELAY_MS);
        },
        { once: true }
      );

      document.addEventListener('click', handleDocumentClick, { passive: true });
    } catch (err) {
      console.warn('[Analytics] Initialization failed gracefully:', err);
    }
  },

  trackPageView(pagePath: string, pageTitle?: string): void {
    try {
      const gtag = getGtag();
      if (!gtag) return;
      gtag('event', 'page_view', {
        page_path: pagePath,
        page_title: pageTitle ?? (typeof document !== 'undefined' ? document.title : '')
      });
    } catch (err) {
      console.warn('[Analytics] Failed to track page view:', err);
    }
  },

  track(
    category: AnalyticsCategory,
    action: string,
    metadata?: Record<string, string | number | boolean | null | undefined>
  ): void {
    try {
      const gtag = getGtag();
      if (!gtag) return;
      gtag('event', action, {
        event_category: category,
        ...sanitizeMetadata(metadata)
      });
    } catch (err) {
      console.warn('[Analytics] Failed to track event:', err);
    }
  }
};
