/*
    clients.ts

    Building configuration for the Clients & Portal Operations Center.

    Responsibilities

    - Map the parabolic arch gateway landmark to /clients, portal.lanzar.me,
      tickets.lanzar.me, and standalone it.lanzar.me plans
    - Host Stella as LANZAR's Primary Ambassador & Client Concierge
      (shared with LANZAR ID Complex)
    - Define all 5 interactive Operations Center stations
*/

import { LANZAR_CHARACTERS } from '../characters';
import type { BuildingConfig } from './types';

// =====================================
// Operations Center Config
// =====================================

export const CLIENTS_BUILDING: BuildingConfig = {
  id: 'clients',
  landmarkKey: 'operationsCenter',
  name: 'Clients & Portal',
  buildingName: 'Operations Center',
  shortLabel: 'CLIENTS',
  signageText: 'PORTAL',
  worldPosition: {
    lat: -42,
    lon: 22,
    yaw: 0.15,
    scale: 1.12,
    beaconHeight: 0.54
  },
  accentColor: '#38bdf8',
  status: 'OPERATIONS',
  character: LANZAR_CHARACTERS.stella,
  tagline: 'Client Portal, Guided Support & Local IT Access.',
  description:
    'Dedicated operations hub for the Customer Portal (locations, equipment registries, authorized users, Stripe billing) and guided 5-stage Support Tickets, with quick access to standalone Boston-to-Worcester local IT support (HomeNet Hudson at it.lanzar.me).',
  highlights: [
    'Client Portal — locations, equipment & billing',
    'Support Tickets — Managed IT, Web & Threadline intake',
    'Local IT support via HomeNet Hudson (it.lanzar.me)'
  ],
  hasInterior: true,
  enterLabel: 'Enter Operations Center →',
  primaryAction: {
    label: 'Open Client Portal',
    href: 'https://portal.lanzar.me',
    external: true
  },
  interior: {
    roomTitle: 'OPERATIONS HALL',
    roomSubtitle: 'OPERATIONS CENTER // PORTAL, SUPPORT & LOCAL IT',
    objects: [
      {
        id: 'clients-portal',
        name: 'Client Portal Board',
        shortLabel: 'Portal',
        category: 'station',
        position: [-2.65, 0, -2.05],
        cameraOffset: [1.35, 1.56, 2.35],
        accentColor: '#38bdf8',
        subtitle: 'PORTAL.LANZAR.ME // ORGANIZATION HUB',
        description:
          'Unified account dashboard covering Organization details, Active Services, Multi-Location directory, Equipment Registry (Model, S/N, status), Authorized Users, Stripe billing, and app launcher.',
        highlights: [
          'Locations, equipment registry & authorized users',
          'Stripe billing & customer billing portal',
          'Secured by LANZAR ID TOTP MFA'
        ],
        cta: {
          label: 'Explore Client Portal',
          action: 'open-clients-portal'
        }
      },
      {
        id: 'clients-support',
        name: 'Support Ticket Desk',
        shortLabel: 'Support',
        category: 'terminal',
        position: [0, 0, -2.35],
        cameraOffset: [0.0, 1.62, 2.75],
        accentColor: '#14b8a6',
        subtitle: 'TICKETS.LANZAR.ME // 5-STAGE INTAKE',
        description:
          'Guided 5-stage diagnostic ticket workflow for Managed IT Support, Web Services, and Threadline App Support with location- and asset-filtered question trees.',
        highlights: [
          'Managed IT, Web Services & Threadline scopes',
          'Location- & asset-filtered diagnostic questions',
          'Single sign-in via LANZAR ID'
        ],
        cta: {
          label: 'Inspect Support Intake',
          action: 'open-clients-support'
        }
      },
      {
        id: 'clients-it-plans',
        name: 'Local IT Support (HomeNet Hudson)',
        shortLabel: 'Local IT',
        category: 'pricing',
        position: [2.95, 0, -1.75],
        cameraOffset: [-1.45, 1.56, 2.35],
        accentColor: '#f5c444',
        subtitle: 'HOMENET HUDSON // IT.LANZAR.ME',
        description:
          'Standalone Boston-to-Worcester local IT support operated independently as HomeNet Hudson at it.lanzar.me ($49 / $250 / $500 monthly plans and $150/hr one-time help).',
        highlights: [
          'Homeowner $49/mo · Small Business $250/mo',
          'Full Admin $500/mo · One-Time $150/hr',
          'Operated independently at it.lanzar.me'
        ],
        cta: {
          label: 'View Local IT Plans',
          action: 'open-clients-it-plans'
        }
      },
      {
        id: 'clients-stella',
        name: 'Stella — LANZAR Primary Ambassador',
        shortLabel: 'Stella',
        category: 'character',
        position: [1.05, 0, 0.78],
        cameraOffset: [-1.15, 1.48, 2.05],
        accentColor: '#ef4444',
        subtitle: 'PRIMARY AMBASSADOR // CLIENT RELATIONS',
        description:
          'Stella is LANZAR’s primary ambassador and client-relations concierge — welcoming you to the Operations Center and guiding you across the Client Portal, 5-stage Support Tickets, and standalone HomeNet Hudson local IT support.',
        highlights: [
          'Role: Primary Ambassador & Client Concierge',
          'Locations: Operations Center & LANZAR ID',
          'Signature: Polka-Dot Dress & STELLA Rocket Badge'
        ],
        characterConceptReady: true,
        dialogues: [
          'Welcome to the Operations Center! I’m Stella — your guide to everything client support and account access at LANZAR.',
          'Head to the Client Portal Board to manage organization locations, equipment registries, authorized users, and billing.',
          'Need hands-on help? Start a guided 5-stage ticket at the Support Desk, or visit the alcove for standalone HomeNet Hudson local IT plans.'
        ],
        cta: {
          label: 'Next Note',
          action: 'next-dialogue'
        }
      },
      {
        id: 'clients-exit',
        name: 'Operations Airlock Exit',
        shortLabel: 'Exit',
        category: 'exit',
        position: [-3.55, 0, 2.55],
        cameraOffset: [1.65, 1.55, -1.85],
        accentColor: '#38bdf8',
        subtitle: 'RETURN TO COMPLEX EXTERIOR',
        description:
          'Step back outside onto the Operations Center gateway to orbit the planet or visit another LANZAR facility.',
        highlights: [
          'Returns smoothly to Operations Center exterior',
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
