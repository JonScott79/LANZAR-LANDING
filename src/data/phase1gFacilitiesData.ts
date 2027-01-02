/*
    phase1gFacilitiesData.ts

    Typed wrapper around src/data/phase1gFacilitiesData.json — authoritative content
    for Phase 1G reusable facility interiors: Threadline Communications Facility,
    Operations Center (Client Portal, Support Tickets, Managed IT), LANZAR Labs
    (LANZAR AI, ThermoPredict WPI collaboration), and the Stir My Coffee™
    Coffee Police Precinct (Patrol Map, Coffeenomics, Patrol Rankings).
*/

import rawData from './phase1gFacilitiesData.json';

// =====================================
// Types
// =====================================

export interface Phase1GFacilitiesData {
  threadline: {
    eyebrow: string;
    headline: string;
    tagline: string;
    status: string;
    intro: string;
    primaryAppUrl: string;
    engine: {
      route: string;
      canonicalUrl: string;
      seoTitle: string;
      seoDescription: string;
      heading: string;
      lead: string;
      architecture: Array<{ title: string; detail: string }>;
      parsers: Array<{ format: string; detail: string }>;
    };
    cases: {
      route: string;
      canonicalUrl: string;
      seoTitle: string;
      seoDescription: string;
      heading: string;
      lead: string;
      capabilities: Array<{ title: string; detail: string }>;
    };
    launch: {
      route: string;
      canonicalUrl: string;
      seoTitle: string;
      seoDescription: string;
      heading: string;
      lead: string;
      principles: Array<{ title: string; detail: string }>;
      note: string;
    };
  };
  clients: {
    eyebrow: string;
    headline: string;
    tagline: string;
    status: string;
    intro: string;
    portalUrl: string;
    ticketsUrl: string;
    itUrl: string;
    itPricingUrl: string;
    itCalendlyUrl: string;
    portal: {
      route: string;
      canonicalUrl: string;
      seoTitle: string;
      seoDescription: string;
      heading: string;
      lead: string;
      modules: Array<{ title: string; detail: string }>;
      securityNote: string;
    };
    support: {
      route: string;
      canonicalUrl: string;
      seoTitle: string;
      seoDescription: string;
      heading: string;
      lead: string;
      scopes: Array<{ title: string; detail: string }>;
      stages: Array<{ step: string; title: string; detail: string }>;
    };
    itPlans: {
      route: string;
      canonicalUrl: string;
      seoTitle: string;
      seoDescription: string;
      heading: string;
      lead: string;
      homenetNote?: string;
      plans: Array<{ name: string; price: string; accent: string; summary: string }>;
    };
  };
  labs: {
    eyebrow: string;
    headline: string;
    tagline: string;
    status: string;
    intro: string;
    ai: {
      route: string;
      canonicalUrl: string;
      seoTitle: string;
      seoDescription: string;
      heading: string;
      tagline: string;
      axiom: string;
      lead: string;
      appUrl: string;
      personas: Array<{
        name: string;
        accent: string;
        style: string;
        loop: string;
        worldHome?: string;
        worldRoute?: string;
      }>;
      memoryTiers: Array<{ title: string; detail: string }>;
      instruments: string[];
    };
    thermopredict: {
      route: string;
      canonicalUrl: string;
      seoTitle: string;
      seoDescription: string;
      heading: string;
      status: string;
      appUrl: string;
      lead: string;
      attributionNotice: string;
    };
  };
  coffee: {
    eyebrow: string;
    headline: string;
    tagline: string;
    status: string;
    intro: string;
    appUrl: string;
    mapUrl: string;
    coffeenomicsUrl: string;
    rankingsUrl: string;
    myRecordUrl: string;
    recognitionUrl: string;
    patrolMap: {
      route: string;
      canonicalUrl: string;
      seoTitle: string;
      seoDescription: string;
      heading: string;
      lead: string;
      highlights: Array<{ title: string; detail: string }>;
    };
    coffeenomics: {
      route: string;
      canonicalUrl: string;
      seoTitle: string;
      seoDescription: string;
      heading: string;
      lead: string;
      pillars: Array<{ title: string; detail: string }>;
    };
    rankings: {
      route: string;
      canonicalUrl: string;
      seoTitle: string;
      seoDescription: string;
      heading: string;
      lead: string;
      highlights: Array<{ title: string; detail: string }>;
    };
  };
}

// =====================================
// Export
// =====================================

export const PHASE1G_DATA: Phase1GFacilitiesData = rawData as Phase1GFacilitiesData;
