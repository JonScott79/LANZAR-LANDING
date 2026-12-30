/*
    InteractiveBuilding.tsx

    Reusable wrapper mounting an Atomic Age building onto the planet sphere.

    Responsibilities

    - Align local +Y strictly outward along the sphere surface normal
    - Provide generous hit target with drag-vs-click guard in WORLD view
    - Release blanket hit sphere in EXTERIOR view so doors/characters are clickable
    - Animate holographic ground activation ring, beacon flare, light, and lift
    - Render feature-flagged buildings silently as non-interactive skyline scenery
*/

import { useMemo, useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { PLANET_RADIUS, getSurfaceTransform } from '../orbital/orbitMath';
import {
  isBuildingEnabled,
  type BuildingConfig
} from '../../config/buildings';

// =====================================
// Props
// =====================================

interface InteractiveBuildingProps {
  config: BuildingConfig;
  isHovered: boolean;
  isFocused: boolean;
  reducedMotion: boolean;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
  onEnterInterior?: (id: string) => void;
  registerRef: (id: string, group: THREE.Group | null) => void;
  children: React.ReactNode;
}

// =====================================
// Component
// =====================================

export function InteractiveBuilding({
  config,
  isHovered,
  isFocused,
  reducedMotion,
  onHover,
  onSelect,
  onEnterInterior,
  registerRef,
  children
}: InteractiveBuildingProps) {
  const enabled = isBuildingEnabled(config);
  const scaleGroupRef = useRef<THREE.Group>(null);
  const ringMeshRef = useRef<THREE.Mesh>(null);
  const ringMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const outerRingMeshRef = useRef<THREE.Mesh>(null);
  const outerRingMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const beaconMatRef = useRef<THREE.MeshLambertMaterial>(null);
  const beaconMeshRef = useRef<THREE.Mesh>(null);
  const glowLightRef = useRef<THREE.PointLight>(null);
  const glowRef = useRef(0);

  const { lat, lon, yaw = 0, scale: baseScale = 1, beaconHeight } = config.worldPosition;

  const { position, quaternion } = useMemo(
    () => getSurfaceTransform(lat, lon, PLANET_RADIUS, 0.04, yaw),
    [lat, lon, yaw]
  );

  const active = isHovered || isFocused;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const targetGlow = enabled && active ? 1 : 0;
    glowRef.current = THREE.MathUtils.lerp(
      glowRef.current,
      targetGlow,
      reducedMotion ? 1 : Math.min(dt * 9, 1)
    );
    const g = glowRef.current;
    const t = state.clock.elapsedTime;
    const pulse = reducedMotion ? 1 : 0.92 + Math.sin(t * 4.5) * 0.08;

    if (scaleGroupRef.current) {
      const lift = 1 + g * (isFocused ? 0.03 : 0.065);
      scaleGroupRef.current.scale.setScalar(baseScale * lift);
    }

    if (ringMeshRef.current && ringMatRef.current) {
      ringMeshRef.current.scale.setScalar(1 + g * 0.16 * pulse);
      ringMatRef.current.opacity = enabled ? 0.08 + g * 0.72 : 0;
    }

    if (outerRingMeshRef.current && outerRingMatRef.current) {
      const phase = (t * 0.9) % 1;
      const ripple = reducedMotion ? 1 : 1 + phase * 0.42;
      outerRingMeshRef.current.scale.setScalar(0.95 + g * 0.34 * ripple);
      outerRingMatRef.current.opacity = enabled
        ? g * (reducedMotion ? 0.42 : 0.46 * (1 - phase * 0.75))
        : 0;
    }

    if (beaconMeshRef.current && beaconMatRef.current) {
      const bScale = enabled ? 0.75 + g * 0.8 * pulse : 0.001;
      beaconMeshRef.current.scale.setScalar(bScale);
      beaconMatRef.current.emissiveIntensity = 0.85 + g * 2.4;
    }

    if (glowLightRef.current) {
      glowLightRef.current.intensity = enabled ? g * 2.6 : 0;
    }
  });

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    if (!enabled || isFocused || e.pointerType === 'touch') return;
    e.stopPropagation();
    document.body.style.cursor = 'pointer';
    onHover(config.id);
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    if (!enabled || isFocused || e.pointerType === 'touch') return;
    e.stopPropagation();
    document.body.style.cursor = '';
    onHover(null);
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (!enabled || isFocused) return;
    e.stopPropagation();
    if (e.delta > 6) return;
    onSelect(config.id);
  };

  const handleBodyPointerOver = (e: ThreeEvent<PointerEvent>) => {
    if (!enabled || e.pointerType === 'touch') return;
    e.stopPropagation();
    if (isFocused) {
      if (config.hasInterior) {
        document.body.style.cursor = 'pointer';
      }
      return;
    }
    document.body.style.cursor = 'pointer';
    onHover(config.id);
  };

  const handleBodyPointerOut = (e: ThreeEvent<PointerEvent>) => {
    if (!enabled || e.pointerType === 'touch') return;
    e.stopPropagation();
    document.body.style.cursor = '';
    if (!isFocused) {
      onHover(null);
    }
  };

  const handleBodyClick = (e: ThreeEvent<MouseEvent>) => {
    if (!enabled) return;
    e.stopPropagation();
    if (e.delta > 6) return;
    if (isFocused) {
      if (config.hasInterior && onEnterInterior) {
        onEnterInterior(config.id);
      }
      return;
    }
    onSelect(config.id);
  };

  return (
    <group
      position={position}
      quaternion={quaternion}
      ref={(el) => registerRef(config.id, el)}
    >
      <group
        ref={scaleGroupRef}
        scale={baseScale}
        onPointerOver={handleBodyPointerOver}
        onPointerOut={handleBodyPointerOut}
        onClick={handleBodyClick}
      >
        {/* In WORLD view, provide a generous hit sphere; in EXTERIOR view, let door/character receive clicks */}
        {enabled && !isFocused && (
          <mesh
            position={[0, 0.28, 0]}
            onPointerOver={handlePointerOver}
            onPointerOut={handlePointerOut}
            onClick={handleClick}
          >
            <sphereGeometry args={[0.48, 12, 12]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        )}

        {enabled && (
          <>
            <mesh
              ref={ringMeshRef}
              position={[0, 0.055, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <ringGeometry args={[0.31, 0.375, 36]} />
              <meshBasicMaterial
                ref={ringMatRef}
                color={config.accentColor}
                transparent
                opacity={0.08}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
                side={THREE.DoubleSide}
              />
            </mesh>
            <mesh
              ref={outerRingMeshRef}
              position={[0, 0.052, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <ringGeometry args={[0.39, 0.42, 36]} />
              <meshBasicMaterial
                ref={outerRingMatRef}
                color={config.accentColor}
                transparent
                opacity={0}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
                side={THREE.DoubleSide}
              />
            </mesh>

            <mesh
              ref={beaconMeshRef}
              position={[0, beaconHeight, 0]}
              scale={0.75}
            >
              <octahedronGeometry args={[0.048, 0]} />
              <meshLambertMaterial
                ref={beaconMatRef}
                color="#fbf7ee"
                emissive={config.accentColor}
                emissiveIntensity={0.85}
              />
            </mesh>

            <pointLight
              ref={glowLightRef}
              position={[0, 0.42, 0.25]}
              color={config.accentColor}
              intensity={0}
              distance={2.0}
              decay={2}
            />
          </>
        )}

        {children}
      </group>
    </group>
  );
}
