/*
    threadline.ts

    Building configuration for the Threadline Communications Facility.

    Responsibilities

    - Map the rotating radar station landmark to /threadline & threadline.lanzar.me
    - Attach Pete exclusively as Systems Analyst & Test-Pilot guide (concept pending)
    - Define all 5 interactive Signal Deck stations
*/

import { LANZAR_CHARACTERS } from '../characters';
import type { BuildingConfig } from './types';

// =====================================
// Threadline Config
// =====================================

export const THREADLINE_BUILDING: BuildingConfig = {
  id: 'threadline',
  landmarkKey: 'radarStation',
  name: 'Threadline',
  buildingName: 'Communications Facility',
  shortLabel: 'THREADLINE',
  signageText: 'THREADLINE',
  worldPosition: {
    lat: 26,
    lon: 134,
    yaw: -0.15,
    scale: 1.08,
    beaconHeight: 0.68
  },
  accentColor: '#38bdf8',
  status: 'BETA • v0.3.0',
  tagline: 'Every Conversation Has a Timeline.',
  description:
    'Offline-first communication intelligence and forensic chat timeline engine (v0.3.0) powered by local SQLite WAL, FTS5 search, and portable .tl case files.',
  highlights: [
    'SMS/MMS XML, WhatsApp, HTML, Email/MBOX & ZIP imports',
    'Local-first SQLite WAL & FTS5 search',
    'Portable .tl case files with SHA-256 verification'
  ],
  hasInterior: true,
  enterLabel: 'Enter Comms Facility →',
  character: LANZAR_CHARACTERS.pete,
  primaryAction: {
    label: 'Launch Threadline',
    href: 'https://threadline.lanzar.me',
    external: true
  },
  interior: {
    roomTitle: 'SIGNAL DECK',
    roomSubtitle: 'THREADLINE // COMMUNICATIONS & TIMELINE FACILITY',
    objects: [
      {
        id: 'threadline-engine',
        name: 'Timeline Engine & Parsers',
        shortLabel: 'Engine',
        category: 'terminal',
        position: [-2.25, 0, -1.95],
        cameraOffset: [1.85, 1.72, 2.55],
        accentColor: '#38bdf8',
        subtitle: 'INGESTION & SQLITE CORE // v0.3.0',
        description:
          'Local-first Node.js/React ingestion engine backed by SQLite WAL and FTS5 full-text search across five verified export formats with canonical counterparty continuity.',
        highlights: [
          'SMS/MMS XML, WhatsApp, HTML, RFC 5322 Email/MBOX & ZIP',
          '500MB upload cap & Zip-Slip path traversal defense',
          'SQLite WAL persistence + FTS5 search'
        ],
        cta: {
          label: 'Inspect Engine & Parsers',
          action: 'open-threadline-engine'
        }
      },
      {
        id: 'threadline-cases',
        name: 'Case Files & Evidence Export',
        shortLabel: 'Case Files',
        category: 'archive',
        position: [0, 0, -2.5],
        cameraOffset: [0.35, 1.82, 3.8],
        accentColor: '#14b8a6',
        subtitle: 'PORTABLE .TL PACKAGES // SHA-256 MANIFEST',
        description:
          'Self-contained .tl SQLite case packages with cryptographic SHA-256 verification, SELECT RANGE drag-selection, Temporal Window investigation lane, and PDF/JSON exports.',
        highlights: [
          'Self-contained .tl SQLite case packages',
          'SHA-256 checksum manifest & tamper checks',
          'One-click PDF & JSON temporal evidence exports'
        ],
        cta: {
          label: 'Explore .tl Case Files',
          action: 'open-threadline-cases'
        }
      },
      {
        id: 'threadline-launch',
        name: 'Threadline Launch Terminal',
        shortLabel: 'Launch',
        category: 'display',
        position: [2.25, 0, -1.9],
        cameraOffset: [-1.85, 1.72, 2.5],
        accentColor: '#f5c444',
        subtitle: 'LOCAL-FIRST WORKSPACE // BETA',
        description:
          'Built for investigators, attorneys, journalists, and power consumers seeking verifiable chronological clarity without opaque SaaS lock-in.',
        highlights: [
          'Local-first privacy & chain-of-custody focus',
          '11 unified test suites passing (v0.3.0)',
          'Live app at threadline.lanzar.me'
        ],
        cta: {
          label: 'Open Launch Briefing',
          action: 'open-threadline-launch'
        }
      },
      {
        id: 'pete-podium',
        name: 'Pete’s Signal Station',
        shortLabel: 'Pete Slot',
        category: 'character',
        position: [-1.25, 0, 0.9],
        cameraOffset: [1.3, 1.6, 2.05],
        accentColor: '#38bdf8',
        subtitle: 'CHARACTER INTEGRATION SLOT // PENDING 3D CONCEPT',
        description:
          'Reserved briefing station for Peter (Pete) — shearling leather aviator bomber jacket with LANZAR & Atom patches, sunglasses, rocket tie, and khaki trousers. His finalized 3D figurine awaits approval of the permanent 3D concept library.',
        highlights: [
          'Placement & hover/click interaction hooks active',
          'Zero placeholder mannequin or portrait substitution',
          'Systems analyst & test-pilot guide'
        ],
        characterConceptReady: false,
        dialogues: [
          'Every scattered chat log has a sequence. Normalize the inputs, verify the checksums, and let the timeline speak for itself.',
          'Pete’s 3D character figurine is gated on the permanent 3D concept library (Pythos master style anchor first).',
          'Inspect the Timeline Engine for v0.3.0 parsers or Case Files for portable SHA-256 verified .tl packages.'
        ],
        cta: {
          label: 'Next Note',
          action: 'next-dialogue'
        }
      },
      {
        id: 'threadline-exit',
        name: 'Signal Airlock Exit',
        shortLabel: 'Exit',
        category: 'exit',
        position: [1.75, 0, 1.65],
        cameraOffset: [-1.6, 1.55, -2.0],
        accentColor: '#38bdf8',
        subtitle: 'RETURN TO FACILITY EXTERIOR',
        description:
          'Step back outside onto the rotating radar complex to orbit the planet or explore another LANZAR facility.',
        highlights: [
          'Returns smoothly to Threadline exterior view',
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
