/*
    hq.ts

    Building configuration for LANZAR Headquarters (Googie Space Tower).

    Responsibilities

    - Define exterior Googie Tower landmark position, signage, and Mina's profile
    - Define the lazy-loaded Observation Deck interior with 6 interactive stations
      (Story Archive, Field Notes, Contact Desk, Privacy & Terms, Mina, Sky-Lift)
*/

import { LANZAR_CHARACTERS } from '../characters';
import type { BuildingConfig } from './types';

// =====================================
// LANZAR HQ Config
// =====================================

export const HQ_BUILDING: BuildingConfig = {
  id: 'hq',
  landmarkKey: 'googieTower',
  name: 'Our Story',
  buildingName: 'LANZAR Headquarters',
  shortLabel: 'HQ • ABOUT',
  signageText: 'LANZAR HQ',
  worldPosition: {
    lat: 26,
    lon: 4,
    yaw: 0.08,
    scale: 1.12,
    beaconHeight: 1.24
  },
  accentColor: '#f5c444',
  status: 'COMPANY // EST. MA',
  tagline: 'The Future They Imagined.',
  description:
    'Veteran-owned technology company built around a simple belief: there is always a person on the other side of the screen. Step inside the Googie Space Tower to explore the story behind LANZAR, read Field Notes, meet the founder, or get in touch.',
  highlights: [
    'The Future They Imagined — 10-chapter origin story & Meet Jon',
    'Field Notes — Philosophy, engineering, and product essays',
    'Direct founder contact, Privacy Policy & Terms'
  ],
  hasInterior: true,
  enterLabel: 'Enter Headquarters →',
  character: LANZAR_CHARACTERS.mina,
  primaryAction: {
    label: 'Read Our Story',
    href: '/about/',
    external: false
  },
  interior: {
    roomTitle: 'OBSERVATION DECK',
    roomSubtitle: 'GOOGIE SPACE TOWER // HQ COMMAND LEVEL',
    objects: [
      {
        id: 'story-archive',
        name: 'Story Archive Console',
        shortLabel: 'Story',
        category: 'archive',
        position: [-3.35, 0, -1.95],
        cameraOffset: [2.45, 1.72, 2.75],
        accentColor: '#f5c444',
        subtitle: 'THE FUTURE THEY IMAGINED // 10 CHAPTERS',
        description:
          'Explore the ten-chapter story of why LANZAR exists — from Atomic Age optimism and engineering philosophy to Meet Jon, the person behind the work.',
        highlights: [
          'The Vision, The Philosophy & The Evolution',
          'Chapter 09: Meet Jon — founder introduction',
          'Original retro-futuristic world artwork'
        ],
        cta: {
          label: 'Open Story Archive',
          action: 'open-hq-story'
        }
      },
      {
        id: 'mission-log',
        name: 'Field Notes Broadcast Desk',
        shortLabel: 'Field Notes',
        category: 'broadcast',
        position: [0, 0, -2.85],
        cameraOffset: [0.45, 1.72, 4.45],
        accentColor: '#38bdf8',
        subtitle: 'ESSAYS & TRANSMISSIONS // 001–007',
        description:
          'Read seven essays covering optimism, building in public, debugging unfamiliar codebases, open authentication, and keeping Pythos free for students.',
        highlights: [
          'Engineering & Craft (3 essays)',
          'Philosophy & Vision (4 essays)',
          'Featured: Free Is Harder Than It Sounds'
        ],
        cta: {
          label: 'Open Field Notes',
          action: 'open-hq-blog'
        }
      },
      {
        id: 'transmission-desk',
        name: 'Transmission & Contact Desk',
        shortLabel: 'Contact',
        category: 'contact',
        position: [3.25, 0, -1.65],
        cameraOffset: [-2.35, 1.72, 2.85],
        accentColor: '#f46b45',
        subtitle: 'DIRECT CONTACT // HUMAN IN THE LOOP',
        description:
          'Reach Jon directly by email, phone, or a scheduled briefing — no ticket queues or automated mazes. Also manage optional updates from The LANZAR Dispatch.',
        highlights: [
          'Email: jon@lanzar.me',
          'Phone: (508) 571-8819',
          'Free web & software consultation booking'
        ],
        cta: {
          label: 'Open Contact Desk',
          action: 'open-hq-contact'
        }
      },
      {
        id: 'compliance-terminal',
        name: 'Compliance Terminal',
        shortLabel: 'Policies',
        category: 'compliance',
        position: [2.95, 0, 1.85],
        cameraOffset: [-2.05, 1.65, -1.45],
        accentColor: '#14b8a6',
        subtitle: 'PRIVACY & TERMS // PLAIN-LANGUAGE POLICIES',
        description:
          'Review how LANZAR handles analytics, LANZAR ID authentication, client portal records, payments, opt-in email updates, and general terms of use.',
        highlights: [
          'Plain-language Privacy Policy',
          'Website & product Terms of Service',
          'Direct email for data & privacy requests'
        ],
        cta: {
          label: 'Open Privacy Policy',
          action: 'open-hq-privacy'
        }
      },
      {
        id: 'mina-podium',
        name: 'Mina — LANZAR Ambassador',
        shortLabel: 'Mina',
        category: 'character',
        position: [-1.85, 0, 0.95],
        cameraOffset: [1.55, 1.62, 2.15],
        accentColor: '#f46b45',
        subtitle: 'LANZAR AMBASSADOR // COMING SOON',
        description:
          'Mina is LANZAR’s company ambassador here on the Observation Deck. Her full interactive character appearance is arriving soon — in the meantime, feel free to explore every station in Headquarters.',
        highlights: [
          'Role: Company Ambassador & Host',
          'Home: LANZAR Headquarters',
          'Status: Arriving Soon'
        ],
        characterConceptReady: false,
        comingSoonLabel: 'Mina — LANZAR Ambassador · Coming Soon',
        dialogues: [
          'Welcome to LANZAR Headquarters! I’m Mina — I’ll be greeting visitors here in person soon.',
          'Start with the Story Archive to meet the vision and founder, or stop by Field Notes for engineering essays.',
          'Ready to talk about an idea? Head over to the Contact Desk to reach Jon directly.'
        ],
        cta: {
          label: 'Next Note',
          action: 'next-dialogue'
        }
      },
      {
        id: 'hq-exit',
        name: 'Sky-Lift Airlock',
        shortLabel: 'Exit',
        category: 'exit',
        position: [-3.45, 0, 2.35],
        cameraOffset: [2.35, 1.62, -2.05],
        accentColor: '#f46b45',
        subtitle: 'RETURN TO GOOGIE TOWER EXTERIOR',
        description:
          'Take the sky-lift back outside to orbit the planet or visit another LANZAR facility.',
        highlights: [
          'Returns smoothly to HQ exterior view',
          'Full planetary world always one click away'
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
