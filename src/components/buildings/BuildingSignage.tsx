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
    canvas.width = 1024;
    const aspect = Math.min(Math.max(height / Math.max(width, 0.01), 0.16), 0.45);
    canvas.height = Math.round(canvas.width * aspect);
    const ctx = canvas.getContext('2d')!;

    // Deep space navy backing plate for crisp orbital contrast
    ctx.fillStyle = '#06101e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Atomic Age top/bottom accent bars
    const barH = Math.max(10, Math.round(canvas.height * 0.085));
    ctx.fillStyle = accentColor;
    ctx.fillRect(0, 0, canvas.width, barH);
    ctx.fillRect(0, canvas.height - barH, canvas.width, barH);

    // Crisp gold hairline inner frame
    ctx.strokeStyle = 'rgba(245, 196, 68, 0.78)';
    ctx.lineWidth = 4;
    ctx.strokeRect(12, barH + 8, canvas.width - 24, canvas.height - (barH + 8) * 2);

    // Heavy wide display sans lettering sized dynamically to fill the sign cleanly
    const upper = text.toUpperCase();
    let fontSize = Math.round(canvas.height * 0.56);
    ctx.font = `900 ${fontSize}px "Space Grotesk", "Segoe UI", Arial, sans-serif`;
    const maxTextWidth = canvas.width - 72;
    const measured = ctx.measureText(upper).width;
    if (measured > maxTextWidth && measured > 0) {
      fontSize = Math.max(24, Math.floor((fontSize * maxTextWidth) / measured));
      ctx.font = `900 ${fontSize}px "Space Grotesk", "Segoe UI", Arial, sans-serif`;
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
    ctx.shadowBlur = 6;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(upper, canvas.width / 2, canvas.height / 2 + 2);
    ctx.shadowBlur = 0;

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    return tex;
  }, [text, accentColor, width, height]);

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
            <meshLambertMaterial color="#f5c444" />
          </mesh>
          <mesh position={[width * 0.34, -height * 0.9, -0.01]}>
            <cylinderGeometry args={[0.008, 0.011, height * 1.3, 6]} />
            <meshLambertMaterial color="#f5c444" />
          </mesh>
        </>
      )}

      {/* Metallic Atomic Age frame housing */}
      <mesh>
        <boxGeometry args={[width + 0.025, height + 0.022, 0.024]} />
        <meshLambertMaterial
          color={active ? '#f5c444' : '#162c44'}
          emissive={active ? accentColor : '#000000'}
          emissiveIntensity={active ? 0.55 : 0}
        />
      </mesh>

      {/* Front illuminated graphic face */}
      <mesh position={[0, 0, 0.013]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>

      {/* Rear face so orbiting around the building stays crisp */}
      <mesh position={[0, 0, -0.013]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  );
}
