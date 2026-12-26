/*
    InteractiveObject.tsx

    Reusable interactive 3D object wrapper for building interiors.

    Responsibilities

    - Provide generous invisible hit bounds with drag-vs-click protection
    - Animate hover/selection floor ring, localized light, and subtle lift
    - Communicate object hover and selection cleanly to HUD panels & camera
*/

import { useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';

// =====================================
// Props
// =====================================

interface InteractiveObjectProps {
  id: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  accentColor: string;
  active: boolean;
  hitRadius?: number;
  hitCenterY?: number;
  showFloorRing?: boolean;
  reducedMotion: boolean;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
  children: React.ReactNode;
}

// =====================================
// Component
// =====================================

export function InteractiveObject({
  id,
  position,
  rotation,
  accentColor,
  active,
  hitRadius = 0.72,
  hitCenterY = 0.75,
  showFloorRing = true,
  reducedMotion,
  onSelect,
  onHover,
  children
}: InteractiveObjectProps) {
  const ringMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const ringMeshRef = useRef<THREE.Mesh>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const groupRef = useRef<THREE.Group>(null);
  const glowRef = useRef(0);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    glowRef.current = THREE.MathUtils.lerp(
      glowRef.current,
      active ? 1 : 0,
      reducedMotion ? 1 : Math.min(dt * 8, 1)
    );
    const g = glowRef.current;
    const pulse = reducedMotion ? 1 : 0.94 + Math.sin(state.clock.elapsedTime * 3.8) * 0.06;

    if (groupRef.current) {
      groupRef.current.scale.setScalar(1 + g * 0.035);
    }

    if (ringMatRef.current && ringMeshRef.current) {
      ringMatRef.current.opacity = 0.14 + g * 0.72;
      ringMeshRef.current.scale.setScalar(1 + g * 0.12 * pulse);
    }

    if (lightRef.current) {
      lightRef.current.intensity = 0.15 + g * 2.1;
    }
  });

  const handleOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = 'pointer';
    onHover(id);
  };

  const handleOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = '';
    onHover(null);
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.delta > 6) return;
    onSelect(id);
  };

  return (
    <group position={position} rotation={rotation}>
      {/* Generous invisible hit sphere for effortless clicking inside interiors */}
      <mesh
        position={[0, hitCenterY, 0]}
        onPointerOver={handleOver}
        onPointerOut={handleOut}
        onClick={handleClick}
      >
        <sphereGeometry args={[hitRadius, 12, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {showFloorRing && (
        <mesh
          ref={ringMeshRef}
          position={[0, 0.015, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[hitRadius * 0.72, hitRadius * 0.84, 32]} />
          <meshBasicMaterial
            ref={ringMatRef}
            color={accentColor}
            transparent
            opacity={0.14}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      <pointLight
        ref={lightRef}
        position={[0, hitCenterY + 0.5, 0.35]}
        color={accentColor}
        intensity={0.15}
        distance={3.6}
        decay={2}
      />

      <group ref={groupRef}>{children}</group>
    </group>
  );
}
