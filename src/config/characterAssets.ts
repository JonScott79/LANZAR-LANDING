/*
    characterAssets.ts

    Centralized 3D glTF/GLB asset manifest for all six LANZAR cast members.

    Responsibilities

    - Track GLB URLs (hero interior + lightweight planetary LOD), scales, and y-offsets
    - Document standardized animation clips, prop sockets, facial morph targets, and budgets
    - Gate runtime GLB rendering behind conceptApproved + modelReady flags so unfinished
      characters safely stay on their Coming Soon brass medallions
*/

import type { CharacterId } from './characters';

// =====================================
// Types
// =====================================

export type CharacterClipName = 'Idle' | 'Greet' | 'Talk' | 'Gesture' | 'Walk';

export interface CharacterAssetConfig {
  id: CharacterId;
  glbUrl: string | null;
  lodUrl: string | null;
  interiorScale: number;
  exteriorScale: number;
  yOffset: number;
  clips: CharacterClipName[];
  propSockets: string[];
  morphTargets: string[];
  conceptApproved: boolean;
  modelReady: boolean;
  polyBudget: {
    heroMaxTris: number;
    lodMaxTris: number;
  };
}

// =====================================
// Standardized Shared Specs
// =====================================

const STANDARD_CLIPS: CharacterClipName[] = ['Idle', 'Greet', 'Talk', 'Gesture'];
const STANDARD_MORPHS = ['blink', 'smile', 'talk_open', 'brow_up', 'wink'];
const STANDARD_SOCKETS = [
  'PropSocket_LeftHand',
  'PropSocket_RightHand',
  'PropSocket_Head',
  'PropSocket_Back'
];

// =====================================
// Character Asset Registry
// =====================================

export const CHARACTER_ASSETS: Record<CharacterId, CharacterAssetConfig> = {
  pythos: {
    id: 'pythos',
    glbUrl: '/assets/models/characters/pythos-hero.glb?v=2',
    lodUrl: '/assets/models/characters/pythos-lod.glb?v=2',
    interiorScale: 1.38,
    exteriorScale: 0.25,
    yOffset: 0,
    clips: STANDARD_CLIPS,
    propSockets: STANDARD_SOCKETS,
    morphTargets: STANDARD_MORPHS,
    conceptApproved: true,
    modelReady: true,
    polyBudget: { heroMaxTris: 22000, lodMaxTris: 4000 }
  },
  mina: {
    id: 'mina',
    glbUrl: '/assets/models/characters/mina-hero.glb?v=2',
    lodUrl: '/assets/models/characters/mina-lod.glb?v=2',
    interiorScale: 1.32,
    exteriorScale: 0.24,
    yOffset: 0,
    clips: STANDARD_CLIPS,
    propSockets: STANDARD_SOCKETS,
    morphTargets: STANDARD_MORPHS,
    conceptApproved: true,
    modelReady: true,
    polyBudget: { heroMaxTris: 22000, lodMaxTris: 4000 }
  },
  stella: {
    id: 'stella',
    glbUrl: '/assets/models/characters/stella-hero.glb?v=2',
    lodUrl: '/assets/models/characters/stella-lod.glb?v=2',
    interiorScale: 1.32,
    exteriorScale: 0.24,
    yOffset: 0,
    clips: STANDARD_CLIPS,
    propSockets: STANDARD_SOCKETS,
    morphTargets: STANDARD_MORPHS,
    conceptApproved: true,
    modelReady: true,
    polyBudget: { heroMaxTris: 22000, lodMaxTris: 4000 }
  },
  penny: {
    id: 'penny',
    glbUrl: '/assets/models/characters/penny-hero.glb?v=2',
    lodUrl: '/assets/models/characters/penny-lod.glb?v=2',
    interiorScale: 1.32,
    exteriorScale: 0.24,
    yOffset: 0,
    clips: STANDARD_CLIPS,
    propSockets: STANDARD_SOCKETS,
    morphTargets: STANDARD_MORPHS,
    conceptApproved: true,
    modelReady: true,
    polyBudget: { heroMaxTris: 22000, lodMaxTris: 4000 }
  },
  pete: {
    id: 'pete',
    glbUrl: '/assets/models/characters/pete-hero.glb?v=2',
    lodUrl: '/assets/models/characters/pete-lod.glb?v=2',
    interiorScale: 1.36,
    exteriorScale: 0.24,
    yOffset: 0,
    clips: STANDARD_CLIPS,
    propSockets: STANDARD_SOCKETS,
    morphTargets: STANDARD_MORPHS,
    conceptApproved: true,
    modelReady: true,
    polyBudget: { heroMaxTris: 22000, lodMaxTris: 4000 }
  },
  rusty: {
    id: 'rusty',
    glbUrl: '/assets/models/characters/rusty-hero.glb?v=2',
    lodUrl: '/assets/models/characters/rusty-lod.glb?v=2',
    interiorScale: 1.3,
    exteriorScale: 0.24,
    yOffset: 0,
    clips: [...STANDARD_CLIPS, 'Walk'],
    propSockets: STANDARD_SOCKETS,
    morphTargets: STANDARD_MORPHS,
    conceptApproved: true,
    modelReady: true,
    polyBudget: { heroMaxTris: 22000, lodMaxTris: 4000 }
  },
  'coffee-cop': {
    id: 'coffee-cop',
    glbUrl: '/assets/models/characters/coffee-cop-hero.glb?v=1',
    lodUrl: '/assets/models/characters/coffee-cop-lod.glb?v=1',
    interiorScale: 1.48,
    exteriorScale: 0.28,
    yOffset: 0,
    clips: STANDARD_CLIPS,
    propSockets: STANDARD_SOCKETS,
    morphTargets: STANDARD_MORPHS,
    conceptApproved: true,
    modelReady: true,
    polyBudget: { heroMaxTris: 28000, lodMaxTris: 4500 }
  }
};

export function getCharacterAsset(id: CharacterId): CharacterAssetConfig {
  return CHARACTER_ASSETS[id];
}
