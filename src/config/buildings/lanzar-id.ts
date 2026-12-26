/*
    lanzar-id.ts

    Building configuration for the LANZAR ID Complex (Identity & Authentication Facility).

    Responsibilities

    - Map the cobalt/cream/red/gold Identity Complex landmark to /id
    - Attach Stella exclusively as Identity & Developer Concierge
    - Define all 8 interactive Identity Atrium stations
*/

import { LANZAR_CHARACTERS } from '../characters';
import type { BuildingConfig } from './types';

// =====================================
// LANZAR ID Config
// =====================================

export const LANZAR_ID_BUILDING: BuildingConfig = {
  id: 'lanzar-id',
  landmarkKey: 'launchFacility',
  name: 'LANZAR ID',
  buildingName: 'LANZAR ID Complex',
  shortLabel: 'LANZAR ID',
  signageText: 'LANZAR ID',
  worldPosition: {
    lat: -8,
    lon: 56,
    yaw: 0.4,
    scale: 1.1,
    beaconHeight: 0.7
  },
  accentColor: '#38bdf8',
  status: 'OIDC + PKCE • COMMERCIAL PREP',
  tagline: 'Multi-Tenant Authentication Infrastructure.',
  description:
    'Standards-compliant OpenID Connect authentication service for external developers and LANZAR apps. Step inside the Identity Atrium to explore Auth Server, developer resources, planned commercial pricing (live billing pending activation), live OIDC docs, My LANZAR, and verified security controls.',
  highlights: [
    'Multi-tenant OIDC & live RS256 JWKS endpoint',
    'Enforced PKCE S256 & server-enforced session revocation',
    'Universal RFC 6238 TOTP MFA & My LANZAR account hub'
  ],
  hasInterior: true,
  enterLabel: 'Enter ID Complex →',
  character: LANZAR_CHARACTERS.stella,
  primaryAction: {
    label: 'Open LANZAR ID',
    href: 'https://auth.lanzar.me',
    external: true
  },
  interior: {
    roomTitle: 'IDENTITY ATRIUM',
    roomSubtitle: 'LANZAR ID COMPLEX // IDENTITY & AUTHENTICATION CORE',
    objects: [
      {
        id: 'auth-server-central',
        name: 'Auth Server Central',
        shortLabel: 'Auth Server',
        category: 'identity',
        position: [-2.45, 0, -1.95],
        cameraOffset: [1.95, 1.72, 2.5],
        accentColor: '#38bdf8',
        subtitle: 'CENTRAL AUTH INFRASTRUCTURE // OIDC',
        description:
          'Centralized multi-tenant authentication authority connecting LANZAR apps and external developer applications with clear separation between Auth Server, My LANZAR, and Developer Console.',
        highlights: [
          'Live issuer: https://auth.lanzar.me',
          'Multi-tenant tenant_id isolation',
          'Enforced PKCE S256 & RS256 token signing'
        ],
        cta: {
          label: 'Explore Auth Server',
          action: 'open-id-auth-server'
        }
      },
      {
        id: 'developer-gateway',
        name: 'Developer Gateway',
        shortLabel: 'Developers',
        category: 'terminal',
        position: [0, 0, -2.55],
        cameraOffset: [0.35, 1.82, 3.8],
        accentColor: '#14b8a6',
        subtitle: 'DEVELOPER ONBOARDING // OIDC CLIENT SETUP',
        description:
          'Verified integration steps and live metadata links for connecting external applications using standard OpenID Connect libraries — zero fabricated SDKs or hidden endpoints.',
        highlights: [
          'Live OIDC discovery & JWKS endpoints',
          'Strict allowlisted redirect URI registration',
          'Direct onboarding contact: jon@lanzar.me'
        ],
        cta: {
          label: 'Open Developer Gateway',
          action: 'open-id-developers'
        }
      },
      {
        id: 'identity-plans',
        name: 'Identity Plans Console',
        shortLabel: 'Pricing',
        category: 'pricing',
        position: [2.45, 0, -1.85],
        cameraOffset: [-1.95, 1.72, 2.45],
        accentColor: '#f5c444',
        subtitle: 'PLANNED COMMERCIAL PRICING // PENDING BILLING',
        description:
          'Planned five-tier commercial pricing matrix (Developer $0 through Enterprise Custom). Live subscription billing and paid checkout are pending activation.',
        highlights: [
          'Developer $0 · Launch $29.99 · Growth $99.99',
          'Scale $299.99 · Enterprise Custom',
          'Live billing not yet activated'
        ],
        cta: {
          label: 'View Identity Plans',
          action: 'open-id-pricing'
        }
      },
      {
        id: 'oidc-docs-terminal',
        name: 'OIDC Documentation Terminal',
        shortLabel: 'OIDC Docs',
        category: 'display',
        position: [-2.6, 0, 0.25],
        cameraOffset: [2.25, 1.72, 1.45],
        accentColor: '#38bdf8',
        subtitle: 'PROTOCOL REFERENCE // LIVE DISCOVERY',
        description:
          'Inspect exact live OpenID Connect endpoints, supported grants, PKCE S256 flow, signing algorithm (RS256), scopes, and claims published by auth-api.lanzar.me.',
        highlights: [
          '/oauth/authorize, /oauth/token, /oauth/userinfo',
          'JWKS URI: /.well-known/jwks.json',
          'authorization_code & refresh_token grants'
        ],
        cta: {
          label: 'Open OIDC Documentation',
          action: 'open-id-docs'
        }
      },
      {
        id: 'my-lanzar-portal',
        name: 'My LANZAR Account Hub',
        shortLabel: 'My LANZAR',
        category: 'station',
        position: [2.6, 0, 0.35],
        cameraOffset: [-2.25, 1.72, 1.4],
        accentColor: '#f46b45',
        subtitle: 'UNIFIED USER ACCOUNT // AUTH.LANZAR.ME/ACCOUNT',
        description:
          'The user-facing account hub for personal profile, universal RFC 6238 TOTP MFA, recovery codes, per-device session revocation, Dispatch updates, and connected app shortcuts.',
        highlights: [
          'Profile, TOTP MFA & 8 recovery codes',
          'Device sessions & Sign Out Everywhere',
          'Direct launch to Portal, Tickets & Threadline'
        ],
        cta: {
          label: 'Explore My LANZAR',
          action: 'open-id-my-account'
        }
      },
      {
        id: 'security-trust-terminal',
        name: 'Security & Trust Terminal',
        shortLabel: 'Security',
        category: 'security',
        position: [1.55, 0, 1.75],
        cameraOffset: [-1.45, 1.7, -2.2],
        accentColor: '#ef4444',
        subtitle: 'VERIFIED CONTROLS // ZERO UNENFORCED BOUNDARIES',
        description:
          'Server-enforced security architecture covering PKCE S256, 60-second single-use codes, RS256 JWKS, AES-256-GCM TOTP encryption, replay defense, and three-tier session revocation.',
        highlights: [
          'AES-256-GCM encrypted TOTP secrets & SHA-256 recovery hashes',
          '5-attempt / 10-min MFA lockout rate limiting',
          'No unverified compliance certifications claimed'
        ],
        cta: {
          label: 'Open Security Terminal',
          action: 'open-id-security'
        }
      },
      {
        id: 'stella-podium',
        name: 'Stella’s Ambassador Station',
        shortLabel: 'Stella Slot',
        category: 'character',
        position: [-1.25, 0, 0.85],
        cameraOffset: [1.3, 1.6, 2.05],
        accentColor: '#ef4444',
        subtitle: 'CHARACTER INTEGRATION SLOT // PENDING 3D CONCEPT',
        description:
          'Reserved ambassador station for Stella — cobalt-blue white polka-dot 1950s dress, white collar and gloves, red belt, red bow headband, and STELLA badge. Stella belongs exclusively to LANZAR ID; her finalized 3D figurine awaits approval of the permanent 3D concept library.',
        highlights: [
          'Placement & hover/click interaction hooks active',
          'Zero placeholder mannequin or portrait substitution',
          'Stella belongs exclusively to LANZAR ID'
        ],
        characterConceptReady: false,
        dialogues: [
          'Welcome to the LANZAR ID Complex! Let me show you how one unified identity connects every corner of the ecosystem.',
          'Stella’s 3D character figurine is gated on the permanent 3D concept library (Pythos master style anchor first).',
          'Inspect Auth Server Central for infrastructure, My LANZAR for user accounts, or the Developer Gateway for live OIDC discovery.'
        ],
        cta: {
          label: 'Next Note',
          action: 'next-dialogue'
        }
      },
      {
        id: 'id-exit',
        name: 'Security Airlock Exit',
        shortLabel: 'Exit',
        category: 'exit',
        position: [-2.15, 0, 1.85],
        cameraOffset: [1.9, 1.55, -1.9],
        accentColor: '#38bdf8',
        subtitle: 'RETURN TO COMPLEX EXTERIOR',
        description:
          'Step back outside onto the Identity Complex launchpad to orbit the planet or visit another LANZAR facility.',
        highlights: [
          'Returns smoothly to LANZAR ID exterior view',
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
