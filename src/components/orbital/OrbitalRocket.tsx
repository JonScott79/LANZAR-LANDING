/*
    OrbitalRocket.tsx

    Authentic 1950s retro-futuristic rocket orbiting the LANZAR planet.

    Responsibilities

    - Build smooth ogive fuselage (LatheGeometry), coral fins, porthole, nozzle
    - Animate glowing gold/coral multi-layer engine plume
    - Follow tilted elliptical orbit smoothly in sync with the illuminated trail
*/

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getOrbitPoint, getOrbitQuaternion } from './orbitMath';

// =====================================
// Props
// =====================================

interface OrbitalRocketProps {
  reducedMotion: boolean;
  orbitState: React.MutableRefObject<{
    theta: number;
    introReveal: number;
    rocketScale: number;
  }>;
}

// =====================================
// Component
// =====================================

export function OrbitalRocket({ reducedMotion, orbitState }: OrbitalRocketProps) {
  const rocketRef = useRef<THREE.Group>(null);
  const innerFlameRef = useRef<THREE.Mesh>(null);
  const outerFlameRef = useRef<THREE.Mesh>(null);
  const sparkGroupRef = useRef<THREE.Group>(null);

  // Smooth classic 1950s ogive fuselage profile
  const { bodyGeo, noseGeo, finGeo } = useMemo(() => {
    const bodyPts: THREE.Vector2[] = [
      new THREE.Vector2(0.068, -0.32),
      new THREE.Vector2(0.095, -0.22),
      new THREE.Vector2(0.118, -0.06),
      new THREE.Vector2(0.115, 0.12),
      new THREE.Vector2(0.094, 0.25)
    ];
    const bGeo = new THREE.LatheGeometry(bodyPts, 24);

    const nosePts: THREE.Vector2[] = [
      new THREE.Vector2(0.094, 0.25),
      new THREE.Vector2(0.068, 0.35),
      new THREE.Vector2(0.032, 0.43),
      new THREE.Vector2(0.002, 0.48)
    ];
    const nGeo = new THREE.LatheGeometry(nosePts, 24);

    // Swept-back curved Atomic-Age tail fin shape
    const shape = new THREE.Shape();
    shape.moveTo(0.085, -0.05);
    shape.quadraticCurveTo(0.22, -0.11, 0.26, -0.28);
    shape.quadraticCurveTo(0.27, -0.36, 0.22, -0.39);
    shape.quadraticCurveTo(0.14, -0.33, 0.08, -0.29);
    shape.closePath();

    const fGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.016,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.005,
      bevelSegments: 2
    });
    fGeo.translate(0, 0, -0.008);

    return { bodyGeo: bGeo, noseGeo: nGeo, finGeo: fGeo };
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const { theta, rocketScale } = orbitState.current;

    if (rocketRef.current) {
      const pos = getOrbitPoint(theta);
      const quat = getOrbitQuaternion(theta);
      rocketRef.current.position.copy(pos);
      rocketRef.current.quaternion.copy(quat);
      rocketRef.current.scale.setScalar(rocketScale * 0.96);
    }

    if (!reducedMotion) {
      const flicker = 0.88 + Math.sin(t * 28) * 0.14 + Math.cos(t * 17) * 0.08;
      if (innerFlameRef.current) {
        innerFlameRef.current.scale.set(0.95, flicker * 1.05, 0.95);
      }
      if (outerFlameRef.current) {
        outerFlameRef.current.scale.set(1.0 + (flicker - 1) * 0.5, flicker * 1.18, 1.0 + (flicker - 1) * 0.5);
      }
      if (sparkGroupRef.current) {
        sparkGroupRef.current.children.forEach((child, idx) => {
          const cycle = ((t * 3.4 + idx * 0.33) % 1);
          child.position.y = -0.44 - cycle * 0.65;
          const s = (1 - cycle) * 0.95;
          child.scale.setScalar(Math.max(s, 0.01));
        });
      }
    }
  });

  return (
    <group ref={rocketRef}>
      {/* Cream / brushed silver metallic hull */}
      <mesh geometry={bodyGeo}>
        <meshStandardMaterial
          color="#f7f1e3"
          metalness={0.42}
          roughness={0.26}
        />
      </mesh>

      {/* Coral retro nose cone cap */}
      <mesh geometry={noseGeo}>
        <meshStandardMaterial
          color="#f46b45"
          metalness={0.22}
          roughness={0.3}
        />
      </mesh>

      {/* Gold fuselage accent collar bands */}
      <mesh position={[0, 0.245, 0]}>
        <cylinderGeometry args={[0.098, 0.102, 0.024, 24]} />
        <meshStandardMaterial
          color="#f5c444"
          metalness={0.68}
          roughness={0.24}
          emissive="#f5c444"
          emissiveIntensity={0.2}
        />
      </mesh>
      <mesh position={[0, -0.22, 0]}>
        <cylinderGeometry args={[0.1, 0.09, 0.02, 24]} />
        <meshStandardMaterial color="#f5c444" metalness={0.65} roughness={0.25} />
      </mesh>

      {/* Circular brass-rimmed porthole on both visible sides */}
      {[1, -1].map((side) => (
        <group key={side} position={[side * 0.112, 0.055, 0]} rotation={[0, 0, side * -Math.PI / 2]}>
          <mesh>
            <cylinderGeometry args={[0.044, 0.044, 0.022, 18]} />
            <meshStandardMaterial color="#f5c444" metalness={0.75} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.008, 0]}>
            <cylinderGeometry args={[0.032, 0.032, 0.014, 18]} />
            <meshStandardMaterial
              color="#7dd3fc"
              emissive="#38bdf8"
              emissiveIntensity={1.9}
              roughness={0.12}
            />
          </mesh>
        </group>
      ))}

      {/* Three swept coral tail fins + gold wingtip pods */}
      {[0, 1, 2].map((i) => (
        <group key={i} rotation={[0, (i * Math.PI * 2) / 3, 0]}>
          <mesh geometry={finGeo}>
            <meshStandardMaterial
              color="#f46b45"
              metalness={0.24}
              roughness={0.34}
            />
          </mesh>
          <mesh position={[0.24, -0.34, 0]}>
            <capsuleGeometry args={[0.018, 0.06, 6, 8]} />
            <meshStandardMaterial color="#f5c444" metalness={0.65} roughness={0.25} />
          </mesh>
        </group>
      ))}

      {/* Dark metallic engine bell */}
      <mesh position={[0, -0.355, 0]}>
        <cylinderGeometry args={[0.054, 0.072, 0.08, 16]} />
        <meshStandardMaterial color="#1e293b" metalness={0.78} roughness={0.28} />
      </mesh>

      {/* Inner bright cream-gold thruster flame */}
      <mesh ref={innerFlameRef} position={[0, -0.5, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.048, 0.24, 14]} />
        <meshBasicMaterial
          color="#fef3c7"
          transparent
          opacity={0.94}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Outer translucent coral-orange glow plume */}
      <mesh ref={outerFlameRef} position={[0, -0.58, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.085, 0.44, 14]} />
        <meshBasicMaterial
          color="#f46b45"
          transparent
          opacity={0.62}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Animated exhaust ember particles */}
      <group ref={sparkGroupRef}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[0, -0.5 - i * 0.16, 0]}>
            <sphereGeometry args={[0.022, 8, 8]} />
            <meshBasicMaterial
              color={i % 2 === 0 ? '#f5c444' : '#f46b45'}
              transparent
              opacity={0.75}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}
      </group>

      {/* Subtle warm engine light */}
      <pointLight position={[0, -0.46, 0]} color="#ff9d5c" intensity={1.8} distance={2.8} decay={2} />
    </group>
  );
}
