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
          'Pythos is your guide through algebra, calculus, and physics — built to explain the why behind every step.',
        highlights: [
          'Step-by-step guided tutoring',
          '10 languages supported',
          'Built with zero paywalls'
        ],
        dialogues: [
          'Welcome to my laboratory. Have something interesting for me to calculate?',
          'Every equation tells a story about how the universe moves. Try the Main Terminal to launch a live session!',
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
        subtitle: 'ORACLE v2.1 // LIVE GATEWAY',
        description:
          'Access the live Pythos web application directly from the observatory console. Check your work, plot equations, or explore the Sim Lab.',
        highlights: [
          'Instant equation palette & formatting',
          'Check Work step verification',
          'Direct link to pythos.lanzar.me'
        ],
        cta: {
          label: 'Launch Pythos App',
          href: 'https://pythos.lanzar.me',
          external: true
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
        subtitle: 'SYMBOLIC & ANALYTIC BOARD',
        description:
          'From Euler’s identity to Maxwell’s equations, Pythos breaks down symbolic math and calculus into digestible, intuitive steps.',
        highlights: [
          'Algebra, trigonometry & calculus',
          'Interactive equation input',
          'Mistake diagnosis without shaming'
        ],
        cta: {
          label: 'Launch Pythos App',
          href: 'https://pythos.lanzar.me',
          external: true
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
        subtitle: 'ORRERY & REFRACTOR STATION',
        description:
          'Visual mechanics, orbital dynamics, and live simulations help learners see forces, waves, and motion instead of memorizing formulas.',
        highlights: [
          'Interactive Physics Sim Lab',
          'Orbital & classical mechanics',
          'Clear visual intuition'
        ],
        cta: {
          label: 'Launch Pythos App',
          href: 'https://pythos.lanzar.me',
          external: true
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
        subtitle: 'MISSION NOTES // $0 GUARDRAIL',
        description:
          'Pythos was engineered by LANZAR to prove rigorous STEM education can be fast, reliable, and free for everyone — without subscription walls.',
        highlights: [
          'Proven $0 AI spend architecture',
          'Independent Study Hub',
          'Continuous public improvement'
        ],
        cta: {
          label: 'Launch Pythos App',
          href: 'https://pythos.lanzar.me',
          external: true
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
        cta: {
          label: 'Exit to Exterior',
          action: 'exit-interior'
        }
      }
    ]
  }
};
