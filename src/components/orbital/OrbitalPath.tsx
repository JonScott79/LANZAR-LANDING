/*
    OrbitalPath.tsx

    Pure atmospheric rocket-drawn orbital trajectory.

    Responsibilities

    - Render the primary illuminated orbital tube with custom GLSL comet wake
    - Render a faint secondary inclined ring echoing the LANZAR ATOM motif
*/

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  getOrbitPoint,
  getSecondaryOrbitPoint,
  normalizePhase
} from './orbitMath';

// =====================================
// Props
// =====================================

interface OrbitalPathProps {
  orbitState: React.MutableRefObject<{
    theta: number;
    introReveal: number;
    rocketScale: number;
  }>;
}

// =====================================
// Orbital Trail Shaders
// =====================================

const TRAIL_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const TRAIL_FRAGMENT = /* glsl */ `
  uniform float uReveal;
  uniform float uRocketPhase;
  varying vec2 vUv;

  void main() {
    float p = fract(vUv.x);

    // Distance behind the rocket head along [0, 1)
    float distBehind = fract(uRocketPhase - p);

    // Progressive draw mask during entrance sequence
    float revealMask = smoothstep(uReveal + 0.015, uReveal - 0.025, p);
    if (uReveal >= 0.995) {
      revealMask = 1.0;
    }

    // Bright coral -> gold comet wake directly behind the rocket
    float wake = exp(-distBehind * 6.5);
    float midWake = exp(-distBehind * 2.4);

    vec3 baseTeal = vec3(0.16, 0.72, 0.88);
    vec3 gold = vec3(0.96, 0.77, 0.27);
    vec3 coral = vec3(0.96, 0.42, 0.27);

    vec3 color = mix(baseTeal, gold, midWake * 0.85);
    color = mix(color, coral, wake * 0.68);

    float alpha = (0.34 + midWake * 0.34 + wake * 0.32) * revealMask;
    gl_FragColor = vec4(color, alpha);
  }
`;

// =====================================
// Component
// =====================================

export function OrbitalPath({ orbitState }: OrbitalPathProps) {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const { primaryGeo, secondaryGeo } = useMemo(() => {
    const primaryPts: THREE.Vector3[] = [];
    const secondaryPts: THREE.Vector3[] = [];
    const segs = 160;
    for (let i = 0; i < segs; i++) {
      const theta = (i / segs) * Math.PI * 2;
      primaryPts.push(getOrbitPoint(theta));
      secondaryPts.push(getSecondaryOrbitPoint(theta));
    }

    const pCurve = new THREE.CatmullRomCurve3(primaryPts, true);
    const sCurve = new THREE.CatmullRomCurve3(secondaryPts, true);

    return {
      primaryGeo: new THREE.TubeGeometry(pCurve, 180, 0.022, 8, true),
      secondaryGeo: new THREE.TubeGeometry(sCurve, 140, 0.008, 6, true)
    };
  }, []);

  const uniforms = useMemo(
    () => ({
      uReveal: { value: 0 },
      uRocketPhase: { value: 0 }
    }),
    []
  );

  useFrame(() => {
    const { theta, introReveal } = orbitState.current;
    const rocketPhase = normalizePhase(theta / (Math.PI * 2));

    if (matRef.current) {
      matRef.current.uniforms.uReveal.value = introReveal;
      matRef.current.uniforms.uRocketPhase.value = rocketPhase;
    }
  });

  return (
    <group>
      {/* Primary rocket-drawn illuminated orbital trajectory */}
      <mesh geometry={primaryGeo}>
        <shaderMaterial
          ref={matRef}
          vertexShader={TRAIL_VERTEX}
          fragmentShader={TRAIL_FRAGMENT}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Secondary faint inclined Atomic-Age orbital hairline */}
      <mesh geometry={secondaryGeo}>
        <meshBasicMaterial
          color="#38bdf8"
          transparent
          opacity={0.18}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}
