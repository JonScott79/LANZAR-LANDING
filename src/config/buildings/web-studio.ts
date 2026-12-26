/*
    web-studio.ts

    Building configuration for the LANZAR Design Studio.

    Responsibilities

    - Map the butterfly-roof studio landmark to /web
*/

import { LANZAR_CHARACTERS } from '../characters';
import type { BuildingConfig } from './types';

// =====================================
// Web Studio Config
// =====================================

export const WEB_STUDIO_BUILDING: BuildingConfig = {
  id: 'web-studio',
  landmarkKey: 'designStudio',
  name: 'Web Studio',
  buildingName: 'Design Studio',
  shortLabel: 'WEB STUDIO',
  signageText: 'WEB STUDIO',
  worldPosition: {
    lat: 4,
    lon: -24,
    yaw: -0.35,
    scale: 1.12,
    beaconHeight: 0.58
  },
  accentColor: '#f46b45',
  status: 'ACCEPTING MISSIONS',
  tagline: 'Websites Worth Remembering.',
  description:
    'Custom-engineered websites, interactive web applications, branding, and performance-first digital systems with zero bloated templates.',
  highlights: [
    'Flat-rate transparent scoping',
    'Custom design & clean engineering',
    'Built-in technical SEO & speed'
  ],
  featured: true,
  hasInterior: false,
  character: LANZAR_CHARACTERS.penny,
  primaryAction: {
    label: 'Explore Web Studio',
    href: '/web',
    external: false
  }
};
