/*
    registry.ts

    Typed runtime loader and authoritative query helpers for the Product Registry.

    Responsibilities

    - Load pure JSON registry data shared with scripts/prerender-routes.mjs
    - Enforce visibility, lifecycle status, and feature-flag gating everywhere
    - Provide clean lookups for buildings, navigation, directory, and routing
*/

import { FEATURE_FLAGS } from '../features';
import productsData from './products.data.json';
import type { ProductEntry } from './schema';

// =====================================
// Registry Dataset
// =====================================

export const PRODUCT_REGISTRY: ProductEntry[] = productsData as ProductEntry[];

// =====================================
// Gating Predicates
// =====================================

export function isProductFeatureEnabled(entry: ProductEntry): boolean {
  const flag = entry.launchControls.featureFlag;
  if (!flag) return true;
  return FEATURE_FLAGS[flag];
}

export function isProductPublic(entry: ProductEntry): boolean {
  if (entry.visibility !== 'public') return false;
  if (entry.status === 'planned' || entry.status === 'development') return false;
  return isProductFeatureEnabled(entry);
}

export function isProductInDirectory(entry: ProductEntry): boolean {
  return (
    isProductPublic(entry) &&
    entry.status !== 'retired' &&
    entry.launchControls.allowDirectory
  );
}

export function isProductIndexable(entry: ProductEntry): boolean {
  return (
    isProductPublic(entry) &&
    entry.status !== 'retired' &&
    entry.seo.indexable &&
    entry.launchControls.allowSitemap
  );
}

// =====================================
// Query Helpers
// =====================================

export function getPublicProducts(): ProductEntry[] {
  return PRODUCT_REGISTRY.filter(isProductPublic);
}

export function getDirectoryProducts(): ProductEntry[] {
  return PRODUCT_REGISTRY.filter(isProductInDirectory);
}

export function getIndexableRoutedProducts(): ProductEntry[] {
  return PRODUCT_REGISTRY.filter(
    (entry) => isProductIndexable(entry) && Boolean(entry.routing.internalRoute)
  );
}

export function getProductsByBuilding(buildingId: string): ProductEntry[] {
  return PRODUCT_REGISTRY.filter(
    (entry) =>
      entry.buildingId === buildingId &&
      isProductPublic(entry) &&
      entry.status !== 'retired'
  );
}

export function getProductById(id: string | null): ProductEntry | null {
  if (!id) return null;
  const entry = PRODUCT_REGISTRY.find((p) => p.id === id);
  if (!entry || !isProductPublic(entry)) return null;
  return entry;
}

export function getProductByRoute(pathname: string): ProductEntry | null {
  const normalized = normalizePath(pathname);
  return (
    PRODUCT_REGISTRY.find(
      (entry) =>
        entry.routing.internalRoute !== null &&
        normalizePath(entry.routing.internalRoute) === normalized &&
        (isProductPublic(entry) || entry.status === 'retired')
    ) ?? null
  );
}

export function getRetiredProducts(): ProductEntry[] {
  return PRODUCT_REGISTRY.filter((entry) => entry.status === 'retired');
}

function normalizePath(path: string): string {
  if (path === '/') return '/';
  return path.replace(/\/+$/, '') || '/';
}
