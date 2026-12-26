/*
    routes.ts

    Bidirectional route resolver driven directly by LANZAR's Product Registry.

    Responsibilities

    - Map '/' plus every public routed product to (level, buildingId, seo)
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

// =====================================
// Types
// =====================================

export interface ResolvedRouteSeo {
  title: string;
  description: string;
  canonicalUrl: string;
  indexable: boolean;
  jsonLdType: ProductJsonLdType;
  productName?: string;
}

export interface WorldRouteMatch {
  pathname: string;
  level: ExplorationLevel;
  buildingId: string | null;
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
 * into a 3-level exploration state and SEO metadata object.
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
        product: null,
        retiredProduct: null,
        seo: WORLD_HOME_SEO
      };
    }
    return {
      pathname: '/',
      level: 'world',
      buildingId: null,
      product: null,
      retiredProduct: null,
      seo: WORLD_HOME_SEO
    };
  }

  const product = getProductByRoute(normalized);
  if (product) {
    if (product.status === 'retired') {
      return {
        pathname: normalized,
        level: 'world',
        buildingId: null,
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
      product.id === 'pythos' && product.interiorType === 'bespoke'
        ? 'interior'
        : 'exterior';

    return {
      pathname: normalized,
      level,
      buildingId: product.buildingId,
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

  // Exterior level: buildings without interiors yet own their route directly.
  // Buildings with bespoke interiors (pythos) or separate studio route (web-studio)
  // use /?focus=<id> so visiting /pythos or /web always lands inside directly.
  if (buildingId === 'pythos' || buildingId === 'web-studio') {
    return `/?focus=${encodeURIComponent(buildingId)}`;
  }

  const routed = getPublicProducts().find(
    (p) => p.buildingId === buildingId && p.routing.internalRoute
  );
  return routed?.routing.internalRoute ?? `/?focus=${encodeURIComponent(buildingId)}`;
}

export function getRegisteredInternalPaths(): string[] {
  const paths = new Set<string>(['/']);
  for (const product of getPublicProducts()) {
    if (product.routing.internalRoute) {
      paths.add(product.routing.internalRoute);
    }
  }
  return Array.from(paths);
}
