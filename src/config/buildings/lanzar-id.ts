/*
    lanzar-id.ts

    Building configuration for the LANZAR ID Complex (Identity & Authentication Facility).

    Responsibilities

    - Map the cobalt/cream/red/gold Identity Complex landmark to /id
    - Attach Stella as Primary Ambassador & Identity Concierge (shared with Operations Center)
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
    lat: -6,
    lon: 74,
    yaw: 0.35,
    scale: 1.1,
    beaconHeight: 0.7
  },
  accentColor: '#22d3ee',
  status: 'OIDC + PKCE • LIVE',
  tagline: 'Multi-Tenant Authentication Infrastructure.',
  description:
    'Standards-compliant OpenID Connect authentication service for external developers and LANZAR apps. Step inside the Identity Atrium to explore Auth Server, self-service developer onboarding, live commercial pricing ($0 to start), OIDC docs, My LANZAR, and verified security controls.',
  highlights: [
    'Multi-tenant OIDC & live RS256 JWKS endpoint',
    'Enforced PKCE S256 & server-enforced session revocation',
    'Universal RFC 6238 TOTP MFA & self-service Developer Console'
  ],
  hasInterior: true,
  enterLabel: 'Enter ID Complex →',
  character: LANZAR_CHARACTERS.stella,
  primaryAction: {
    label: 'Create Free Auth Server',
    href: 'https://auth.lanzar.me/?view=account&mode=signup&plan=developer',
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
        position: [-2.55, 0, -1.95],
        cameraOffset: [1.95, 1.65, 2.45],
        accentColor: '#38bdf8',
        subtitle: 'CENTRAL AUTH INFRASTRUCTURE // OIDC',
        description:
          'Centralized multi-tenant authentication authority connecting LANZAR apps and external developer applications with clear separation between Auth Server, My LANZAR, and Developer Gateway.',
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
          'Connect external applications using any standard OpenID Connect library — no proprietary SDK required.',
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
        position: [2.55, 0, -1.85],
        cameraOffset: [-1.95, 1.65, 2.45],
        accentColor: '#f5c444',
        subtitle: 'LIVE COMMERCIAL PRICING // START FREE',
        description:
          'Five-tier commercial pricing matrix (Developer $0/mo through Enterprise Custom) with live self-service Stripe Checkout and Customer Portal billing.',
        highlights: [
          'Developer $0 · Launch $29.99 · Growth $99.99',
          'Scale $299.99 · Enterprise Custom',
          'No credit card required to start free'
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
        position: [-3.25, 0, 0.35],
        cameraOffset: [2.15, 1.62, 1.35],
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
        position: [3.25, 0, 0.35],
        cameraOffset: [-2.15, 1.62, 1.35],
        accentColor: '#f46b45',
        subtitle: 'UNIFIED USER ACCOUNT // AUTH.LANZAR.ME/ACCOUNT',
        description:
          'The user-facing account hub for personal profile, universal RFC 6238 TOTP MFA, recovery codes, per-device session revocation, Dispatch updates, and connected app shortcuts.',
        highlights: [
          'Profile, TOTP MFA & 8 recovery codes',
          'Device sessions & Sign Out Everywhere',
          'Direct launch to Portal, Pythos, Tickets & Threadline'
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
        position: [2.25, 0, 2.15],
        cameraOffset: [-1.75, 1.62, -2.05],
        accentColor: '#ef4444',
        subtitle: 'VERIFIED CONTROLS // ZERO UNENFORCED BOUNDARIES',
        description:
          'Server-enforced security architecture covering PKCE S256, 60-second single-use codes, RS256 JWKS, AES-256-GCM TOTP encryption, constant-time replay defense, and three-tier session revocation.',
        highlights: [
          'AES-256-GCM encrypted TOTP secrets & SHA-256 recovery hashes',
          'Constant-time TOTP checks & 90s step replay defense',
          'Transparent security scope — no unverified certifications'
        ],
        cta: {
          label: 'Open Security Terminal',
          action: 'open-id-security'
        }
      },
      {
        id: 'stella-podium',
        name: 'Stella — LANZAR ID Ambassador',
        shortLabel: 'Stella',
        category: 'character',
        position: [-1.35, 0, 0.95],
        cameraOffset: [1.35, 1.48, 2.05],
        accentColor: '#ef4444',
        subtitle: 'CUSTOMER RELATIONS & PRIMARY AMBASSADOR',
        description:
          'Stella leads Customer Relations across LANZAR here in the Identity Atrium — guiding you through Auth Server, OIDC documentation, My LANZAR, and Security.',
        highlights: [
          'Role: Customer Relations & Primary Ambassador',
          'Home: LANZAR ID Complex & Operations Center',
          'Signature: Polka-Dot Dress & STELLA Rocket Badge'
        ],
        characterConceptReady: true,
        dialogues: [
          'Welcome to the LANZAR ID Complex! Ready to wire secure multi-tenant authentication into your app?',
          'Explore Auth Server Central for our three-layer identity architecture, or inspect live OIDC discovery and JWKS metadata in OIDC Docs.',
          'Looking for personal security settings? Visit My LANZAR to see how profiles, TOTP MFA, and device sessions come together.'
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
        position: [-3.85, 0, 2.85],
        cameraOffset: [1.95, 1.55, -1.85],
        accentColor: '#38bdf8',
        subtitle: 'RETURN TO COMPLEX EXTERIOR',
        description:
          'Step back outside onto the Identity Complex launchpad to orbit the planet or visit another LANZAR facility.',
        highlights: [
          'Returns smoothly to LANZAR ID exterior view',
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
