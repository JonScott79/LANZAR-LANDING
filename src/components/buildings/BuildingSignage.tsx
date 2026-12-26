/*
    BuildingSignage.tsx

    Physical 3D Atomic Age signage mounted directly onto planetary buildings
    and interior architectural headers.

    Responsibilities

    - Paint crisp high-DPI CanvasTexture lettering inside a retro console plate
    - Mount cleanly on twin metallic stanchions or flush against a doorway
    - Brighten emissive glow smoothly when the building is hovered or focused
    - Dispose generated textures cleanly on unmount
*/

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

// =====================================
// Props
// =====================================

interface BuildingSignageProps {
  text: string;
  accentColor: string;
  active?: boolean;
  position?: [number, number, number];
  rotation?: [number, number, number];
  width?: number;
  height?: number;
  showStanchions?: boolean;
}

// =====================================
// Component
// =====================================

export function BuildingSignage({
  text,
  accentColor,
  active = false,
  position = [0, 0.24, 0.3],
  rotation = [0, 0, 0],
  width = 0.42,
  height = 0.125,
  showStanchions = true
}: BuildingSignageProps) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 160;
    const ctx = canvas.getContext('2d')!;

    // Deep space navy backing plate
    ctx.fillStyle = '#091525';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle Atomic Age horizontal accent bars
    ctx.fillStyle = accentColor;
    ctx.fillRect(0, 0, canvas.width, 14);
    ctx.fillRect(0, canvas.height - 14, canvas.width, 14);

    // Corner diamond ticks
    ctx.strokeStyle = 'rgba(245, 196, 68, 0.72)';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 22, canvas.width - 20, canvas.height - 44);

    // Crisp bold display lettering
    const fontSize = text.length > 10 ? 54 : text.length > 7 ? 64 : 74;
    ctx.font = `700 ${fontSize}px "Bebas Neue", "Space Grotesk", Arial, sans-serif`;
    ctx.fillStyle = '#fbf7ee';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text.toUpperCase(), canvas.width / 2, canvas.height / 2 + 4);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, [text, accentColor]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  return (
    <group position={position} rotation={rotation}>
      {/* Twin stanchion legs */}
      {showStanchions && (
        <>
          <mesh position={[-width * 0.34, -height * 0.9, -0.01]}>
            <cylinderGeometry args={[0.008, 0.011, height * 1.3, 6]} />
            <meshStandardMaterial color="#f5c444" metalness={0.65} roughness={0.28} />
          </mesh>
          <mesh position={[width * 0.34, -height * 0.9, -0.01]}>
            <cylinderGeometry args={[0.008, 0.011, height * 1.3, 6]} />
            <meshStandardMaterial color="#f5c444" metalness={0.65} roughness={0.28} />
          </mesh>
        </>
      )}

      {/* Metallic Atomic Age frame housing */}
      <mesh>
        <boxGeometry args={[width + 0.025, height + 0.022, 0.024]} />
        <meshStandardMaterial
          color={active ? '#f5c444' : '#162c44'}
          metalness={0.55}
          roughness={0.3}
          emissive={active ? accentColor : '#000000'}
          emissiveIntensity={active ? 0.55 : 0}
        />
      </mesh>

      {/* Front illuminated graphic face */}
      <mesh position={[0, 0, 0.013]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial
          map={texture}
          emissiveMap={texture}
          emissive="#ffffff"
          emissiveIntensity={active ? 1.45 : 0.85}
          roughness={0.28}
        />
      </mesh>

      {/* Rear face so orbiting around the building stays crisp */}
      <mesh position={[0, 0, -0.013]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial
          map={texture}
          emissiveMap={texture}
          emissive="#ffffff"
          emissiveIntensity={active ? 1.1 : 0.55}
          roughness={0.35}
        />
      </mesh>
    </group>
  );
}
