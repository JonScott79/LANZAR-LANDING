/*
    Starfield.tsx

    Deep-space starfield, distant Atomic Age moons, and soft ambient backdrop glow.

    Responsibilities

    - Render dual-layer twinkling starfield using lightweight THREE.Points
    - Frame the planet with a distant ringed turquoise orbiter and coral moon
    - Add a subtle deep-teal atmospheric backdrop glow behind the hero world
*/

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// =====================================
// Props
// =====================================

interface StarfieldProps {
  reducedMotion: boolean;
  isCompact?: boolean;
}

// =====================================
// Deterministic Random Helper
// =====================================

function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// =====================================
// Component
// =====================================

export function Starfield({ reducedMotion, isCompact = false }: StarfieldProps) {
  const starGroupRef = useRef<THREE.Group>(null);
  const brightStarsMatRef = useRef<THREE.PointsMaterial>(null);
  const ringedMoonRef = useRef<THREE.Group>(null);
  const coralMoonRef = useRef<THREE.Mesh>(null);

  const { positions, colors } = useMemo(() => {
    const rand = seededRandom(19552075);

    const farCount = isCompact ? 480 : 950;
    const brightCount = isCompact ? 105 : 190;
    const total = farCount + brightCount;
    const pos = new Float32Array(total * 3);
    const col = new Float32Array(total * 3);

    // Distant crisp white/cool stars
    const cool = new THREE.Color('#dbeafe');
    for (let i = 0; i < farCount; i++) {
      const r = 24 + rand() * 38;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi);
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      const dim = 0.72 + rand() * 0.25;
      col[i * 3] = cool.r * dim;
      col[i * 3 + 1] = cool.g * dim;
      col[i * 3 + 2] = cool.b * dim;
    }

    // Accent Atomic Age stars (warm gold, cream, pale cyan)
    const palette = [
      new THREE.Color('#fbf7ee'),
      new THREE.Color('#f5c444'),
      new THREE.Color('#7dd3fc'),
      new THREE.Color('#ffb59e')
    ];
    for (let i = 0; i < brightCount; i++) {
      const idx = farCount + i;
      const r = 18 + rand() * 28;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      pos[idx * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[idx * 3 + 1] = r * Math.cos(phi);
      pos[idx * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      const c = palette[Math.floor(rand() * palette.length)];
      col[idx * 3] = c.r;
      col[idx * 3 + 1] = c.g;
      col[idx * 3 + 2] = c.b;
    }

    return { positions: pos, colors: col };
  }, [isCompact]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (starGroupRef.current) {
      starGroupRef.current.rotation.y += dt * 0.008;
    }
    if (brightStarsMatRef.current) {
      brightStarsMatRef.current.opacity = 0.78 + Math.sin(t * 1.4) * 0.14;
    }
    if (ringedMoonRef.current) {
      ringedMoonRef.current.rotation.y += dt * 0.09;
      ringedMoonRef.current.position.y = 2.65 + Math.sin(t * 0.45) * 0.12;
    }
    if (coralMoonRef.current) {
      coralMoonRef.current.rotation.y += dt * 0.06;
    }
  });

  return (
    <group>
      {/* Unified single-draw-call starfield (backdrop glow handled by CSS) */}
      <group ref={starGroupRef}>
        <points>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[positions, 3]}
            />
            <bufferAttribute
              attach="attributes-color"
              args={[colors, 3]}
            />
          </bufferGeometry>
          <pointsMaterial
            ref={brightStarsMatRef}
            vertexColors
            size={0.16}
            sizeAttenuation
            transparent
            opacity={0.92}
            depthWrite={false}
          />
        </points>
      </group>

      {/* Distant stylized ringed turquoise orbiter (upper-right background) */}
      <group ref={ringedMoonRef} position={[5.6, 2.75, -8.2]} rotation={[0.42, 0, -0.45]}>
        <mesh>
          <sphereGeometry args={[0.46, 24, 24]} />
          <meshLambertMaterial
            color="#2dd4bf"
            emissive="#0d5f68"
            emissiveIntensity={0.5}
          />
        </mesh>
        {/* Inner golden band ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.76, 0.034, 10, 48]} />
          <meshLambertMaterial
            color="#f5c444"
            emissive="#f5c444"
            emissiveIntensity={0.45}
          />
        </mesh>
        {/* Outer translucent ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.84, 1.1, 48]} />
          <meshBasicMaterial
            color="#fde68a"
            transparent
            opacity={0.45}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Distant warm coral-terracotta moon (lower-left background, clear of planet rim) */}
      <mesh ref={coralMoonRef} position={[-6.45, -2.05, -8.8]}>
        <sphereGeometry args={[0.58, 24, 24]} />
        <meshLambertMaterial
          color="#e88362"
          emissive="#6d2a1c"
          emissiveIntensity={0.32}
        />
      </mesh>
    </group>
  );
}
