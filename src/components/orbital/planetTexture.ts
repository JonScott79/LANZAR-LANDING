/*
    planetTexture.ts

    Procedural Atomic Age stylized planet texture generator.

    Responsibilities

    - Generate crisp 2048x1024 color, bump, and roughness CanvasTextures
    - Paint teal/cerulean oceans and warm cream/coral/gold/sage continents
    - Export matching deterministic landmark coordinates so buildings sit on land
*/

import * as THREE from 'three';

// =====================================
// Types
// =====================================

export interface ContinentPatch {
  lat: number;
  lon: number;
  rx: number;
  ry: number;
  angle: number;
  color: string;
  plateauColor?: string;
}

export interface PlanetTextures {
  colorMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

// =====================================
// Stylized Continents & Landmarks
// =====================================

/**
 * Curated mid-century continents arranged so key Atomic Age landmarks frame
 * the planet nicely on both front and back hemispheres, with a bright teal
 * bay around lat 12, lon 24..60 bridged by the elevated monorail.
 */
const CONTINENTS: ContinentPatch[] = [
  // Primary Front-Left / Central Continent (Googie Tower + Civic Cluster)
  { lat: 14, lon: -14, rx: 36, ry: 24, angle: 0.25, color: '#f3e3c3', plateauColor: '#eab458' },
  { lat: 30, lon: -26, rx: 24, ry: 18, angle: -0.3, color: '#e68c5c', plateauColor: '#f5cfa0' },
  { lat: -6, lon: -42, rx: 24, ry: 16, angle: 0.4, color: '#82a77f', plateauColor: '#c4d49e' },

  // Front-Right Peninsula (Launch Facility + Radar Ridge)
  { lat: 10, lon: 68, rx: 30, ry: 22, angle: -0.18, color: '#f4e5c8', plateauColor: '#e9895b' },
  { lat: -14, lon: 52, rx: 26, ry: 18, angle: 0.35, color: '#eab658', plateauColor: '#f7e9cd' },

  // Southern Equatorial Continent (Mid-Century Arch & City)
  { lat: -30, lon: 8, rx: 34, ry: 20, angle: 0.12, color: '#e48556', plateauColor: '#f4c878' },
  { lat: -22, lon: -18, rx: 22, ry: 14, angle: -0.22, color: '#86ab82', plateauColor: '#f3e3c3' },

  // Northern Polar Cap / Observatory Highland
  { lat: 56, lon: 14, rx: 46, ry: 18, angle: 0.08, color: '#fbf4e4', plateauColor: '#e8d8b9' },
  { lat: 48, lon: 120, rx: 42, ry: 20, angle: -0.15, color: '#f2e0be', plateauColor: '#eab658' },

  // Back Hemisphere Continents (keeps 360 deg dragging equally rich)
  { lat: 12, lon: 145, rx: 38, ry: 24, angle: 0.2, color: '#e78b59', plateauColor: '#f5d493' },
  { lat: -12, lon: -135, rx: 36, ry: 24, angle: -0.28, color: '#f2e2c2', plateauColor: '#86ab82' },
  { lat: 24, lon: -115, rx: 28, ry: 18, angle: 0.42, color: '#e9b254', plateauColor: '#fbf2df' },
  { lat: -36, lon: 155, rx: 32, ry: 18, angle: -0.12, color: '#82a77f', plateauColor: '#e6c58b' },
  { lat: -58, lon: -65, rx: 48, ry: 16, angle: 0.05, color: '#f5ecda', plateauColor: '#e1d1b5' }
];

/**
 * Coordinates matched cleanly onto the continents above.
 */
export const LANDMARK_SITES = {
  googieTower: { lat: 22, lon: -10 },
  observatory: { lat: 44, lon: -32 },
  radarStation: { lat: 16, lon: 74 },
  launchFacility: { lat: -8, lon: 56 },
  designStudio: { lat: 4, lon: -24 },
  operationsCenter: { lat: -22, lon: 12 },
  labsFacility: { lat: -8, lon: -40 },
  marketingComplex: { lat: 14, lon: 142 },
  backObservatory: { lat: -8, lon: -132 },
  monorailStart: { lat: 16, lon: -4 },
  monorailEnd: { lat: 8, lon: 52 }
} as const;

// =====================================
// Canvas Drawing Helpers
// =====================================

function lonToX(lonDeg: number, width: number): number {
  // Align with Three.js SphereGeometry UV mapping so lon=0 faces +Z cleanly
  return ((lonDeg + 180) / 360) * width;
}

function latToY(latDeg: number, height: number): number {
  return ((90 - latDeg) / 180) * height;
}

function drawOrganicBlob(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  angle: number,
  seed: number
): void {
  const steps = 42;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const wobble =
      1 +
      0.13 * Math.sin(t * 3 + seed * 1.7) +
      0.08 * Math.cos(t * 5 - seed * 2.3) +
      0.04 * Math.sin(t * 7 + seed * 0.9);
    const lx = Math.cos(t) * rx * wobble;
    const ly = Math.sin(t) * ry * wobble;
    const px = cx + lx * Math.cos(angle) - ly * Math.sin(angle);
    const py = cy + lx * Math.sin(angle) + ly * Math.cos(angle);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawWrappedBlob(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  patch: ContinentPatch,
  scaleX: number,
  scaleY: number,
  seed: number,
  fillStyle: string
): void {
  const cx = lonToX(patch.lon, width);
  const cy = latToY(patch.lat, height);
  const rx = (patch.rx / 360) * width * scaleX;
  const ry = (patch.ry / 180) * height * scaleY;

  ctx.fillStyle = fillStyle;
  for (const offset of [-width, 0, width]) {
    drawOrganicBlob(ctx, cx + offset, cy, rx, ry, patch.angle, seed);
    ctx.fill();
  }
}

// =====================================
// Texture Generator
// =====================================

export function createPlanetTextures(quality: 'compact' | 'standard' = 'standard'): PlanetTextures {
  const width = quality === 'compact' ? 1024 : 1536;
  const height = quality === 'compact' ? 512 : 768;
  const auxWidth = quality === 'compact' ? 512 : 768;
  const auxHeight = quality === 'compact' ? 256 : 384;

  // Color Canvas
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const cCtx = colorCanvas.getContext('2d')!;

  // Bump Canvas (lower res — smooth stylized clay relief needs far fewer texels)
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = auxWidth;
  bumpCanvas.height = auxHeight;
  const bCtx = bumpCanvas.getContext('2d')!;

  // Roughness Canvas (dark = glossy water, light = matte clay land)
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = auxWidth;
  roughCanvas.height = auxHeight;
  const rCtx = roughCanvas.getContext('2d')!;

  // Deep teal / cerulean ocean gradient
  const oceanGrad = cCtx.createLinearGradient(0, 0, 0, height);
  oceanGrad.addColorStop(0, '#0f5e73');
  oceanGrad.addColorStop(0.22, '#0c7c8e');
  oceanGrad.addColorStop(0.5, '#1298a6');
  oceanGrad.addColorStop(0.78, '#0c7c8e');
  oceanGrad.addColorStop(1, '#0f5e73');
  cCtx.fillStyle = oceanGrad;
  cCtx.fillRect(0, 0, width, height);

  // Subtle latitude ocean banding for stylized mid-century print charm
  cCtx.fillStyle = 'rgba(94, 234, 212, 0.08)';
  const bandStep = quality === 'compact' ? 32 : 48;
  for (let y = bandStep; y < height - bandStep; y += bandStep) {
    cCtx.fillRect(0, y, width, quality === 'compact' ? 8 : 12);
  }

  // Base bump / roughness oceans
  bCtx.fillStyle = '#202020';
  bCtx.fillRect(0, 0, auxWidth, auxHeight);
  rCtx.fillStyle = '#484848'; // Smooth reflective ocean (~0.28)
  rCtx.fillRect(0, 0, auxWidth, auxHeight);

  // Shallow turquoise coastal halos
  CONTINENTS.forEach((patch, idx) => {
    drawWrappedBlob(cCtx, width, height, patch, 1.24, 1.28, idx + 1, 'rgba(56, 189, 248, 0.25)');
    drawWrappedBlob(cCtx, width, height, patch, 1.13, 1.16, idx + 1, '#33c4c7');
    drawWrappedBlob(cCtx, width, height, patch, 1.05, 1.07, idx + 1, '#7de9df');
  });

  // Main landmasses
  CONTINENTS.forEach((patch, idx) => {
    drawWrappedBlob(cCtx, width, height, patch, 1.0, 1.0, idx + 1, patch.color);
    drawWrappedBlob(bCtx, auxWidth, auxHeight, patch, 1.0, 1.0, idx + 1, '#9c9c9c');
    drawWrappedBlob(rCtx, auxWidth, auxHeight, patch, 1.0, 1.0, idx + 1, '#d8d8d8'); // Matte clay (~0.85)
  });

  // Mid-century topographic terrace plateaus
  CONTINENTS.forEach((patch, idx) => {
    if (!patch.plateauColor) return;
    drawWrappedBlob(cCtx, width, height, patch, 0.56, 0.54, idx + 11, patch.plateauColor);
    drawWrappedBlob(bCtx, auxWidth, auxHeight, patch, 0.56, 0.54, idx + 11, '#dfdfdf');
  });

  // Subtle decorative transit / meridian line work on oceans
  cCtx.strokeStyle = 'rgba(251, 247, 238, 0.08)';
  cCtx.lineWidth = quality === 'compact' ? 1.5 : 2;
  for (let i = 1; i < 6; i++) {
    const y = (height / 6) * i;
    cCtx.beginPath();
    cCtx.moveTo(0, y);
    cCtx.lineTo(width, y);
    cCtx.stroke();
  }

  // Light subtle print grain for tactile Atomic Age warmth
  cCtx.fillStyle = 'rgba(255, 250, 235, 0.03)';
  const grainCount = quality === 'compact' ? 280 : 420;
  for (let i = 0; i < grainCount; i++) {
    const gx = (i * 197) % width;
    const gy = (i * 353) % height;
    const r = (i % 3) + 1;
    cCtx.fillRect(gx, gy, r, r);
  }

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = quality === 'compact' ? 2 : 4;
  colorMap.wrapS = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;

  return { colorMap, bumpMap, roughnessMap };
}
