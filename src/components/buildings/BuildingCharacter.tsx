/*
    BuildingCharacter.tsx

    Reusable animated 3D Atomic Age character system.

    Responsibilities

    - Render Pythos matching the official brand artwork (cream toga, coral/navy clasp,
      silver beard & hair, teal headband with trailing ribbons, laurel sprigs,
      waving right hand, and glowing floating coral-orange icosahedron)
    - Animate idle breathing, turning toward visitors, waving greeting, and talking bob
    - Support interactive hover and click callbacks
*/

import { useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';

// =====================================
// Props
// =====================================

interface BuildingCharacterProps {
  variant: 'pythos';
  mode: 'idle' | 'greet' | 'talk';
  reducedMotion: boolean;
  scale?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  interactive?: boolean;
  onClick?: () => void;
  onHover?: (hovered: boolean) => void;
}

// =====================================
// Component
// =====================================

export function BuildingCharacter({
  mode,
  reducedMotion,
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  interactive = false,
  onClick,
  onHover
}: BuildingCharacterProps) {
  const bodyRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const crystalRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const wavePhaseRef = useRef(0);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (!reducedMotion) {
      wavePhaseRef.current += dt * (mode === 'greet' ? 6.5 : mode === 'talk' ? 4.2 : 1.8);
    }

    // Gentle idle breathing / excited bounce when talking
    if (bodyRef.current) {
      const bob = reducedMotion
        ? 0
        : mode === 'talk'
          ? Math.abs(Math.sin(t * 3.8)) * 0.025
          : Math.sin(t * 2.1) * 0.014;
      bodyRef.current.position.y = bob;
    }

    // Waving right arm pivot
    if (rightArmRef.current) {
      if (mode === 'greet') {
        const wave = reducedMotion ? 0 : Math.sin(wavePhaseRef.current) * 0.34;
        rightArmRef.current.rotation.z = THREE.MathUtils.lerp(
          rightArmRef.current.rotation.z,
          2.25 + wave,
          0.16
        );
        rightArmRef.current.rotation.x = THREE.MathUtils.lerp(
          rightArmRef.current.rotation.x,
          0.25,
          0.14
        );
      } else if (mode === 'talk') {
        const gesture = reducedMotion ? 0 : Math.sin(wavePhaseRef.current) * 0.18;
        rightArmRef.current.rotation.z = THREE.MathUtils.lerp(
          rightArmRef.current.rotation.z,
          1.25 + gesture,
          0.12
        );
        rightArmRef.current.rotation.x = THREE.MathUtils.lerp(
          rightArmRef.current.rotation.x,
          0.35,
          0.12
        );
      } else {
        const sway = reducedMotion ? 0 : Math.sin(t * 1.4) * 0.06;
        rightArmRef.current.rotation.z = THREE.MathUtils.lerp(
          rightArmRef.current.rotation.z,
          0.32 + sway,
          0.1
        );
        rightArmRef.current.rotation.x = THREE.MathUtils.lerp(
          rightArmRef.current.rotation.x,
          0.08,
          0.1
        );
      }
    }

    // Subtle attentive head tilt when greeting/talking
    if (headRef.current) {
      const targetTilt = mode === 'greet' ? -0.1 : mode === 'talk' ? 0.08 : 0;
      const talkNod = !reducedMotion && mode === 'talk' ? Math.sin(t * 4.2) * 0.06 : 0;
      headRef.current.rotation.z = THREE.MathUtils.lerp(
        headRef.current.rotation.z,
        targetTilt,
        0.12
      );
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        headRef.current.rotation.x,
        talkNod,
        0.15
      );
    }

    // Glowing floating coral-orange icosahedron spinning over his left palm
    if (crystalRef.current && !reducedMotion) {
      crystalRef.current.rotation.y += dt * 1.15;
      crystalRef.current.rotation.x += dt * 0.55;
      crystalRef.current.position.y = 0.64 + Math.sin(t * 2.8) * 0.032;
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
      scale={scale}
      onPointerOver={handleOver}
      onPointerOut={handleOut}
      onClick={handleClick}
    >
      {/* Generous invisible hit cylinder for easy character clicking */}
      {interactive && (
        <mesh position={[0, 0.55, 0]}>
          <cylinderGeometry args={[0.38, 0.42, 1.2, 10]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}

      <group ref={bodyRef}>
        {/* Sandals */}
        <mesh position={[-0.1, 0.035, 0.03]}>
          <boxGeometry args={[0.12, 0.07, 0.2]} />
          <meshStandardMaterial color="#102133" roughness={0.7} />
        </mesh>
        <mesh position={[0.1, 0.035, 0.03]}>
          <boxGeometry args={[0.12, 0.07, 0.2]} />
          <meshStandardMaterial color="#102133" roughness={0.7} />
        </mesh>

        {/* Cream classical toga robe (flared silhouette matching artwork) */}
        <mesh position={[0, 0.38, 0]}>
          <cylinderGeometry args={[0.19, 0.28, 0.64, 16]} />
          <meshStandardMaterial color="#fbf7ee" roughness={0.68} />
        </mesh>
        {/* Teal geometric hem trim */}
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[0.268, 0.278, 0.048, 16]} />
          <meshStandardMaterial color="#14b8a6" roughness={0.55} />
        </mesh>
        {/* Coral sash drape across torso */}
        <mesh position={[0.02, 0.42, 0.12]} rotation={[0.1, 0, -0.52]}>
          <boxGeometry args={[0.09, 0.54, 0.16]} />
          <meshStandardMaterial color="#f46b45" roughness={0.5} />
        </mesh>
        {/* Signature coral-and-navy shoulder clasp medallion */}
        <mesh position={[-0.14, 0.61, 0.14]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.046, 0.046, 0.03, 14]} />
          <meshStandardMaterial color="#f46b45" metalness={0.3} roughness={0.35} />
        </mesh>
        <mesh position={[-0.14, 0.61, 0.158]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.012, 12]} />
          <meshStandardMaterial color="#102133" roughness={0.4} />
        </mesh>

        {/* Left arm holding floating glowing icosahedron */}
        <group position={[-0.24, 0.52, 0.08]} rotation={[-0.45, 0, -0.4]}>
          <mesh position={[0, -0.09, 0]}>
            <capsuleGeometry args={[0.056, 0.16, 6, 10]} />
            <meshStandardMaterial color="#e59a6f" roughness={0.65} />
          </mesh>
        </group>
        <group ref={crystalRef} position={[-0.3, 0.64, 0.24]}>
          <mesh>
            <icosahedronGeometry args={[0.11, 0]} />
            <meshStandardMaterial
              color="#ff7e52"
              emissive="#f46b45"
              emissiveIntensity={mode === 'greet' || mode === 'talk' ? 2.4 : 1.5}
              roughness={0.2}
              metalness={0.1}
            />
          </mesh>
          <mesh scale={1.12}>
            <icosahedronGeometry args={[0.11, 0]} />
            <meshBasicMaterial color="#5eead4" wireframe transparent opacity={0.85} />
          </mesh>
          <pointLight
            color="#ff8a5b"
            intensity={mode === 'greet' || mode === 'talk' ? 1.8 : 0.9}
            distance={1.6}
            decay={2}
          />
        </group>

        {/* Articulated Right arm — waves warmly on hover/greet! */}
        <group ref={rightArmRef} position={[0.23, 0.58, 0.02]}>
          <mesh position={[0.04, -0.11, 0]}>
            <capsuleGeometry args={[0.056, 0.18, 6, 10]} />
            <meshStandardMaterial color="#e59a6f" roughness={0.65} />
          </mesh>
          {/* Hand */}
          <mesh position={[0.05, -0.24, 0.01]}>
            <sphereGeometry args={[0.055, 10, 10]} />
            <meshStandardMaterial color="#e59a6f" roughness={0.65} />
          </mesh>
        </group>

        {/* Head & iconic philosopher silhouette */}
        <group ref={headRef} position={[0, 0.85, 0]}>
          {/* Face sphere */}
          <mesh>
            <sphereGeometry args={[0.175, 18, 16]} />
            <meshStandardMaterial color="#e6a17a" roughness={0.62} />
          </mesh>

          {/* Sculpted silver-gray beard */}
          <mesh position={[0, -0.11, 0.09]}>
            <sphereGeometry args={[0.145, 14, 12]} />
            <meshStandardMaterial color="#8fa3ae" roughness={0.8} flatShading />
          </mesh>
          <mesh position={[0, -0.19, 0.08]} rotation={[0.15, 0, 0]}>
            <coneGeometry args={[0.115, 0.16, 10]} />
            <meshStandardMaterial color="#7d929e" roughness={0.82} flatShading />
          </mesh>

          {/* Mustache */}
          <mesh position={[0, -0.04, 0.155]}>
            <boxGeometry args={[0.15, 0.042, 0.06]} />
            <meshStandardMaterial color="#9fb3be" roughness={0.78} />
          </mesh>

          {/* Friendly eyes */}
          <mesh position={[-0.055, 0.025, 0.155]}>
            <sphereGeometry args={[0.022, 8, 8]} />
            <meshStandardMaterial color="#102133" />
          </mesh>
          <mesh position={[0.055, 0.025, 0.155]}>
            <sphereGeometry args={[0.022, 8, 8]} />
            <meshStandardMaterial color="#102133" />
          </mesh>

          {/* Wavy silver-gray hair crown */}
          <mesh position={[0, 0.075, -0.04]}>
            <sphereGeometry args={[0.185, 14, 12]} />
            <meshStandardMaterial color="#8fa3ae" roughness={0.82} flatShading />
          </mesh>

          {/* Signature teal philosopher headband */}
          <mesh position={[0, 0.095, 0]} rotation={[Math.PI / 2 - 0.12, 0, 0]}>
            <torusGeometry args={[0.176, 0.028, 8, 22]} />
            <meshStandardMaterial color="#14b8a6" roughness={0.45} />
          </mesh>
          {/* Trailing teal headband ribbons */}
          <mesh position={[-0.06, 0.04, -0.2]} rotation={[0.45, 0, -0.25]}>
            <boxGeometry args={[0.042, 0.22, 0.014]} />
            <meshStandardMaterial color="#14b8a6" roughness={0.48} />
          </mesh>
          <mesh position={[0.04, 0.02, -0.21]} rotation={[0.5, 0, 0.22]}>
            <boxGeometry args={[0.036, 0.18, 0.014]} />
            <meshStandardMaterial color="#0d9488" roughness={0.48} />
          </mesh>

          {/* Coral laurel leaf accents on sides */}
          <mesh position={[0.17, 0.12, 0.05]} rotation={[0, 0.2, -0.5]}>
            <boxGeometry args={[0.03, 0.09, 0.05]} />
            <meshStandardMaterial color="#f46b45" roughness={0.5} />
          </mesh>
          <mesh position={[-0.17, 0.12, 0.05]} rotation={[0, -0.2, 0.5]}>
            <boxGeometry args={[0.03, 0.09, 0.05]} />
            <meshStandardMaterial color="#f46b45" roughness={0.5} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
