/*
    clients.ts

    Building configuration for the Clients & Portal Operations Center.

    Responsibilities

    - Map the parabolic arch gateway landmark to portal.lanzar.me
*/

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
    lat: -22,
    lon: 12,
    yaw: 0.22,
    scale: 1.12,
    beaconHeight: 0.54
  },
  accentColor: '#38bdf8',
  status: 'MISSION CONTROL',
  tagline: 'Client Portal, Support & Managed IT.',
  description:
    'Dedicated operations hub uniting the Customer Portal (locations, equipment registries, authorized users, Stripe billing), 5-stage diagnostic Support Tickets, and Managed IT plans ($49 / $250 / $500 monthly plus $150/hr one-time).',
  highlights: [
    'Client Portal — locations, equipment & billing',
    'Support Tickets — Managed IT, Web & Threadline intake',
    'Managed IT plans ($49 / $250 / $500) & $150/hr one-time'
  ],
  hasInterior: false,
  primaryAction: {
    label: 'Open Client Portal',
    href: 'https://portal.lanzar.me',
    external: true
  }
};
