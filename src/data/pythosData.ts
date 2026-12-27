/*
    pythosData.ts

    Typed loader for verified live Pythos v2.1.0 Observatory station content.
*/

import pythosJson from './pythosData.json';

// =====================================
// Types
// =====================================

export interface PythosCardItem {
  title: string;
  badge?: string;
  accent?: string;
  detail: string;
}

export interface PythosSimModel {
  title: string;
  badge: string;
  formula: string;
}

export interface PythosSimCategory {
  id: 'physics' | 'chemistry' | 'math';
  heading: string;
  accent: string;
  models: PythosSimModel[];
}

export interface PythosData {
  version: string;
  appUrl: string;
  educationUrl: string;
  fieldNoteRoute: string;
  terminal: {
    route: string;
    canonicalUrl: string;
    seoTitle: string;
    seoDescription: string;
    heading: string;
    lead: string;
    howToStart: PythosCardItem[];
    studyHub: PythosCardItem[];
    drillTopics: string[];
  };
  equations: {
    route: string;
    canonicalUrl: string;
    seoTitle: string;
    seoDescription: string;
    heading: string;
    lead: string;
    capabilities: PythosCardItem[];
    tools: string[];
  };
  physicsLab: {
    route: string;
    canonicalUrl: string;
    seoTitle: string;
    seoDescription: string;
    heading: string;
    lead: string;
    distinctionNote: string;
    categories: PythosSimCategory[];
  };
  research: {
    route: string;
    canonicalUrl: string;
    seoTitle: string;
    seoDescription: string;
    heading: string;
    lead: string;
    missionPillars: PythosCardItem[];
    educationPricingSummary: string;
    fieldNote: {
      kicker: string;
      title: string;
      description: string;
      route: string;
    };
  };
}

// =====================================
// Exports
// =====================================

export const PYTHOS_DATA: PythosData = pythosJson as PythosData;
