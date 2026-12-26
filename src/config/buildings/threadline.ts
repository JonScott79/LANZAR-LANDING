/*
    threadline.ts

    Building configuration for the Threadline Communications Facility.

    Responsibilities

    - Map the rotating radar station landmark to threadline.lanzar.me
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
    lat: 16,
    lon: 74,
    yaw: 0,
    scale: 1.08,
    beaconHeight: 0.68
  },
  accentColor: '#38bdf8',
  status: 'ACTIVE DEVELOPMENT',
  tagline: 'Every Conversation Has a Timeline.',
  description:
    'Offline-first communication intelligence and chronological timeline engine powered by SQLite WAL and FTS5.',
  highlights: [
    'Forensic timeline reconstruction',
    'Local-first offline architecture',
    'High-speed full-text search'
  ],
  hasInterior: false,
  character: LANZAR_CHARACTERS.pete,
  primaryAction: {
    label: 'Launch Threadline',
    href: 'https://threadline.lanzar.me',
    external: true
  }
};
