/*
    BuildingEntrance.tsx

    Physical glowing Atomic Age doorway allowing visitors to enter an interior.

    Responsibilities

    - Render an inviting arched mid-century portal frame & backlit glass doors
    - Pulse gently when the building is in Exterior view
    - Trigger onEnter callback cleanly with drag-vs-click protection
*/

import { useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';

// =====================================
// Props
// =====================================

interface BuildingEntranceProps {
  accentColor: string;
  active: boolean;
  interactive: boolean;
  reducedMotion: boolean;
  position?: [number, number, number];
  rotation?: [number, number, number];
  onEnter: () => void;
}

// =====================================
// Component
// =====================================

export function BuildingEntrance({
  accentColor,
  active,
  interactive,
  reducedMotion,
  position = [0, 0.075, 0.22],
  rotation = [0, 0, 0],
  onEnter
}: BuildingEntranceProps) {
  const doorMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const archMatRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame((state) => {
    const pulse = reducedMotion
      ? 1
      : 0.85 + Math.sin(state.clock.elapsedTime * 3.2) * 0.15;

    if (doorMatRef.current) {
      doorMatRef.current.emissiveIntensity = active ? 2.1 * pulse : 0.85;
    }
    if (archMatRef.current) {
      archMatRef.current.emissiveIntensity = active ? 1.2 * pulse : 0.2;
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (!interactive) return;
    e.stopPropagation();
    if (e.delta > 6) return;
    onEnter();
  };

  const handleOver = (e: ThreeEvent<PointerEvent>) => {
    if (!interactive) return;
    e.stopPropagation();
    document.body.style.cursor = 'pointer';
  };

  const handleOut = (e: ThreeEvent<PointerEvent>) => {
    if (!interactive) return;
    e.stopPropagation();
    document.body.style.cursor = '';
  };

  return (
    <group
      position={position}
      rotation={rotation}
      onClick={handleClick}
      onPointerOver={handleOver}
      onPointerOut={handleOut}
    >
      {/* Generous clickable hit box covering the entire doorway plaza */}
      {interactive && (
        <mesh position={[0, 0.08, 0.06]}>
          <boxGeometry args={[0.26, 0.28, 0.2]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}

      {/* Gold arched surround frame */}
      <mesh position={[0, 0.05, 0]}>
        <torusGeometry args={[0.075, 0.016, 8, 18, Math.PI]} />
        <meshStandardMaterial
          ref={archMatRef}
          color="#f5c444"
          emissive="#f5c444"
          emissiveIntensity={0.25}
          metalness={0.65}
          roughness={0.25}
        />
      </mesh>
      {/* Left/Right gold jambs */}
      <mesh position={[-0.075, 0.005, 0]}>
        <boxGeometry args={[0.02, 0.1, 0.026]} />
        <meshStandardMaterial color="#f5c444" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0.075, 0.005, 0]}>
        <boxGeometry args={[0.02, 0.1, 0.026]} />
        <meshStandardMaterial color="#f5c444" metalness={0.6} roughness={0.3} />
      </mesh>

      {/* Glowing backlit interior doorway glass */}
      <mesh position={[0, 0.02, 0]}>
        <boxGeometry args={[0.132, 0.115, 0.018]} />
        <meshStandardMaterial
          ref={doorMatRef}
          color="#99f6e4"
          emissive={accentColor}
          emissiveIntensity={0.9}
          roughness={0.18}
        />
      </mesh>

      {/* Inviting welcome walkway mat */}
      <mesh position={[0, -0.04, 0.085]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.15, 0.14]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={active ? 1.05 : 0.3}
          roughness={0.5}
        />
      </mesh>
    </group>
  );
}
