/*
    webStudioData.ts

    Typed wrapper around src/data/webStudioData.json — authoritative content
    sourced strictly from web/index.html, web/custom-web-design.html, and
    verified products.data.json entries.
*/

import rawData from './webStudioData.json';

// =====================================
// Types
// =====================================

export interface WebStudioService {
  id: string;
  status: string;
  accent: string;
  name: string;
  description: string;
  priceLabel?: string;
  checklist?: string[];
  actionLabel: string;
  actionRoute: string;
}

export interface WebStudioComparisonCard {
  badge: string;
  title: string;
  accent: string;
  summary: string;
  points: string[];
}

export interface WebStudioProject {
  id: string;
  name: string;
  displayUrl: string;
  href: string;
  internalRoute: string | null;
  group: string;
  status: string;
  accent: string;
  description: string;
}

export interface WebStudioPricingTier {
  id: string;
  name: string;
  price: string;
  shortPrice: string;
  accent: string;
  summary: string;
}

export interface WebStudioBriefBullet {
  label: string;
  text: string;
}

export interface WebStudioBriefSection {
  heading: string;
  paragraphs: string[];
  bullets?: WebStudioBriefBullet[];
}

export interface WebStudioBriefBuilder {
  heading: string;
  intro: string;
  projectTypes: string[];
  featureOptions: string[];
  budgetRanges: string[];
  timelines: string[];
  deliveryNotice: string;
}

export interface WebStudioNextStep {
  step: string;
  title: string;
  detail: string;
}

export interface WebStudioData {
  eyebrow: string;
  headline: string;
  tagline: string;
  intro: string;
  capabilities: {
    route: string;
    canonicalUrl: string;
    seoTitle: string;
    seoDescription: string;
    heading: string;
    intro: string;
    services: WebStudioService[];
    comparison: {
      heading: string;
      standardSite: WebStudioComparisonCard;
      customApp: WebStudioComparisonCard;
    };
    expandingNote: string;
  };
  portfolio: {
    route: string;
    canonicalUrl: string;
    seoTitle: string;
    seoDescription: string;
    heading: string;
    watchUsBuild: string[];
    projects: WebStudioProject[];
  };
  pricing: {
    route: string;
    canonicalUrl: string;
    seoTitle: string;
    seoDescription: string;
    heading: string;
    intro: string;
    pricingNotice: string;
    tiers: WebStudioPricingTier[];
    includedHeading: string;
    included: string[];
  };
  serviceBrief: {
    route: string;
    canonicalUrl: string;
    seoTitle: string;
    seoDescription: string;
    eyebrow: string;
    heading: string;
    lead: string;
    briefBuilder: WebStudioBriefBuilder;
    sections: WebStudioBriefSection[];
  };
  meetJon: {
    route: string;
    canonicalUrl: string;
    seoTitle: string;
    seoDescription: string;
    heading: string;
    greeting: string;
    paragraphs: string[];
    closing: string;
    storyArchiveRoute: string;
  };
  consultation: {
    route: string;
    canonicalUrl: string;
    seoTitle: string;
    seoDescription: string;
    heading: string;
    lead: string;
    paragraphs: string[];
    whatHappensNext: WebStudioNextStep[];
    calendlyUrl: string;
    email: string;
    phoneDisplay: string;
    phoneHref: string;
    trustPoints: string[];
  };
}

// =====================================
// Export
// =====================================

export const WEB_STUDIO_DATA: WebStudioData = rawData as WebStudioData;
