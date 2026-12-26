/*
    schema.ts

    TypeScript schema definitions for LANZAR's centralized Product Registry.

    Responsibilities

    - Define lifecycle statuses, visibility controls, categories, and interior types
    - Model pricing, routing, branding, SEO, and launch-control metadata
    - Support optional characters and multiple products sharing one building
*/

import type { CharacterId } from '../characters';
import type { FeatureFlagKey } from '../features';

// =====================================
// Enums & Union Types
// =====================================

export type ProductStatus = 'planned' | 'development' | 'beta' | 'available' | 'retired';

export type ProductVisibility = 'public' | 'hidden' | 'internal';

export type ProductCategory =
  | 'software'
  | 'service'
  | 'platform'
  | 'infrastructure'
  | 'research'
  | 'company'
  | 'internal-tool';

export type InteriorExperienceType =
  | 'bespoke'
  | 'reusable-facility'
  | 'terminal-exhibit';

export type ProductJsonLdType =
  | 'Organization'
  | 'WebSite'
  | 'SoftwareApplication'
  | 'ProfessionalService'
  | 'WebPage';

// =====================================
// Nested Product Metadata
// =====================================

export interface ProductPricingTier {
  name: string;
  price: string;
  summary: string;
}

export interface ProductPricingInfo {
  billingOperational: boolean;
  billingNotice?: string;
  tiers: ProductPricingTier[];
}

export interface ProductRoutingInfo {
  /** In-world deep-link route (null for shared-building exhibits without a standalone URL) */
  internalRoute: string | null;
  /** Independent operational software application or external site URL */
  externalAppUrl: string | null;
  /** Explicit canonical URL for indexable routed entries */
  canonicalUrl: string | null;
  /** Optional public documentation URL */
  docsUrl: string | null;
  /** Required explanation when status is 'retired' and no redirect is specified */
  retiredNotice?: string;
  /** Optional safe redirect destination when status is 'retired' */
  retiredRedirectTo?: string;
}

export interface ProductBrandingInfo {
  accentColor: string;
  signageText: string;
  badgeLabel: string;
  statusLabel: string;
}

export interface ProductLink {
  label: string;
  href: string;
  external: boolean;
}

export interface ProductSeoInfo {
  title: string;
  description: string;
  indexable: boolean;
  jsonLdType: ProductJsonLdType;
}

export interface ProductLaunchControls {
  featureFlag: FeatureFlagKey | null;
  allowPublicNav: boolean;
  allowDirectory: boolean;
  allowSitemap: boolean;
}

// =====================================
// Master Product Entry
// =====================================

export interface ProductEntry {
  id: string;
  name: string;
  tagline: string;
  description: string;
  category: ProductCategory;
  status: ProductStatus;
  visibility: ProductVisibility;
  buildingId: string;
  /** Optional representative character; omit/null when unassigned */
  characterId?: CharacterId | null;
  interiorType: InteriorExperienceType;
  branding: ProductBrandingInfo;
  routing: ProductRoutingInfo;
  pricing?: ProductPricingInfo;
  links: ProductLink[];
  highlights: string[];
  seo: ProductSeoInfo;
  launchControls: ProductLaunchControls;
}
