/*
    hq.ts

    Building configuration for LANZAR Headquarters (Googie Tower).

    Responsibilities

    - Map the iconic Googie saucer spire landmark to Our Story (/about/)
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
    'Veteran-owned technology company built around a simple premise: there is always a person on the other side of the screen.',
  highlights: [
    'Founded by Jon Scott in Massachusetts',
    'Mid-century optimism, modern engineering',
    'Zero corporate bloat'
  ],
  hasInterior: false,
  character: LANZAR_CHARACTERS.mina,
  primaryAction: {
    label: 'Read Our Story',
    href: '/about/',
    external: false
  }
};
