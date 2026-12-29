/*
    atomicMaterials.ts

    Reusable procedural PBR CanvasTexture generators for LANZAR Atomic Age interiors.

    Responsibilities

    - Generate tileable mid-century speckled terrazzo (albedo + bump) with fine brass grid inlays
    - Generate warm oiled American walnut timber grain (albedo + roughness)
    - Generate subtle cream architectural plaster grain
    - Provide clean .dispose() helpers so switching rooms never leaks GPU memory
*/

import * as THREE from 'three';

// =====================================
// Types
// =====================================

export interface TerrazzoTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  dispose: () => void;
}

export interface WalnutTextureSet {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  dispose: () => void;
}

export interface PlasterTextureSet {
  map: THREE.CanvasTexture;
  dispose: () => void;
}

// Deterministic PRNG so textures look crisp & consistent across renders
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// =====================================
// Mid-Century Terrazzo (Floor PBR)
// =====================================

export function createTerrazzoTextures(
  repeatX = 6,
  repeatY = 6,
  baseColor = '#203245'
): TerrazzoTextureSet {
  const size = 512;
  const rand = mulberry32(19552075);

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  cCtx.fillStyle = baseColor;
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Subtle tonal stone wash
  for (let i = 0; i < 42; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 36 + rand() * 88;
    const grad = cCtx.createRadialGradient(x, y, 0, x, y, r);
    const bright = rand() > 0.5;
    grad.addColorStop(0, bright ? 'rgba(230, 220, 200, 0.04)' : 'rgba(8, 16, 28, 0.06)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, size, size);
  }

  // Terrazzo mineral aggregate chips (cream, warm gold, muted coral, teal, slate)
  const chipPalette = ['#e6dcc8', '#d6c6aa', '#c9a66b', '#d97654', '#398b8d', '#132232', '#f4ede0'];
  for (let i = 0; i < 950; i++) {
    const cx = rand() * size;
    const cy = rand() * size;
    const rad = 1.6 + rand() * 5.2;
    const verts = 4 + Math.floor(rand() * 3);
    const chipColor = chipPalette[Math.floor(rand() * chipPalette.length)];
    const alpha = 0.25 + rand() * 0.45;

    cCtx.save();
    cCtx.translate(cx, cy);
    cCtx.rotate(rand() * Math.PI * 2);
    cCtx.globalAlpha = alpha;
    cCtx.fillStyle = chipColor;
    cCtx.beginPath();
    for (let v = 0; v < verts; v++) {
      const a = (v / verts) * Math.PI * 2 + (rand() - 0.5) * 0.45;
      const vr = rad * (0.55 + rand() * 0.55);
      const px = Math.cos(a) * vr;
      const py = Math.sin(a) * vr;
      if (v === 0) cCtx.moveTo(px, py);
      else cCtx.lineTo(px, py);
    }
    cCtx.closePath();
    cCtx.fill();
    cCtx.restore();

    bCtx.fillStyle = rand() > 0.5 ? '#969696' : '#6c6c6c';
    bCtx.globalAlpha = 0.35;
    bCtx.beginPath();
    bCtx.arc(cx, cy, rad * 0.7, 0, Math.PI * 2);
    bCtx.fill();
  }
  cCtx.globalAlpha = 1;
  bCtx.globalAlpha = 1;

  // Fine inlaid brushed-brass divider strips (2x2 slab grid per tile)
  cCtx.strokeStyle = 'rgba(232, 193, 98, 0.34)';
  cCtx.lineWidth = 3;
  bCtx.strokeStyle = '#505050';
  bCtx.lineWidth = 3;
  [0, size / 2].forEach((pos) => {
    cCtx.beginPath();
    cCtx.moveTo(pos, 0);
    cCtx.lineTo(pos, size);
    cCtx.moveTo(0, pos);
    cCtx.lineTo(size, pos);
    cCtx.stroke();

    bCtx.beginPath();
    bCtx.moveTo(pos, 0);
    bCtx.lineTo(pos, size);
    bCtx.moveTo(0, pos);
    bCtx.lineTo(size, pos);
    bCtx.stroke();
  });

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(repeatX, repeatY);

  return {
    map,
    bumpMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
    }
  };
}

// =====================================
// Oiled American Walnut (Cabinetry & Slats)
// =====================================

export function createWalnutTextures(repeatX = 2, repeatY = 2): WalnutTextureSet {
  const size = 512;
  const rand = mulberry32(19621004);

  const cCanvas = document.createElement('canvas');
  cCanvas.width = size;
  cCanvas.height = size;
  const cCtx = cCanvas.getContext('2d')!;

  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rCtx = rCanvas.getContext('2d')!;

  cCtx.fillStyle = '#5c3b28';
  cCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = '#929292';
  rCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 240; i++) {
    const x = rand() * size;
    const width = 1 + rand() * 5;
    const dark = rand() > 0.45;
    cCtx.fillStyle = dark ? 'rgba(42, 24, 15, 0.24)' : 'rgba(138, 94, 62, 0.2)';
    cCtx.fillRect(x, 0, width, size);

    rCtx.fillStyle = dark ? 'rgba(175, 175, 175, 0.22)' : 'rgba(110, 110, 110, 0.22)';
    rCtx.fillRect(x, 0, width, size);
  }

  // Subtle flowing vertical grain lines
  for (let i = 0; i < 48; i++) {
    const bx = rand() * size;
    cCtx.strokeStyle = rand() > 0.5 ? 'rgba(34, 18, 10, 0.22)' : 'rgba(165, 118, 78, 0.14)';
    cCtx.lineWidth = 1 + rand() * 1.6;
    cCtx.beginPath();
    cCtx.moveTo(bx, 0);
    const wave = (rand() - 0.5) * 14;
    cCtx.bezierCurveTo(bx + wave, size * 0.33, bx - wave, size * 0.66, bx, size);
    cCtx.stroke();
  }

  const map = new THREE.CanvasTexture(cCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);
  map.anisotropy = 4;

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(repeatX, repeatY);

  return {
    map,
    roughnessMap,
    dispose: () => {
      map.dispose();
      roughnessMap.dispose();
    }
  };
}

// =====================================
// Warm Mid-Century Cream Plaster
// =====================================

export function createPlasterTextures(repeatX = 3, repeatY = 2): PlasterTextureSet {
  const size = 256;
  const rand = mulberry32(20261228);

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#efe7d6';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 1600; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.8 + rand() * 2.2;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255, 252, 245, 0.28)' : 'rgba(182, 166, 140, 0.16)';
    ctx.fillRect(x, y, r, r);
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);

  return {
    map,
    dispose: () => map.dispose()
  };
}
