/*
    types.ts

    Shared runtime types bridging the 3D Atomic Age planet and HTML/SVG HUD.

    Responsibilities

    - Define landmark keys matching PlanetArchitecture structures
    - Define projected screen-space coordinates for live landmark callouts
*/

// =====================================
// Landmark Types
// =====================================

export type LandmarkKey =
  | 'googieTower'
  | 'observatory'
  | 'radarStation'
  | 'marketingComplex'
  | 'launchFacility'
  | 'designStudio'
  | 'operationsCenter'
  | 'labsFacility'
  | 'coffeeStation';

export interface ProjectedLandmark {
  id: string;
  x: number;
  y: number;
  /** True when the landmark is on the camera-facing hemisphere */
  frontFacing: boolean;
  /** Smooth horizon fade factor [0..1] */
  visibility: number;
}

export type ProjectedLandmarkMap = Record<string, ProjectedLandmark>;
