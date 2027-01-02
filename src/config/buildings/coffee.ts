/*
    coffee.ts

    Building configuration for the Stir My Coffee™ Coffee Police Precinct (8th landmark).

    Responsibilities

    - Map the Atomic Age police precinct landmark on Northern Espresso Roast Island to /coffee
    - Attach Coffee Cop as Stir My Coffee's dedicated mascot & precinct liaison
      (Product Mascot Rule: products with their own mascot use that mascot!)
    - Define all 5 interactive Patrol Precinct stations (Patrol Map, Coffeenomics,
      Patrol Rankings, Coffee Cop Desk, and Precinct Doorway Exit)
*/

import { LANZAR_CHARACTERS } from '../characters';
import type { BuildingConfig } from './types';

// =====================================
// Coffee Police Precinct Config
// =====================================

export const COFFEE_BUILDING: BuildingConfig = {
  id: 'coffee',
  landmarkKey: 'coffeeStation',
  name: 'Stir My Coffee™',
  buildingName: 'Coffee Police Precinct',
  shortLabel: 'COFFEE PD',
  signageText: 'COFFEE PD',
  worldPosition: {
    lat: 48,
    lon: 74,
    yaw: 0.25,
    scale: 1.12,
    beaconHeight: 0.68
  },
  accentColor: '#f59e0b',
  status: 'LIVE • 19,000+ SHOPS',
  tagline: "Don't enable bad coffee. Rate it.",
  description:
    'Massachusetts-built community coffee accountability headquarters tracking 19,000+ nationwide coffee shop locations. Step inside the Coffee Police Precinct with Coffee Cop to explore the Patrol Map, Coffeenomics records, and Patrol Rankings.',
  highlights: [
    '19,000+ coffee shop locations nationwide',
    'Patrol Map, Coffeenomics & Patrol Rankings',
    'Android/Capacitor app & QCC Student of the Month (April 2026)'
  ],
  hasInterior: true,
  enterLabel: 'Enter Coffee Precinct →',
  character: LANZAR_CHARACTERS['coffee-cop'],
  primaryAction: {
    label: 'Launch Stir My Coffee™',
    href: 'https://stirmycoffee.com',
    external: true
  },
  interior: {
    roomTitle: 'PATROL PRECINCT',
    roomSubtitle: 'COFFEE POLICE HEADQUARTERS // STIR MY COFFEE™',
    objects: [
      {
        id: 'coffee-dispatch',
        name: 'Patrol Map Dispatch Board',
        shortLabel: 'Patrol Map',
        category: 'display',
        position: [-2.55, 0, -1.95],
        cameraOffset: [1.4, 1.56, 2.35],
        accentColor: '#f59e0b',
        subtitle: 'STIRMYCOFFEE.COM/MAP // 19,000+ LOCATIONS',
        description:
          'Interactive nationwide coffee patrol map tracking speed, order accuracy, and real customer accountability ratings across more than 19,000 coffee shop locations — no account required.',
        highlights: [
          'Live nationwide location lookup (zero tracking stored)',
          'Speed, order accuracy & real customer ratings',
          'Join the Penguin Patrol right from your browser or Android'
        ],
        cta: {
          label: 'Inspect Patrol Map',
          action: 'open-coffee-patrol-map'
        }
      },
      {
        id: 'coffee-records',
        name: 'Coffeenomics Records Vault',
        shortLabel: 'Coffeenomics',
        category: 'archive',
        position: [0, 0, -2.35],
        cameraOffset: [0.0, 0.55, 4.25],
        accentColor: '#38bdf8',
        subtitle: 'PATROL RECORDS & ACCOUNTABILITY DATA',
        description:
          'Track patterns behind great and disappointing cups across chains and local shops — rewarding quality, speed, and consistency one vote at a time.',
        highlights: [
          'Patrol Records & Coffeenomics breakdown',
          'Community-powered votes (the only data collected)',
          'Built independently in Massachusetts'
        ],
        cta: {
          label: 'Inspect Coffeenomics',
          action: 'open-coffee-coffeenomics'
        }
      },
      {
        id: 'coffee-rankings',
        name: 'Patrol Rankings & My Record',
        shortLabel: 'Rankings',
        category: 'station',
        position: [2.65, 0, -1.9],
        cameraOffset: [-1.45, 1.56, 2.35],
        accentColor: '#f46b45',
        subtitle: 'COFFEE SCOUT RANKS & PRESS',
        description:
          'See top Coffee Scouts, track your personal My Record patrol history, and read the Quinsigamond Community College April 2026 Student of the Month spotlight.',
        highlights: [
          'Earn Coffee Scout ranks in the Penguin Patrol',
          'Android / Capacitor app & sticker packs',
          'QCC Student of the Month feature (April 2026)'
        ],
        cta: {
          label: 'View Rankings & Press',
          action: 'open-coffee-rankings'
        }
      },
      {
        id: 'coffee-cop-podium',
        name: 'Coffee Cop — Precinct Liaison',
        shortLabel: 'Coffee Cop',
        category: 'character',
        position: [-1.5, 0, 0.92],
        cameraOffset: [1.02, 1.08, 2.05],
        accentColor: '#f59e0b',
        subtitle: 'STIR MY COFFEE™ MASCOT & LIAISON',
        description:
          'Official mascot and Coffee Police liaison for Stir My Coffee™ — keeping watch over 19,000+ nationwide coffee shops so nobody settles for a watered-down cup.',
        highlights: [
          'Role: Coffee Police Liaison (Product Mascot)',
          'Home: Coffee Police Precinct',
          'Signature: Peaked Officer Cap, Bean Shield & Steaming Cup'
        ],
        characterConceptReady: true,
        dialogues: [
          "Freeze! Don't enable bad coffee — rate it! Welcome to the Coffee Police Precinct.",
          'Check the Patrol Map Dispatch Board to track speed and accuracy across 19,000+ shops nationwide.',
          'Remember: the only data we collect is your vote. No account required to join the Penguin Patrol!'
        ],
        cta: {
          label: 'Next Briefing',
          action: 'next-dialogue'
        }
      },
      {
        id: 'coffee-exit',
        name: 'Precinct Doorway Exit',
        shortLabel: 'Exit',
        category: 'exit',
        position: [3.65, 0, 2.45],
        cameraOffset: [-1.65, 1.55, -1.85],
        accentColor: '#f59e0b',
        subtitle: 'RETURN TO PRECINCT EXTERIOR',
        description:
          'Step back outside onto Espresso Roast Island to orbit the planet or visit another LANZAR facility.',
        highlights: [
          'Returns smoothly to Coffee Police Precinct exterior view',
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
