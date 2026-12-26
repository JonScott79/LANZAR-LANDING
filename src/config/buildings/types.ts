/*
    types.ts

    Central TypeScript definitions for the LANZAR 3-level building system.

    Responsibilities

    - Define ExplorationLevel state machine stages (world, exterior, interior)
    - Define BuildingConfig and InteriorObjectConfig schemas
    - Share LandmarkKey across architecture and config modules
*/

import type { FeatureFlagKey } from '../features';
import type { CharacterProfile } from '../characters';
import type { LandmarkKey } from '../../components/orbital/types';

// =====================================
// Exploration Levels
// =====================================

export type ExplorationLevel = 'world' | 'exterior' | 'interior';

// =====================================
// Interior Object Schema
// =====================================

export type InteriorObjectCTA =
  | {
      label: string;
      href: string;
      external: boolean;
    }
  | {
      label: string;
      action: 'exit-interior' | 'next-dialogue';
    };

export interface InteriorObjectConfig {
  id: string;
  name: string;
  shortLabel: string;
  category: 'character' | 'terminal' | 'display' | 'station' | 'desk' | 'exit';
  position: [number, number, number];
  cameraOffset: [number, number, number];
  accentColor: string;
  subtitle: string;
  description: string;
  highlights: string[];
  dialogues?: string[];
  cta?: InteriorObjectCTA;
}

// =====================================
// Character Schema
// =====================================

export type BuildingCharacterConfig = Pick<
  CharacterProfile,
  'id' | 'name' | 'role' | 'portraitUrl' | 'exteriorGreeting'
>;

// =====================================
// Building Schema
// =====================================

export interface BuildingConfig {
  id: string;
  landmarkKey: LandmarkKey;
  name: string;
  buildingName: string;
  shortLabel: string;
  signageText: string;
  worldPosition: {
    lat: number;
    lon: number;
    yaw?: number;
    scale?: number;
    beaconHeight: number;
  };
  accentColor: string;
  status: string;
  tagline: string;
  description: string;
  highlights: string[];
  featured?: boolean;
  hasInterior: boolean;
  primaryAction: {
    label: string;
    href: string;
    external: boolean;
  };
  character?: BuildingCharacterConfig;
  interior?: {
    roomTitle: string;
    roomSubtitle: string;
    objects: InteriorObjectConfig[];
  };
  featureFlag?: FeatureFlagKey;
}
