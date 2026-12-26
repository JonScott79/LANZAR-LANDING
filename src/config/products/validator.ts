/*
    validator.ts

    Strict validation rules for LANZAR's centralized Product Registry.

    Responsibilities

    - Enforce unique product IDs and unique internal routes
    - Verify buildingId and optional characterId references
    - Block leaks of hidden, internal, planned, or development products
    - Require graceful retired-product handling and honest billing notices
*/

import type { ProductEntry } from './schema';

// =====================================
// Types
// =====================================

export interface ValidationIssue {
  productId: string;
  severity: 'error' | 'warning';
  rule: string;
  message: string;
}

const FORBIDDEN_PUBLIC_URL_PATTERNS = [
  'localhost',
  '127.0.0.1',
  'railway.internal',
  'staging',
  'homenetsolutions.netlify.app',
  'stirmycoffeeoldversion.netlify.app',
  'lanzar.ai',
  '/admin'
] as const;

// =====================================
// Registry Validator
// =====================================

export function validateProductRegistry(
  products: ProductEntry[],
  validBuildingIds: readonly string[],
  validCharacterIds: readonly string[]
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const seenIds = new Set<string>();
  const seenRoutes = new Set<string>();
  const buildingSet = new Set(validBuildingIds);
  const characterSet = new Set(validCharacterIds);

  for (const product of products) {
    // 1. Unique product ID
    if (!product.id || seenIds.has(product.id)) {
      issues.push({
        productId: product.id || '<missing-id>',
        severity: 'error',
        rule: 'unique-id',
        message: `Product ID "${product.id}" is missing or duplicated.`
      });
    }
    seenIds.add(product.id);

    // 2. Unique internal route
    const route = product.routing.internalRoute;
    if (route !== null) {
      if (!route.startsWith('/')) {
        issues.push({
          productId: product.id,
          severity: 'error',
          rule: 'route-format',
          message: `Internal route "${route}" must start with "/".`
        });
      } else if (seenRoutes.has(route)) {
        issues.push({
          productId: product.id,
          severity: 'error',
          rule: 'unique-route',
          message: `Internal route "${route}" is already claimed by another product.`
        });
      }
      seenRoutes.add(route);
    }

    // 3. Valid building reference
    if (!buildingSet.has(product.buildingId)) {
      issues.push({
        productId: product.id,
        severity: 'error',
        rule: 'valid-building',
        message: `Building ID "${product.buildingId}" does not exist in the building registry.`
      });
    }

    // 4. Optional valid character reference
    if (product.characterId && !characterSet.has(product.characterId)) {
      issues.push({
        productId: product.id,
        severity: 'error',
        rule: 'valid-character',
        message: `Character ID "${product.characterId}" does not exist in the character registry.`
      });
    }

    // 5. Hard zero-leak invariant
    const isUnreleasedOrHidden =
      product.visibility !== 'public' ||
      product.status === 'planned' ||
      product.status === 'development';

    if (isUnreleasedOrHidden) {
      if (
        product.launchControls.allowPublicNav ||
        product.launchControls.allowDirectory ||
        product.launchControls.allowSitemap ||
        product.seo.indexable
      ) {
        issues.push({
          productId: product.id,
          severity: 'error',
          rule: 'zero-leak-invariant',
          message: `Entry with visibility="${product.visibility}" and status="${product.status}" must disable allowPublicNav, allowDirectory, allowSitemap, and seo.indexable.`
        });
      }
    }

    // 6. Retired product lifecycle invariant
    if (product.status === 'retired') {
      if (!product.routing.retiredNotice && !product.routing.retiredRedirectTo) {
        issues.push({
          productId: product.id,
          severity: 'error',
          rule: 'retired-handling',
          message: `Retired product "${product.id}" must specify routing.retiredNotice or routing.retiredRedirectTo.`
        });
      }
      if (product.launchControls.allowSitemap || product.seo.indexable) {
        issues.push({
          productId: product.id,
          severity: 'error',
          rule: 'retired-seo',
          message: `Retired product "${product.id}" must set allowSitemap=false and seo.indexable=false.`
        });
      }
    }

    // 7. Billing honesty invariant
    if (product.pricing && !product.pricing.billingOperational) {
      if (!product.pricing.billingNotice?.trim()) {
        issues.push({
          productId: product.id,
          severity: 'error',
          rule: 'billing-honesty',
          message: `Product "${product.id}" has billingOperational=false and must provide a clear pricing.billingNotice.`
        });
      }
    }

    // 8. Independent operational software invariant
    const isOperationalSoftware =
      (product.status === 'available' || product.status === 'beta') &&
      (product.category === 'software' ||
        product.category === 'platform' ||
        product.category === 'infrastructure');

    if (isOperationalSoftware && !product.routing.externalAppUrl) {
      issues.push({
        productId: product.id,
        severity: 'error',
        rule: 'independent-app-url',
        message: `Public ${product.category} entry "${product.id}" must define routing.externalAppUrl so the app remains independent.`
      });
    }

    // 9. Public entries must have at least one valid destination
    const isPublicActive =
      product.visibility === 'public' &&
      product.status !== 'planned' &&
      product.status !== 'development' &&
      product.status !== 'retired';

    if (isPublicActive) {
      const hasDestination =
        Boolean(product.routing.internalRoute) ||
        Boolean(product.routing.externalAppUrl) ||
        product.links.length > 0;
      if (!hasDestination) {
        issues.push({
          productId: product.id,
          severity: 'error',
          rule: 'public-destination-required',
          message: `Public product "${product.id}" must define internalRoute, externalAppUrl, or at least one link.`
        });
      }

      // 10. Block dev, staging, private admin, and stale/deprecated URLs in public entries
      const urlsToCheck = [
        product.routing.externalAppUrl,
        product.routing.canonicalUrl,
        product.routing.docsUrl,
        ...product.links.map((l) => l.href)
      ].filter((u): u is string => Boolean(u));

      for (const url of urlsToCheck) {
        const lower = url.toLowerCase();
        for (const pattern of FORBIDDEN_PUBLIC_URL_PATTERNS) {
          if (lower.includes(pattern)) {
            issues.push({
              productId: product.id,
              severity: 'error',
              rule: 'no-private-or-stale-urls',
              message: `Public URL "${url}" contains forbidden private/staging/stale pattern "${pattern}".`
            });
          }
        }
      }
    }
  }

  return issues;
}
