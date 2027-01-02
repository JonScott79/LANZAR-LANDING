/*
    index.ts

    Centralized building registry for LANZAR Mothership.

    Responsibilities

    - Aggregate all per-building configuration modules
    - Filter unfinished products behind centralized feature flags
    - Provide lookup helpers shared by 3D scenes, HUD, and navigation
*/

import { FEATURE_FLAGS } from '../features';
import type { BuildingConfig } from './types';
import { HQ_BUILDING } from './hq';
import { WEB_STUDIO_BUILDING } from './web-studio';
import { PYTHOS_BUILDING } from './pythos';
import { THREADLINE_BUILDING } from './threadline';
import { LANZAR_ID_BUILDING } from './lanzar-id';
import { CLIENTS_BUILDING } from './clients';
import { LABS_BUILDING } from './labs';
import { COFFEE_BUILDING } from './coffee';
import { ATOM_BUILDING } from './atom';
import { getAllCharacters } from '../characters';
import { PRODUCT_REGISTRY, validateProductRegistry } from '../products';

// =====================================
// Registry
// =====================================

export const ALL_BUILDINGS: BuildingConfig[] = [
  PYTHOS_BUILDING,
  WEB_STUDIO_BUILDING,
  HQ_BUILDING,
  THREADLINE_BUILDING,
  LANZAR_ID_BUILDING,
  CLIENTS_BUILDING,
  LABS_BUILDING,
  COFFEE_BUILDING,
  ...(import.meta.env.VITE_ENABLE_ATOM === 'true' ? [ATOM_BUILDING] : [])
];

// Validate Product Registry references & zero-leak invariants during development
if (import.meta.env.DEV) {
  const issues = validateProductRegistry(
    PRODUCT_REGISTRY,
    ALL_BUILDINGS.map((b) => b.id),
    getAllCharacters().map((c) => c.id)
  );
  for (const issue of issues) {
    const logger = issue.severity === 'error' ? console.error : console.warn;
    logger(`[ProductRegistry:${issue.rule}] (${issue.productId}) ${issue.message}`);
  }
}

export { LANZAR_CHARACTERS, getAllCharacters, getCharacterById } from '../characters';
export type {
  BuildingConfig,
  InteriorActionKey,
  InteriorObjectConfig,
  ExplorationLevel
} from './types';

// =====================================
// Helpers
// =====================================

export function isBuildingEnabled(building: BuildingConfig): boolean {
  if (!building.featureFlag) return true;
  return FEATURE_FLAGS[building.featureFlag];
}

export function getVisibleBuildings(): BuildingConfig[] {
  return ALL_BUILDINGS.filter(isBuildingEnabled);
}

export function getBuildingById(id: string | null): BuildingConfig | null {
  if (!id) return null;
  return ALL_BUILDINGS.find((b) => b.id === id && isBuildingEnabled(b)) ?? null;
}

export function isLegacyStaticHref(_href: string): boolean {
  return false;
}
