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
  tagline: 'Active Builds & Client Dashboard.',
  description:
    'Dedicated client workspace for active builds, deployments, updates, and project communications across LANZAR engagements.',
  highlights: [
    'Active project dashboards',
    'Centralized LANZAR ID login',
    'Direct support channels'
  ],
  hasInterior: false,
  primaryAction: {
    label: 'Open Client Portal',
    href: 'https://portal.lanzar.me',
    external: true
  }
};
