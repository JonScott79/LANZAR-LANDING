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

  const { farPositions, brightPositions, brightColors, glowTexture } = useMemo(() => {
    const rand = seededRandom(19552075);

    // Distant crisp white/cool stars
    const farCount = isCompact ? 480 : 950;
    const farPos = new Float32Array(farCount * 3);
    for (let i = 0; i < farCount; i++) {
      const r = 24 + rand() * 38;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      farPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      farPos[i * 3 + 1] = r * Math.cos(phi);
      farPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }

    // Accent Atomic Age stars (warm gold, cream, pale cyan)
    const palette = [
      new THREE.Color('#fbf7ee'),
      new THREE.Color('#f5c444'),
      new THREE.Color('#7dd3fc'),
      new THREE.Color('#ffb59e')
    ];
    const brightCount = isCompact ? 105 : 190;
    const bPos = new Float32Array(brightCount * 3);
    const bCol = new Float32Array(brightCount * 3);
    for (let i = 0; i < brightCount; i++) {
      const r = 18 + rand() * 28;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      bPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      bPos[i * 3 + 1] = r * Math.cos(phi);
      bPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      const col = palette[Math.floor(rand() * palette.length)];
      bCol[i * 3] = col.r;
      bCol[i * 3 + 1] = col.g;
      bCol[i * 3 + 2] = col.b;
    }

    // Soft radial glow sprite texture for backdrop depth
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 128);
    grad.addColorStop(0, 'rgba(20, 184, 166, 0.24)');
    grad.addColorStop(0.35, 'rgba(56, 189, 248, 0.08)');
    grad.addColorStop(0.7, 'rgba(11, 21, 34, 0.02)');
    grad.addColorStop(1, 'rgba(8, 16, 28, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    const gTex = new THREE.CanvasTexture(canvas);

    return {
      farPositions: farPos,
      brightPositions: bPos,
      brightColors: bCol,
      glowTexture: gTex
    };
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
      {/* Subtle deep-space radial nebula halo behind the hero planet */}
      <sprite position={[0, 0.1, -6.5]} scale={[15.5, 15.5, 1]}>
        <spriteMaterial
          map={glowTexture}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>

      {/* Dual-layer starfield */}
      <group ref={starGroupRef}>
        <points>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[farPositions, 3]}
            />
          </bufferGeometry>
          <pointsMaterial
            color="#f1f5f9"
            size={0.11}
            sizeAttenuation
            transparent
            opacity={0.85}
            depthWrite={false}
          />
        </points>

        <points>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[brightPositions, 3]}
            />
            <bufferAttribute
              attach="attributes-color"
              args={[brightColors, 3]}
            />
          </bufferGeometry>
          <pointsMaterial
            ref={brightStarsMatRef}
            vertexColors
            size={0.22}
            sizeAttenuation
            transparent
            opacity={0.94}
            depthWrite={false}
          />
        </points>
      </group>

      {/* Distant stylized ringed turquoise orbiter (upper-right background) */}
      <group ref={ringedMoonRef} position={[5.6, 2.75, -8.2]} rotation={[0.42, 0, -0.45]}>
        <mesh>
          <sphereGeometry args={[0.46, 24, 24]} />
          <meshStandardMaterial
            color="#2dd4bf"
            roughness={0.55}
            metalness={0.1}
            emissive="#0d5f68"
            emissiveIntensity={0.5}
          />
        </mesh>
        {/* Inner golden band ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.76, 0.034, 10, 48]} />
          <meshStandardMaterial
            color="#f5c444"
            roughness={0.35}
            metalness={0.4}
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
        <meshStandardMaterial
          color="#e88362"
          roughness={0.82}
          metalness={0.05}
          emissive="#6d2a1c"
          emissiveIntensity={0.32}
        />
      </mesh>
    </group>
  );
}
