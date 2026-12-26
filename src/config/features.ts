/*
    features.ts

    Centralized feature flags for LANZAR Mothership.

    Responsibilities

    - Gate unfinished products from public exposure
    - Provide clean environment-driven override support
*/

// =====================================
// Feature Flag Registry
// =====================================

export const FEATURE_FLAGS = {
  /** LANZAR ATOM marketing & campaign platform — hidden until approved for launch */
  ATOM_ENABLED: import.meta.env.VITE_ENABLE_ATOM === 'true'
} as const;

export type FeatureFlagKey = keyof typeof FEATURE_FLAGS;
