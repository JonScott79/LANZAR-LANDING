/*
    lanzarIdData.ts

    Typed wrapper around src/data/lanzarIdData.json — authoritative content
    grounded strictly in live auth-api.lanzar.me OIDC discovery, live JWKS,
    auth repo MyLanzarAccount/server.js, and Jon's verified pricing matrix.
*/

import rawData from './lanzarIdData.json';

// =====================================
// Types
// =====================================

export interface LanzarIdPlanTier {
  id: string;
  name: string;
  price: string;
  cadence: string;
  accent: string;
  apps: string;
  mau: string;
  smsMfa: string;
  customDomain: string;
}

export interface LanzarIdData {
  eyebrow: string;
  headline: string;
  tagline: string;
  intro: string;
  authServer: {
    route: string;
    canonicalUrl: string;
    seoTitle: string;
    seoDescription: string;
    heading: string;
    lead: string;
    pillars: Array<{ title: string; detail: string }>;
    layerDistinction: Array<{ layer: string; destination: string; role: string }>;
    primaryAppUrl: string;
    discoveryUrl: string;
  };
  developers: {
    route: string;
    canonicalUrl: string;
    seoTitle: string;
    seoDescription: string;
    heading: string;
    lead: string;
    statusNote: string;
    statusBreakdown: {
      operational: string[];
      planned: string[];
    };
    steps: Array<{ step: string; title: string; detail: string }>;
    resources: Array<{ label: string; href: string; description: string }>;
  };
  pricing: {
    route: string;
    canonicalUrl: string;
    seoTitle: string;
    seoDescription: string;
    heading: string;
    intro: string;
    billingBanner: string;
    billingNote: string;
    tiers: LanzarIdPlanTier[];
  };
  documentation: {
    route: string;
    canonicalUrl: string;
    seoTitle: string;
    seoDescription: string;
    heading: string;
    lead: string;
    discoveryUrl: string;
    jwksUrl: string;
    jwksNote: string;
    metadata: Array<{ key: string; value: string }>;
    claims: string[];
    flowSteps: string[];
    implementationStatus: {
      live: string[];
      planned: string[];
    };
  };
  myAccount: {
    route: string;
    canonicalUrl: string;
    seoTitle: string;
    seoDescription: string;
    heading: string;
    lead: string;
    accountUrl: string;
    hubUrl: string;
    plannedNote: string;
    features: Array<{ title: string; detail: string }>;
  };
  security: {
    route: string;
    canonicalUrl: string;
    seoTitle: string;
    seoDescription: string;
    heading: string;
    lead: string;
    disclaimerTitle: string;
    disclaimer: string;
    controls: Array<{ title: string; detail: string }>;
  };
}

// =====================================
// Export
// =====================================

export const LANZAR_ID_DATA: LanzarIdData = rawData as LanzarIdData;
