/*
    labs.ts

    Building configuration for LANZAR Labs (AI, research, and prototypes).

    Responsibilities

    - Host LANZAR AI (ai.lanzar.me), ThermoPredict (WPI), and Stir My Coffee
    - Link Rusty's roaming field-engineer profile without prematurely modeling his final 3D figurine
*/

import { LANZAR_CHARACTERS } from '../characters';
import type { BuildingConfig } from './types';

// =====================================
// LANZAR Labs Config
// =====================================

const rusty = LANZAR_CHARACTERS.rusty;

export const LABS_BUILDING: BuildingConfig = {
  id: 'labs',
  landmarkKey: 'labsFacility',
  name: 'LANZAR Labs',
  buildingName: 'LANZAR Labs',
  shortLabel: 'LABS',
  signageText: 'LABS',
  worldPosition: {
    lat: -8,
    lon: -40,
    yaw: 0.45,
    scale: 1.06,
    beaconHeight: 0.54
  },
  accentColor: '#f5c444',
  status: 'R&D & AI LABS',
  tagline: 'AI Workbench, Research & Prototypes.',
  description:
    'Experimental workshop uniting the dual-persona LANZAR AI workbench (Penny & Pete), the ThermoPredict WPI chemical prediction collaboration, and Stir My Coffee.',
  highlights: [
    'LANZAR AI — Penny & Pete dual-persona workbench',
    'ThermoPredict — WPI chemical prediction research',
    'Stir My Coffee™ — 19,000+ nationwide locations'
  ],
  hasInterior: false,
  character: {
    id: rusty.id,
    name: rusty.name,
    role: rusty.role,
    portraitUrl: rusty.portraitUrl,
    exteriorGreeting: rusty.exteriorGreeting
  },
  primaryAction: {
    label: 'Launch LANZAR AI',
    href: 'https://ai.lanzar.me',
    external: true
  }
};
