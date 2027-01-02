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

export type InteriorActionKey =
  | 'exit-interior'
  | 'next-dialogue'
  | 'open-hq-story'
  | 'open-hq-blog'
  | 'open-hq-contact'
  | 'open-hq-privacy'
  | 'open-hq-terms'
  | 'open-pythos-terminal'
  | 'open-pythos-equations'
  | 'open-pythos-physics'
  | 'open-pythos-research'
  | 'open-web-capabilities'
  | 'open-web-portfolio'
  | 'open-web-pricing'
  | 'open-web-brief'
  | 'open-web-meet-jon'
  | 'open-web-consultation'
  | 'open-id-auth-server'
  | 'open-id-developers'
  | 'open-id-pricing'
  | 'open-id-docs'
  | 'open-id-my-account'
  | 'open-id-security'
  | 'open-threadline-engine'
  | 'open-threadline-cases'
  | 'open-threadline-launch'
  | 'open-clients-portal'
  | 'open-clients-support'
  | 'open-clients-it-plans'
  | 'open-labs-ai'
  | 'open-labs-thermopredict'
  | 'open-coffee-patrol-map'
  | 'open-coffee-coffeenomics'
  | 'open-coffee-rankings';

export type InteriorObjectCTA =
  | {
      label: string;
      href: string;
      external: boolean;
    }
  | {
      label: string;
      action: InteriorActionKey;
    };

export interface InteriorObjectConfig {
  id: string;
  name: string;
  shortLabel: string;
  category:
    | 'character'
    | 'terminal'
    | 'display'
    | 'station'
    | 'desk'
    | 'archive'
    | 'broadcast'
    | 'contact'
    | 'compliance'
    | 'gallery'
    | 'pricing'
    | 'brief'
    | 'founder'
    | 'consult'
    | 'identity'
    | 'security'
    | 'research'
    | 'exit';
  position: [number, number, number];
  cameraOffset: [number, number, number];
  accentColor: string;
  subtitle: string;
  description: string;
  highlights: string[];
  dialogues?: string[];
  /** True when a finalized 3D character figurine is wired; false renders an ambassador anchor slot */
  characterConceptReady?: boolean;
  /** Optional visitor-facing label when a character station is Coming Soon */
  comingSoonLabel?: string;
  /** When true, hide from the bottom station dock (e.g. exit door already rendered in 3D & header) */
  hideFromDock?: boolean;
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
  /** Optional custom button label for entering the building interior */
  enterLabel?: string;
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
