/*
    lanzar-id.ts

    Building configuration for the LANZAR ID Authentication & Identity Complex.

    Responsibilities

    - Map the retro launchpad gantry landmark to LANZAR ID commercial identity platform
    - Attach Stella as Identity & Developer Concierge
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
  buildingName: 'LANZAR ID — Auth & Identity Complex',
  shortLabel: 'LANZAR ID',
  signageText: 'LANZAR ID',
  worldPosition: {
    lat: -8,
    lon: 56,
    yaw: 0.4,
    scale: 1.1,
    beaconHeight: 0.7
  },
  accentColor: '#f5c444',
  status: 'OIDC + PKCE • COMMERCIAL PREP',
  tagline: 'Multi-Tenant Authentication Infrastructure.',
  description:
    'Standards-compliant OpenID Connect authentication service for external developers and LANZAR apps. Planned Launch ($29.99/mo), Growth ($99.99/mo), and Scale ($299.99/mo) tiers are prepared for evaluation — live billing is not yet activated and paid Stripe checkout remains gated.',
  highlights: [
    'Multi-tenant OIDC & automated RS256 JWKS rotation',
    'Enforced PKCE S256 & refresh-token replay protection',
    'Built-in RFC 6238 TOTP MFA & Developer Console'
  ],
  hasInterior: false,
  character: LANZAR_CHARACTERS.stella,
  primaryAction: {
    label: 'Open LANZAR ID',
    href: 'https://auth.lanzar.me',
    external: true
  }
};
