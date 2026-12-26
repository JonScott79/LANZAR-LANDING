/*
    ecosystem.ts

    Compatibility barrel re-exporting from the modular building registry.

    Responsibilities

    - Maintain a single source of truth without duplicating destination data
*/

export {
  ALL_BUILDINGS,
  isBuildingEnabled,
  getVisibleBuildings,
  getBuildingById,
  isLegacyStaticHref
} from './buildings';

export type {
  BuildingConfig,
  InteriorObjectConfig,
  ExplorationLevel
} from './buildings';
