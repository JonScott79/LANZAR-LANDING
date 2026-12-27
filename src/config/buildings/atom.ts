/*
    atom.ts

    Building configuration for LANZAR ATOM / Reach Marketing Complex.

    Responsibilities

    - Keep ATOM wired in the building registry behind FEATURE_FLAGS.ATOM_ENABLED
*/

import type { BuildingConfig } from './types';

// =====================================
// Marketing Complex Config (Feature-Flagged)
// =====================================

export const ATOM_BUILDING: BuildingConfig = {
  id: 'atom',
  landmarkKey: 'marketingComplex',
  name: 'ATOM / Reach',
  buildingName: 'Marketing Complex',
  shortLabel: 'ATOM',
  signageText: 'ATOM',
  worldPosition: {
    lat: -28,
    lon: 168,
    yaw: 0.6,
    scale: 1.08,
    beaconHeight: 0.66
  },
  accentColor: '#f46b45',
  status: 'IN DEVELOPMENT',
  tagline: 'Marketing at the Speed of Tomorrow.',
  description:
    'Centralized self-service marketing, advertising, lead-generation, and campaign management platform integrating LANZAR Reach.',
  highlights: [
    'Integrated campaign orchestration',
    'Built on LANZAR ID & Portal',
    'Lead discovery & outreach automation'
  ],
  hasInterior: false,
  featureFlag: 'ATOM_ENABLED',
  primaryAction: {
    label: 'Preview ATOM',
    href: '/atom',
    external: false
  }
};
