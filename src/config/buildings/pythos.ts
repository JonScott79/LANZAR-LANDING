/*
    pythos.ts

    Reference building configuration for the PYTHOS Observatory (full vertical slice).

    Responsibilities

    - Define exterior landmark location, physical signage, and Pythos character greeting
    - Define the lazy-loaded Mathematics & Physics Laboratory interior and 6 interactive stations
*/

import { LANZAR_CHARACTERS } from '../characters';
import type { BuildingConfig } from './types';

// =====================================
// PYTHOS Observatory Config
// =====================================

export const PYTHOS_BUILDING: BuildingConfig = {
  id: 'pythos',
  landmarkKey: 'observatory',
  name: 'Pythos',
  buildingName: 'PYTHOS Observatory',
  shortLabel: 'PYTHOS',
  signageText: 'PYTHOS',
  worldPosition: {
    lat: 44,
    lon: -32,
    yaw: 0.45,
    scale: 1.12,
    beaconHeight: 0.58
  },
  accentColor: '#14b8a6',
  status: 'LIVE • FREE STEM',
  tagline: 'Mathematics & Physics Intelligence',
  description:
    'Free AI mathematics and physics tutor with Socratic step-by-step guidance, Study Hub (Worksheet Mode, SymPy CAS-Verified Drills, Adaptive Mastery Map), symbolic CAS verification, interactive graphing and physics simulations, and Pythos for Education classrooms.',
  highlights: [
    'Study Hub: Worksheet Mode, CAS-Verified Drills & Mastery Map',
    'SymPy CAS & Math.js deterministic verification',
    'Interactive 2D graphing, simulations & Education classrooms'
  ],
  featured: true,
  hasInterior: true,
  primaryAction: {
    label: 'Launch Pythos App',
    href: 'https://pythos.lanzar.me',
    external: true
  },
  character: LANZAR_CHARACTERS.pythos,
  interior: {
    roomTitle: 'MAIN LABORATORY',
    roomSubtitle: 'MATHEMATICS & PHYSICS RESEARCH DECK',
    objects: [
      {
        id: 'pythos-character',
        name: 'Pythos',
        shortLabel: 'Pythos',
        category: 'character',
        position: [-1.55, 0, 0.45],
        cameraOffset: [1.15, 1.65, 4.1],
        accentColor: '#14b8a6',
        subtitle: 'MATHEMATICS & PHYSICS ORACLE',
        description:
          'Pythos is your guide through algebra, calculus, and physics — built to explain the why behind every step without paywalls or shortcuts.',
        highlights: [
          'Step-by-step guided tutoring',
          'Multilingual chat & voice input (10 locales; English UI)',
          'Built with zero paywalls'
        ],
        dialogues: [
          'Welcome to my laboratory. Have something interesting for me to calculate?',
          'Every equation tells a story about how the universe moves. Try the Main Terminal to inspect Study Hub, or click the Equation Board to see how I check my work.',
          'Prefer to see forces and waves in motion? Step over to the brass orrery — the Physics Lab links to 17 live interactive Sim Lab models.',
          'We built Pythos on a strict $0 AI spend guardrail so students anywhere can learn math and physics with zero paywalls or ads.'
        ],
        cta: {
          label: 'Next Insight',
          action: 'next-dialogue'
        }
      },
      {
        id: 'main-terminal',
        name: 'Main Computer Terminal',
        shortLabel: 'Terminal',
        category: 'terminal',
        position: [0, 0, -2.55],
        cameraOffset: [0.65, 1.85, 4.75],
        accentColor: '#38bdf8',
        subtitle: 'PYTHOS v2.1.0 // LIVE GATEWAY',
        description:
          'Step into the live Pythos v2.1.0 platform and Study Hub — built for algebra, calculus, and physics students seeking guided help with Worksheet Mode, SymPy CAS-verified drills, and an Adaptive Mastery Map.',
        highlights: [
          'Study Hub: Worksheet Mode & Adaptive Mastery Map',
          'SymPy CAS-Verified Drills (8 topics · 3 tiers)',
          'Multilingual chat & voice input (10 locales; English UI)'
        ],
        cta: {
          label: 'Open Terminal & Study Hub',
          action: 'open-pythos-terminal'
        }
      },
      {
        id: 'equation-display',
        name: 'Equation Display',
        shortLabel: 'Equations',
        category: 'display',
        position: [-2.85, 1.35, -1.55],
        cameraOffset: [2.65, 0.35, 2.35],
        accentColor: '#f5c444',
        subtitle: 'SYMBOLIC & CAS VERIFICATION BOARD',
        description:
          'Inspect how Pythos pairs conversational tutoring with SymPy CAS and Math.js — checking multi-step derivations pairwise, tracking domain restrictions, and rendering accessible KaTeX and MathML.',
        highlights: [
          'SymPy CAS worker pool & Math.js verification',
          'Conditional symbolic equivalence & domain checks',
          '3-state delivery gate & pre-send formatting guard'
        ],
        cta: {
          label: 'Inspect Equations & CAS',
          action: 'open-pythos-equations'
        }
      },
      {
        id: 'physics-station',
        name: 'Physics Observatory',
        shortLabel: 'Physics Lab',
        category: 'station',
        position: [2.7, 0, -1.25],
        cameraOffset: [-2.1, 1.65, 2.75],
        accentColor: '#f46b45',
        subtitle: 'ORRERY & 17-MODEL SIM LAB',
        description:
          'Move beyond symbolic equations into live visual exploration. The Sim Lab hosts 17 interactive STEM simulations — 10 physics & mechanics, 1 thermodynamics, and 6 math & geometry — connected directly to the tutor.',
        highlights: [
          '10 Physics & Mechanics simulations',
          '1 Thermodynamics (Ideal Gas Law) model',
          '6 Math & Geometry interactive instruments'
        ],
        cta: {
          label: 'Explore Physics Sim Lab',
          action: 'open-pythos-physics'
        }
      },
      {
        id: 'research-desk',
        name: 'Research Desk',
        shortLabel: 'Research',
        category: 'desk',
        position: [2.05, 0, 1.65],
        cameraOffset: [-1.75, 1.85, 2.45],
        accentColor: '#f5c444',
        subtitle: 'MISSION NOTES // EDUCATION & $0 GUARDRAIL',
        description:
          'Discover why Pythos stays free for students via its $0 AI spend guardrail, explore institution-funded Pythos for Education classrooms, and read Field Note 007 — "Free Is Harder Than It Sounds."',
        highlights: [
          'Pythos for Education classrooms (students never pay)',
          'Server-enforced student privacy wall',
          'Field Note 007: Free Is Harder Than It Sounds'
        ],
        cta: {
          label: 'Open Research & Education',
          action: 'open-pythos-research'
        }
      },
      {
        id: 'exit-door',
        name: 'Observatory Airlock',
        shortLabel: 'Exit',
        category: 'exit',
        position: [-2.55, 0, 2.25],
        cameraOffset: [2.15, 1.55, -2.05],
        accentColor: '#f46b45',
        subtitle: 'RETURN TO EXTERIOR PLAZA',
        description:
          'Step back out through the observatory dome entrance to inspect the planet or travel to another LANZAR landmark.',
        highlights: [
          'Returns to PYTHOS exterior view',
          'Full planetary view always one click away'
        ],
        hideFromDock: true,
        cta: {
          label: 'Exit to Exterior',
          action: 'exit-interior'
        }
      }
    ]
  }
};
