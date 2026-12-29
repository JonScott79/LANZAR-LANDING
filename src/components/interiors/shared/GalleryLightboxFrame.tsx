/*
    GalleryLightboxFrame.tsx

    Museum-grade backlit Atomic Age mural & exhibition frame for building interiors.

    Responsibilities

    - Load curated WebP architectural artwork non-blockingly via THREE.TextureLoader
    - Frame artwork in beveled oiled walnut, brushed brass inner fillet, top picture light,
      and crisp brass caption plaque
    - Dispose loaded WebP and CanvasTexture GPU resources cleanly on unmount
*/

import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';

// =====================================
// Props
// =====================================

interface GalleryLightboxFrameProps {
  imageUrl: string;
  caption: string;
  width?: number;
  height?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  accentColor?: string;
}

// =====================================
// Component
// =====================================

export function GalleryLightboxFrame({
  imageUrl,
  caption,
  width = 2.0,
  height = 1.12,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  accentColor = '#f5c444'
}: GalleryLightboxFrameProps) {
  const [artTex, setArtTex] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();
    let loadedTex: THREE.Texture | null = null;

    loader.load(
      imageUrl,
      (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        loadedTex = tex;
        setArtTex(tex);
      },
      undefined,
      () => {
        // Silent graceful fallback to tinted backing panel
      }
    );

    return () => {
      active = false;
      if (loadedTex) loadedTex.dispose();
    };
  }, [imageUrl]);

  const plaqueTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 64;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#182433';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, c.width - 8, c.height - 8);
    ctx.font = '700 22px "Share Tech Mono", monospace';
    ctx.fillStyle = '#fbf4e2';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(caption.toUpperCase(), c.width / 2, c.height / 2 + 1);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [caption, accentColor]);

  useEffect(() => {
    return () => plaqueTex.dispose();
  }, [plaqueTex]);

  return (
    <group position={position} rotation={rotation}>
      {/* Deep oiled-walnut outer architectural frame */}
      <mesh>
        <boxGeometry args={[width + 0.16, height + 0.16, 0.08]} />
        <meshStandardMaterial color="#4e3222" roughness={0.56} metalness={0.08} />
      </mesh>

      {/* Brushed brass inner fillet trim */}
      <mesh position={[0, 0, 0.015]}>
        <boxGeometry args={[width + 0.05, height + 0.05, 0.068]} />
        <meshStandardMaterial color="#d8b25c" metalness={0.76} roughness={0.28} />
      </mesh>

      {/* Softly backlit artwork surface */}
      <mesh position={[0, 0, 0.052]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial
          color={artTex ? '#ffffff' : '#13263a'}
          map={artTex ?? undefined}
          emissive={artTex ? '#fff8ea' : '#0b1c2e'}
          emissiveMap={artTex ?? undefined}
          emissiveIntensity={artTex ? 0.56 : 0.2}
          roughness={0.42}
          metalness={0.04}
        />
      </mesh>

      {/* Overhead brass gallery picture-light bar */}
      <group position={[0, height / 2 + 0.1, 0.1]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.018, 0.018, width * 0.42, 12]} />
          <meshStandardMaterial color="#f5c444" metalness={0.78} roughness={0.22} />
        </mesh>
        <mesh position={[0, -0.018, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[width * 0.36, 0.018]} />
          <meshBasicMaterial color="#fff3cf" />
        </mesh>
        <mesh position={[-width * 0.12, 0, -0.045]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.09, 8]} />
          <meshStandardMaterial color="#d8b25c" metalness={0.75} roughness={0.25} />
        </mesh>
        <mesh position={[width * 0.12, 0, -0.045]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.09, 8]} />
          <meshStandardMaterial color="#d8b25c" metalness={0.75} roughness={0.25} />
        </mesh>
      </group>

      {/* Brass caption plaque beneath mural */}
      <mesh position={[0, -(height / 2 + 0.145), 0.032]}>
        <boxGeometry args={[Math.min(width * 0.62, 1.3), 0.13, 0.025]} />
        <meshStandardMaterial color="#243140" metalness={0.35} roughness={0.4} />
      </mesh>
      <mesh position={[0, -(height / 2 + 0.145), 0.046]}>
        <planeGeometry args={[Math.min(width * 0.6, 1.24), 0.115]} />
        <meshBasicMaterial map={plaqueTex} />
      </mesh>
    </group>
  );
}
