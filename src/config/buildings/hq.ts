/*
    hq.ts

    Building configuration for LANZAR Headquarters (Googie Space Tower).

    Responsibilities

    - Define exterior Googie Tower landmark position, signage, and Mina's profile
    - Define the lazy-loaded Observation Deck interior with 6 interactive stations
      (Story Archive, Mission Log, Contact Desk, Compliance Terminal, Mina Podium, Sky-Lift)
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
    lat: 22,
    lon: -10,
    yaw: 0,
    scale: 1.12,
    beaconHeight: 1.24
  },
  accentColor: '#f5c444',
  status: 'COMPANY // EST. MA',
  tagline: 'The Future They Imagined.',
  description:
    'Veteran-owned technology company built around a simple premise: there is always a person on the other side of the screen. Step inside the Googie Space Tower to read all 10 story chapters, 7 Field Notes transmissions, contact desk, and draft policies.',
  highlights: [
    'Story Archive — 10 chapters of The Future They Imagined',
    'Mission Log — Transmissions 001–007 (Field Notes)',
    'Direct founder contact & draft policies'
  ],
  hasInterior: true,
  enterLabel: 'Enter Headquarters →',
  character: LANZAR_CHARACTERS.mina,
  primaryAction: {
    label: 'Read Story Archive',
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
        position: [-2.5, 0, -1.55],
        cameraOffset: [2.25, 1.85, 2.55],
        accentColor: '#f5c444',
        subtitle: 'THE FUTURE THEY IMAGINED // 10 CHAPTERS',
        description:
          'Read all ten chapters of the LANZAR origin story inside the Atomic Age holographic reader — each chapter preserves its original title, text, and artwork at its own URL.',
        highlights: [
          'Chapters 01–10 preserved verbatim',
          'Original retro-futuristic city & vehicle artwork',
          'Independently addressable /about/:slug routes'
        ],
        cta: {
          label: 'Open Story Archive (10 Chapters)',
          action: 'open-hq-story'
        }
      },
      {
        id: 'mission-log',
        name: 'Mission Log Broadcast Desk',
        shortLabel: 'Field Notes',
        category: 'broadcast',
        position: [0, 0, -2.55],
        cameraOffset: [0.45, 1.85, 4.15],
        accentColor: '#38bdf8',
        subtitle: 'TRANSMISSIONS 001–007 // FIELD NOTES',
        description:
          'Broadcast archive containing all seven LANZAR Field Notes essays with corrected sequential numbering (001–007), proper headings, canonical URLs, and Article structured data.',
        highlights: [
          'All 7 essays migrated cleanly out of legacy iframes',
          'Sequential Transmission 001–007 numbering',
          'Independently crawlable /blog/:slug routes'
        ],
        cta: {
          label: 'Open Field Notes (7 Essays)',
          action: 'open-hq-blog'
        }
      },
      {
        id: 'transmission-desk',
        name: 'Transmission & Contact Desk',
        shortLabel: 'Contact',
        category: 'contact',
        position: [2.55, 0, -1.3],
        cameraOffset: [-2.15, 1.8, 2.65],
        accentColor: '#f46b45',
        subtitle: 'DIRECT DISPATCH // HUMAN IN THE LOOP',
        description:
          'Reach Jon directly by email, phone, or scheduled consultation briefing — no automated maze. Includes subscription access for The LANZAR Dispatch and a quiet link to Managed IT.',
        highlights: [
          'Email: jon@lanzar.me',
          'Phone: (508) 571-8819',
          'Direct Calendly consultation booking'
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
        position: [2.1, 0, 1.65],
        cameraOffset: [-1.85, 1.75, 1.55],
        accentColor: '#14b8a6',
        subtitle: 'PRIVACY & TERMS // DRAFT REVIEW',
        description:
          'Plain-language draft Privacy Policy and Terms of Service reflecting current LANZAR services and data practices. Both documents are clearly marked pending founder and legal review.',
        highlights: [
          'GA4, LANZAR ID OIDC, Portal, Tickets & Stripe disclosures',
          'Explicit DRAFT review status banner',
          'Items flagged for Jon and legal counsel'
        ],
        cta: {
          label: 'Open Privacy & Terms',
          action: 'open-hq-privacy'
        }
      },
      {
        id: 'mina-podium',
        name: 'Mina’s Ambassador Podium',
        shortLabel: 'Mina Slot',
        category: 'character',
        position: [-1.65, 0, 0.7],
        cameraOffset: [1.45, 1.65, 2.45],
        accentColor: '#f46b45',
        subtitle: 'CHARACTER INTEGRATION SLOT // PENDING 3D CONCEPT',
        description:
          'Reserved ambassador station and interaction anchor for Mina inside LANZAR Headquarters. Her placement, click/hover hooks, and animation interface are wired; her finalized 3D figurine awaits approval of the permanent 3D concept library.',
        highlights: [
          'Placement & hover/click interaction hooks active',
          'Zero placeholder mannequin or portrait substitution',
          'Ready to mount approved 3D model'
        ],
        characterConceptReady: false,
        dialogues: [
          'Welcome to LANZAR Headquarters! Let me show you the story behind everything we’re building.',
          'Mina’s 3D character figurine is gated on the permanent 3D concept library (Pythos master style anchor first).',
          'Try the Story Archive Console, Mission Log Broadcast Desk, Contact Desk, or Compliance Terminal while we wait for concept approval.'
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
        position: [-2.45, 0, 2.2],
        cameraOffset: [2.15, 1.55, -2.0],
        accentColor: '#f46b45',
        subtitle: 'RETURN TO GOOGIE TOWER EXTERIOR',
        description:
          'Take the sky-lift back down to the exterior plaza to orbit the planet or travel to another LANZAR facility.',
        highlights: [
          'Returns smoothly to HQ exterior view',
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
