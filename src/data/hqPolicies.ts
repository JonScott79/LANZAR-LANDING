/*
    hqPolicies.ts

    Typed loader for Draft Privacy Policy and Terms of Service displayed in
    LANZAR Headquarters Compliance Terminal.
*/

import policiesData from './hqPolicies.json';

// =====================================
// Types
// =====================================

export interface PolicySection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface HqPolicyDocument {
  id: 'privacy' | 'terms';
  route: string;
  canonicalUrl: string;
  title: string;
  seoTitle: string;
  description: string;
  draftReviewBanner: string;
  lastUpdatedLabel: string;
  sections: PolicySection[];
  reviewItems: string[];
}

// =====================================
// Exports
// =====================================

export const HQ_POLICIES: Record<'privacy' | 'terms', HqPolicyDocument> =
  policiesData as Record<'privacy' | 'terms', HqPolicyDocument>;
