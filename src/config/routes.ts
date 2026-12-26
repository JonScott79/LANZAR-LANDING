/*
    routes.ts

    Bidirectional route resolver driven by LANZAR's Product Registry plus
    all Phase 1D HQ deep-link routes (/hq, /about/, /about/:slug, /blog,
    /blog/:slug, /contact, /privacy, /terms).

    Responsibilities

    - Map every public route to (level, buildingId, initialStationId, hqReader, seo)
    - Handle retired product routes gracefully without hard 404s
    - Provide canonical URL and World <-> URL conversion helpers
*/

import {
  getProductByRoute,
  getPublicProducts,
  type ProductEntry,
  type ProductJsonLdType
} from './products';
import type { ExplorationLevel } from './buildings';
import { getStoryChapterBySlug } from '../data/hqStoryChapters';
import { getFieldNoteBySlug } from '../data/hqFieldNotes';
import { HQ_POLICIES } from '../data/hqPolicies';
import type { HqReaderState } from '../components/world/HqReaderModal';

// =====================================
// Types
// =====================================

export type RouteJsonLdType =
  | ProductJsonLdType
  | 'Article'
  | 'ContactPage'
  | 'CollectionPage';

export interface ResolvedRouteSeo {
  title: string;
  description: string;
  canonicalUrl: string;
  indexable: boolean;
  jsonLdType: RouteJsonLdType;
  productName?: string;
}

export interface WorldRouteMatch {
  pathname: string;
  level: ExplorationLevel;
  buildingId: string | null;
  initialStationId?: string | null;
  hqReader: HqReaderState | null;
  product: ProductEntry | null;
  retiredProduct: ProductEntry | null;
  seo: ResolvedRouteSeo;
}

// =====================================
// Default World Overview SEO
// =====================================

export const WORLD_HOME_SEO: ResolvedRouteSeo = {
  title: 'LANZAR | Launch Bigger.',
  description:
    'LANZAR builds bespoke websites, engineered software, AI tools, and digital systems inside an interactive Atomic Age world.',
  canonicalUrl: 'https://lanzar.me/',
  indexable: true,
  jsonLdType: 'Organization'
};

// =====================================
// Helpers
// =====================================

export function normalizePathname(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  return pathname.replace(/\/+$/, '') || '/';
}

/**
 * Resolves the current browser pathname (+ optional ?focus=<id> query)
 * into a 3-level exploration state, optional HQ reader state, and SEO metadata.
 */
export function resolveWorldRoute(pathname: string, search: string = ''): WorldRouteMatch {
  const normalized = normalizePathname(pathname);
  const params = new URLSearchParams(search);
  const focusId = params.get('focus');

  if (normalized === '/') {
    if (focusId) {
      return {
        pathname: normalized,
        level: 'exterior',
        buildingId: focusId,
        hqReader: null,
        product: null,
        retiredProduct: null,
        seo: WORLD_HOME_SEO
      };
    }
    return {
      pathname: '/',
      level: 'world',
      buildingId: null,
      hqReader: null,
      product: null,
      retiredProduct: null,
      seo: WORLD_HOME_SEO
    };
  }

  // =====================================
  // Phase 1D — LANZAR Headquarters Routes
  // =====================================

  if (normalized === '/hq') {
    const product = getProductByRoute('/hq');
    return {
      pathname: '/hq',
      level: 'interior',
      buildingId: 'hq',
      initialStationId: 'story-archive',
      hqReader: null,
      product,
      retiredProduct: null,
      seo: {
        title: product?.seo.title ?? 'LANZAR Headquarters | Googie Space Tower',
        description:
          product?.seo.description ??
          'Enter LANZAR Headquarters to explore our 10-chapter story, 7 Field Notes essays, contact desk, and draft policies.',
        canonicalUrl: 'https://lanzar.me/hq',
        indexable: true,
        jsonLdType: 'Organization',
        productName: 'LANZAR Headquarters'
      }
    };
  }

  if (normalized === '/about' || normalized.startsWith('/about/')) {
    const slug = normalized === '/about' ? 'future' : normalized.slice('/about/'.length);
    const chapter = getStoryChapterBySlug(slug);
    const isRootAbout = normalized === '/about';
    const activeSlug = chapter?.slug ?? 'future';
    return {
      pathname: isRootAbout ? '/about/' : `/about/${activeSlug}`,
      level: 'interior',
      buildingId: 'hq',
      initialStationId: 'story-archive',
      hqReader: { mode: 'story', slug: activeSlug },
      product: null,
      retiredProduct: null,
      seo: {
        title: isRootAbout
          ? 'About LANZAR | The Future They Imagined'
          : `${chapter?.title ?? 'The Future They Imagined'} | About LANZAR`,
        description:
          chapter?.summary ??
          'Explore all 10 chapters of The Future They Imagined inside LANZAR Headquarters.',
        canonicalUrl: isRootAbout
          ? 'https://lanzar.me/about/'
          : chapter?.canonicalUrl ?? 'https://lanzar.me/about/',
        indexable: true,
        jsonLdType: 'CollectionPage',
        productName: chapter?.title ?? 'About LANZAR'
      }
    };
  }

  if (normalized === '/blog' || normalized === '/blog.html') {
    return {
      pathname: '/blog',
      level: 'interior',
      buildingId: 'hq',
      initialStationId: 'mission-log',
      hqReader: { mode: 'blog', slug: null },
      product: null,
      retiredProduct: null,
      seo: {
        title: 'LANZAR Field Notes | Mission Log (Transmissions 001–007)',
        description:
          'All seven LANZAR Field Notes essays on building software, AI guardrails, identity infrastructure, and optimistic engineering.',
        canonicalUrl: 'https://lanzar.me/blog',
        indexable: true,
        jsonLdType: 'CollectionPage',
        productName: 'LANZAR Field Notes'
      }
    };
  }

  if (normalized.startsWith('/blog/')) {
    const rawSlug = normalized.slice('/blog/'.length);
    const note = getFieldNoteBySlug(rawSlug);
    if (note) {
      return {
        pathname: note.route,
        level: 'interior',
        buildingId: 'hq',
        initialStationId: 'mission-log',
        hqReader: { mode: 'blog', slug: note.slug },
        product: null,
        retiredProduct: null,
        seo: {
          title: note.seoTitle,
          description: note.description,
          canonicalUrl: note.canonicalUrl,
          indexable: true,
          jsonLdType: 'Article',
          productName: note.title
        }
      };
    }
    return {
      pathname: '/blog',
      level: 'interior',
      buildingId: 'hq',
      initialStationId: 'mission-log',
      hqReader: { mode: 'blog', slug: null },
      product: null,
      retiredProduct: null,
      seo: {
        title: 'LANZAR Field Notes | Mission Log',
        description: 'Explore all seven LANZAR Field Notes essays.',
        canonicalUrl: 'https://lanzar.me/blog',
        indexable: true,
        jsonLdType: 'CollectionPage'
      }
    };
  }

  if (normalized === '/contact') {
    return {
      pathname: '/contact',
      level: 'interior',
      buildingId: 'hq',
      initialStationId: 'transmission-desk',
      hqReader: { mode: 'contact' },
      product: null,
      retiredProduct: null,
      seo: {
        title: 'Contact LANZAR | Transmission Desk',
        description:
          'Contact Jon Scott directly at jon@lanzar.me or (508) 571-8819, or book a consultation briefing.',
        canonicalUrl: 'https://lanzar.me/contact',
        indexable: true,
        jsonLdType: 'ContactPage',
        productName: 'Contact LANZAR'
      }
    };
  }

  if (normalized === '/privacy') {
    const p = HQ_POLICIES.privacy;
    return {
      pathname: '/privacy',
      level: 'interior',
      buildingId: 'hq',
      initialStationId: 'compliance-terminal',
      hqReader: { mode: 'privacy' },
      product: null,
      retiredProduct: null,
      seo: {
        title: p.seoTitle,
        description: p.description,
        canonicalUrl: p.canonicalUrl,
        indexable: true,
        jsonLdType: 'WebPage',
        productName: p.title
      }
    };
  }

  if (normalized === '/terms') {
    const t = HQ_POLICIES.terms;
    return {
      pathname: '/terms',
      level: 'interior',
      buildingId: 'hq',
      initialStationId: 'compliance-terminal',
      hqReader: { mode: 'terms' },
      product: null,
      retiredProduct: null,
      seo: {
        title: t.seoTitle,
        description: t.description,
        canonicalUrl: t.canonicalUrl,
        indexable: true,
        jsonLdType: 'WebPage',
        productName: t.title
      }
    };
  }

  // =====================================
  // Registry-Driven Product Routes
  // =====================================

  const product = getProductByRoute(normalized);
  if (product) {
    if (product.status === 'retired') {
      return {
        pathname: normalized,
        level: 'world',
        buildingId: null,
        hqReader: null,
        product: null,
        retiredProduct: product,
        seo: {
          title: `${product.name} (Retired) — LANZAR`,
          description: product.routing.retiredNotice ?? `${product.name} has been retired.`,
          canonicalUrl: `https://lanzar.me${normalized}`,
          indexable: false,
          jsonLdType: 'WebPage',
          productName: product.name
        }
      };
    }

    const level: ExplorationLevel =
      (product.id === 'pythos' || product.buildingId === 'hq') &&
      product.interiorType === 'bespoke'
        ? 'interior'
        : 'exterior';

    return {
      pathname: normalized,
      level,
      buildingId: product.buildingId,
      hqReader: null,
      product,
      retiredProduct: null,
      seo: {
        title: product.seo.title,
        description: product.seo.description,
        canonicalUrl: product.routing.canonicalUrl ?? `https://lanzar.me${normalized}`,
        indexable: product.seo.indexable,
        jsonLdType: product.seo.jsonLdType,
        productName: product.name
      }
    };
  }

  return {
    pathname: normalized,
    level: 'world',
    buildingId: null,
    hqReader: null,
    product: null,
    retiredProduct: null,
    seo: WORLD_HOME_SEO
  };
}

/**
 * Computes the canonical browser URL for an in-world transition so URL and 3D
 * state remain cleanly synchronized without infinite loops.
 */
export function getPathForWorldState(
  level: ExplorationLevel,
  buildingId: string | null
): string {
  if (level === 'world' || !buildingId) {
    return '/';
  }

  if (level === 'interior') {
    const match = getPublicProducts().find(
      (p) => p.buildingId === buildingId && p.routing.internalRoute
    );
    return match?.routing.internalRoute ?? '/';
  }

  // Buildings with bespoke interiors (pythos, hq) or separate route (web-studio)
  // use /?focus=<id> on exterior approach so /pythos, /hq, and /web always land inside directly.
  if (buildingId === 'pythos' || buildingId === 'hq' || buildingId === 'web-studio') {
    return `/?focus=${encodeURIComponent(buildingId)}`;
  }

  const routed = getPublicProducts().find(
    (p) => p.buildingId === buildingId && p.routing.internalRoute
  );
  return routed?.routing.internalRoute ?? `/?focus=${encodeURIComponent(buildingId)}`;
}
