/*
    CharacterAnchorSlot.tsx

    Reusable 3D character placement, hover/click, and animation interface hook.

    Responsibilities

    - Provide consistent spherical/interior mounting and interaction hooks for cast members
    - When conceptReady is false, render a clean Atomic Age brass floor medallion & docking
      ring (NO portrait card and NO fake placeholder humanoid figurine!)
    - Ready to drop in approved 3D figurines once the permanent 3D concept library clears
*/

import { useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { CharacterId } from '../../config/characters';
import { getCharacterAsset } from '../../config/characterAssets';
import { LanzarCharacter } from '../characters/LanzarCharacter';

// =====================================
// Props
// =====================================

interface CharacterAnchorSlotProps {
  characterId: CharacterId;
  mode: 'idle' | 'greet' | 'talk';
  reducedMotion: boolean;
  conceptReady: boolean;
  accentColor?: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  interactive?: boolean;
  onClick?: () => void;
  onHover?: (hovered: boolean) => void;
  /** Optional approved 3D character model node once conceptReady is true */
  children?: React.ReactNode;
}

// =====================================
// Component
// =====================================

export function CharacterAnchorSlot({
  characterId,
  mode,
  reducedMotion,
  conceptReady,
  accentColor = '#f46b45',
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  interactive = true,
  onClick,
  onHover,
  children
}: CharacterAnchorSlotProps) {
  const asset = getCharacterAsset(characterId);
  const showModel = (conceptReady && Boolean(children)) || (asset.conceptApproved && asset.modelReady);
  const ringRef = useRef<THREE.Mesh>(null);
  const pulseRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    if (ringRef.current && !reducedMotion) {
      ringRef.current.rotation.z += dt * (mode === 'idle' ? 0.35 : 0.9);
    }
    if (pulseRef.current && !reducedMotion) {
      const scale = 1 + Math.sin(t * (mode === 'idle' ? 1.8 : 3.4)) * 0.08;
      pulseRef.current.scale.set(scale, scale, 1);
    }
  });

  const handleOver = (e: ThreeEvent<PointerEvent>) => {
    if (!interactive) return;
    e.stopPropagation();
    document.body.style.cursor = 'pointer';
    onHover?.(true);
  };

  const handleOut = (e: ThreeEvent<PointerEvent>) => {
    if (!interactive) return;
    e.stopPropagation();
    document.body.style.cursor = '';
    onHover?.(false);
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (!interactive) return;
    e.stopPropagation();
    if (e.delta > 6) return;
    onClick?.();
  };

  return (
    <group
      position={position}
      rotation={rotation}
      onPointerOver={handleOver}
      onPointerOut={handleOut}
      onClick={handleClick}
    >
      {/* Generous invisible hit cylinder matching future figurine height */}
      {interactive && (
        <mesh position={[0, 0.72, 0]}>
          <cylinderGeometry args={[0.52, 0.56, 1.48, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}

      {/* Brass & navy Atomic Age floor medallion */}
      <mesh position={[0, 0.025, 0]}>
        <cylinderGeometry args={[0.52, 0.56, 0.05, 24]} />
        <meshLambertMaterial color="#162c44" />
      </mesh>
      <mesh position={[0, 0.052, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.48, 0.022, 8, 32]} />
        <meshLambertMaterial
          color="#f5c444"
          emissive="#f5c444"
          emissiveIntensity={mode === 'idle' ? 0.55 : 1.3}
        />
      </mesh>

      {showModel ? (
        children ?? (
          <LanzarCharacter
            characterId={characterId}
            tier="hero"
            mode={mode}
            reducedMotion={reducedMotion}
            scale={asset.interiorScale}
            interactive={false}
          />
        )
      ) : (
        /* Reserved holographic anchor ring while 3D concept render is pending */
        <group>
          <mesh ref={ringRef} position={[0, 0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.34, 0.012, 8, 28]} />
            <meshLambertMaterial
              color={accentColor}
              emissive={accentColor}
              emissiveIntensity={mode === 'idle' ? 1.15 : 2.4}
            />
          </mesh>
          <mesh ref={pulseRef} position={[0, 0.55, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.36, 0.008, 8, 28]} />
            <meshBasicMaterial color="#5eead4" transparent opacity={0.42} />
          </mesh>
          <mesh position={[0, 0.34, 0]}>
            <cylinderGeometry args={[0.35, 0.38, 0.58, 24, 1, true]} />
            <meshBasicMaterial
              color={accentColor}
              transparent
              opacity={mode === 'idle' ? 0.08 : 0.16}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0, 0.65, 0]}>
            <octahedronGeometry args={[0.075, 0]} />
            <meshLambertMaterial
              color="#fde68a"
              emissive={accentColor}
              emissiveIntensity={mode === 'idle' ? 1.3 : 2.5}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}
