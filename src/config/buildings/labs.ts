/*
    labs.ts

    Building configuration for LANZAR Labs (AI, research, and prototypes).

    Responsibilities

    - Host LANZAR AI (ai.lanzar.me), ThermoPredict (WPI), and Stir My Coffee
    - Mount Rusty's concept-pending anchor slot without prematurely modeling his 3D figurine
    - Define all 5 interactive R&D Workshop stations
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
    lat: -14,
    lon: -132,
    yaw: 0.35,
    scale: 1.06,
    beaconHeight: 0.54
  },
  accentColor: '#f5c444',
  status: 'R&D & AI LABS',
  tagline: 'AI Workbench, Research & Prototypes.',
  description:
    'Experimental workshop uniting the dual-persona LANZAR AI workbench (Penny & Pete), the ThermoPredict WPI chemical prediction collaboration, and Stir My Coffee™.',
  highlights: [
    'LANZAR AI — Penny & Pete dual-persona workbench',
    'ThermoPredict — WPI chemical prediction research',
    'Stir My Coffee™ — 19,000+ nationwide locations'
  ],
  hasInterior: true,
  enterLabel: 'Enter LANZAR Labs →',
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
  },
  interior: {
    roomTitle: 'R&D WORKSHOP',
    roomSubtitle: 'LANZAR LABS // AI, RESEARCH & PROTOTYPES',
    objects: [
      {
        id: 'labs-ai',
        name: 'LANZAR AI Workbench',
        shortLabel: 'LANZAR AI',
        category: 'terminal',
        position: [-2.25, 0, -1.95],
        cameraOffset: [1.85, 1.72, 2.55],
        accentColor: '#f5c444',
        subtitle: 'AI.LANZAR.ME // DUAL-PERSONA BETA',
        description:
          'Character-driven AI workbench pairing Penelope (Penny) and Peter (Pete) with a pluggable model-provider layer, 3-tier memory, adaptive technical depth, and 8 engineering instruments.',
        highlights: [
          'Penny (Act -> Observe -> Adapt) & Pete (Understand -> Discuss -> Plan -> Act)',
          'Short-term, long-term & project-scoped memory',
          '8 tools incl. Equation Solver & Diagram Studio'
        ],
        cta: {
          label: 'Explore LANZAR AI',
          action: 'open-labs-ai'
        }
      },
      {
        id: 'labs-thermopredict',
        name: 'ThermoPredict Bay',
        shortLabel: 'ThermoPredict',
        category: 'research',
        position: [0, 0, -2.5],
        cameraOffset: [0.35, 1.82, 3.8],
        accentColor: '#38bdf8',
        subtitle: 'BUILDING // WPI COLLABORATION',
        description:
          'AI-powered chemical prediction platform developed in collaboration with Worcester Polytechnic Institute (WPI). Underlying chemical-engineering research is led by WPI researchers.',
        highlights: [
          'Status: BUILDING (academic collaboration)',
          'Collaboration with Worcester Polytechnic Institute',
          'Live preview at predict.wpi.edu'
        ],
        cta: {
          label: 'Inspect Research Brief',
          action: 'open-labs-thermopredict'
        }
      },
      {
        id: 'labs-stir-my-coffee',
        name: 'Stir My Coffee™ Lab',
        shortLabel: 'Coffee Lab',
        category: 'display',
        position: [2.25, 0, -1.9],
        cameraOffset: [-1.85, 1.72, 2.5],
        accentColor: '#f46b45',
        subtitle: 'STIRMYCOFFEE.COM // LIVE COMMUNITY APP',
        description:
          'Massachusetts-built community coffee accountability platform tracking 19,000+ nationwide coffee shop locations with Patrol Map, Coffeenomics, Patrol Rankings, and Android/Capacitor build.',
        highlights: [
          '19,000+ coffee shop locations nationwide',
          'Patrol Map, Coffeenomics & Patrol Rankings',
          'QCC Student of the Month feature (April 2026)'
        ],
        cta: {
          label: 'Explore Coffee Lab',
          action: 'open-labs-stir-my-coffee'
        }
      },
      {
        id: 'rusty-podium',
        name: 'Rusty’s Tinker Bench',
        shortLabel: 'Rusty Slot',
        category: 'character',
        position: [-1.25, 0, 0.9],
        cameraOffset: [1.3, 1.6, 2.05],
        accentColor: '#f5c444',
        subtitle: 'CHARACTER INTEGRATION SLOT // PENDING 3D CONCEPT',
        description:
          'Reserved field-engineer anchor for Rusty — blue-and-cream LANZAR varsity jacket, hoodie, backwards rocket cap, headphones, backpack, and controller. His finalized 3D figurine awaits approval of the permanent 3D concept library.',
        highlights: [
          'Placement & hover/click interaction hooks active',
          'Zero placeholder mannequin or portrait substitution',
          'Roaming engineer for Labs, prototypes & monorail'
        ],
        characterConceptReady: false,
        dialogues: [
          'Welcome to LANZAR Labs! Here is where experiments earn their stripes before graduating into standalone apps.',
          'Rusty’s 3D character figurine is gated on the permanent 3D concept library (Pythos master style anchor first).',
          'Check out the dual-persona LANZAR AI workbench, the WPI ThermoPredict collaboration bay, or Stir My Coffee™.'
        ],
        cta: {
          label: 'Next Note',
          action: 'next-dialogue'
        }
      },
      {
        id: 'labs-exit',
        name: 'Workshop Airlock Exit',
        shortLabel: 'Exit',
        category: 'exit',
        position: [1.75, 0, 1.65],
        cameraOffset: [-1.6, 1.55, -2.0],
        accentColor: '#f5c444',
        subtitle: 'RETURN TO LABS EXTERIOR',
        description:
          'Step back outside onto the LANZAR Labs terrace to orbit the planet or explore another LANZAR facility.',
        highlights: [
          'Returns smoothly to LANZAR Labs exterior view',
          'Full planetary world always one click away'
        ],
        cta: {
          label: 'Exit to Exterior',
          action: 'exit-interior'
        }
      }
    ]
  }
};
