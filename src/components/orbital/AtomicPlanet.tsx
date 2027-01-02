/*
    AtomicPlanet.tsx

    Rotating stylized Atomic Age planet with Fresnel atmosphere & floating clouds.

    Responsibilities

    - Mount procedural topographic planet textures (color, bump, roughness)
    - Attach interactive PlanetArchitecture landmarks directly to the globe
    - Pause or slow idle spin when inspecting/hovering a landmark
    - Render softly feathered teal/gold atmospheric rim glow & drifting clouds
*/

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PLANET_RADIUS, latLonToVector3 } from './orbitMath';
import { createPlanetTextures } from './planetTexture';
import { PlanetArchitecture } from './PlanetArchitecture';

// =====================================
// Props
// =====================================

interface AtomicPlanetProps {
  reducedMotion: boolean;
  isCompact?: boolean;
  showLandmarks?: boolean;
  hoveredId: string | null;
  focusedId: string | null;
  onHoverLandmark: (id: string | null) => void;
  onSelectLandmark: (id: string) => void;
  onEnterInterior: (buildingId: string) => void;
  onClickCharacter?: (buildingId: string) => void;
  landmarkGroupRefs: React.MutableRefObject<Record<string, THREE.Group | null>>;
  introState: React.MutableRefObject<{
    planetScale: number;
    planetIntroSpin: number;
  }>;
}

// =====================================
// Cloud Definitions
// =====================================

interface CloudSpec {
  lat: number;
  lon: number;
  alt: number;
  scale: number;
}

const CLOUDS: CloudSpec[] = [
  { lat: 36, lon: 22, alt: 0.56, scale: 0.88 },
  { lat: -8, lon: 22, alt: 0.52, scale: 0.82 },
  { lat: 18, lon: -62, alt: 0.58, scale: 0.96 },
  { lat: -28, lon: -42, alt: 0.54, scale: 0.84 },
  { lat: 52, lon: 102, alt: 0.56, scale: 0.9 },
  { lat: -22, lon: 98, alt: 0.58, scale: 0.82 },
  { lat: 12, lon: 118, alt: 0.58, scale: 0.92 },
  { lat: 38, lon: -120, alt: 0.56, scale: 0.86 },
  { lat: -36, lon: -102, alt: 0.52, scale: 0.82 },
  { lat: 6, lon: -165, alt: 0.56, scale: 0.94 }
];

function CloudPuff({ spec }: { spec: CloudSpec }) {
  const pos = useMemo(
    () => latLonToVector3(spec.lat, spec.lon, PLANET_RADIUS + spec.alt),
    [spec.lat, spec.lon, spec.alt]
  );
  const quat = useMemo(() => {
    const normal = pos.clone().normalize();
    return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
  }, [pos]);

  return (
    <group position={pos} quaternion={quat} scale={spec.scale}>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.11, 10, 10]} />
        <meshLambertMaterial color="#fbf7ee" />
      </mesh>
      <mesh position={[0.095, -0.015, 0.02]}>
        <sphereGeometry args={[0.082, 10, 10]} />
        <meshLambertMaterial color="#f2ead9" />
      </mesh>
      <mesh position={[-0.095, -0.018, -0.015]}>
        <sphereGeometry args={[0.078, 10, 10]} />
        <meshLambertMaterial color="#fbf7ee" />
      </mesh>
      <mesh position={[0.03, 0.055, -0.02]}>
        <sphereGeometry args={[0.068, 10, 10]} />
        <meshLambertMaterial color="#ffffff" />
      </mesh>
    </group>
  );
}

// =====================================
// Fresnel Atmosphere Shaders
// =====================================

const ATMOSPHERE_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const ATMOSPHERE_FRAGMENT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    float ndotv = dot(normalize(vNormal), normalize(vViewDir));
    float innerRim = pow(clamp(1.0 - max(ndotv, 0.0), 0.0, 1.0), 2.8);
    float outerFade = smoothstep(0.0, 0.42, max(ndotv, 0.0));
    float glow = innerRim * (0.35 + 0.65 * outerFade);

    vec3 teal = vec3(0.14, 0.82, 0.92);
    vec3 gold = vec3(0.96, 0.77, 0.34);
    float warmFactor = smoothstep(-0.2, 0.85, vNormal.x * 0.65 + vNormal.y * 0.55);
    vec3 color = mix(teal, gold, warmFactor * 0.34);
    gl_FragColor = vec4(color, glow * 0.54);
  }
`;

const HALO_FRAGMENT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    float rim = max(dot(normalize(-vNormal), normalize(vViewDir)), 0.0);
    float glow = pow(rim, 4.2);
    vec3 teal = vec3(0.12, 0.76, 0.88);
    gl_FragColor = vec4(teal, glow * 0.40);
  }
`;

// =====================================
// Component
// =====================================

export function AtomicPlanet({
  reducedMotion,
  isCompact = false,
  showLandmarks = true,
  hoveredId,
  focusedId,
  onHoverLandmark,
  onSelectLandmark,
  onEnterInterior,
  onClickCharacter,
  landmarkGroupRefs,
  introState
}: AtomicPlanetProps) {
  const rootRef = useRef<THREE.Group>(null);
  const cloudsRef = useRef<THREE.Group>(null);
  const spinAngleRef = useRef(-0.32);

  const textures = useMemo(
    () => createPlanetTextures(isCompact ? 'compact' : 'standard'),
    [isCompact]
  );

  useEffect(() => {
    return () => {
      textures.colorMap.dispose();
      textures.bumpMap.dispose();
      textures.roughnessMap.dispose();
    };
  }, [textures]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    if (!reducedMotion && !focusedId) {
      // Gently slow spin when hovering so buildings don't slip away from the cursor
      const speed = hoveredId ? 0.015 : 0.058;
      spinAngleRef.current += dt * speed;
    }

    if (rootRef.current) {
      const s = introState.current.planetScale;
      rootRef.current.scale.setScalar(s);
      rootRef.current.rotation.y = spinAngleRef.current + introState.current.planetIntroSpin;
      rootRef.current.rotation.z = 0.14;
      rootRef.current.rotation.x = 0.08;
    }

    if (cloudsRef.current && !reducedMotion) {
      cloudsRef.current.rotation.y += dt * (focusedId ? 0.012 : 0.028);
    }
  });

  return (
    <group ref={rootRef}>
      {/* Stylized topographic planet sphere (blocks raycasts to far-hemisphere landmarks) */}
      <mesh
        rotation={[0, -Math.PI / 2, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
        }}
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        <sphereGeometry args={[PLANET_RADIUS, isCompact ? 48 : 64, isCompact ? 36 : 48]} />
        <meshStandardMaterial
          map={textures.colorMap}
          bumpMap={textures.bumpMap}
          bumpScale={0.048}
          roughnessMap={textures.roughnessMap}
          roughness={0.95}
          metalness={0.06}
        />
      </mesh>

      {/* Interactive Atomic Age landmarks */}
      {showLandmarks && (
        <PlanetArchitecture
          reducedMotion={reducedMotion}
          hoveredId={hoveredId}
          focusedId={focusedId}
          onHoverLandmark={onHoverLandmark}
          onSelectLandmark={onSelectLandmark}
          onEnterInterior={onEnterInterior}
          onClickCharacter={onClickCharacter}
          landmarkGroupRefs={landmarkGroupRefs}
        />
      )}

      {/* Drifting mid-century low-poly clouds */}
      <group ref={cloudsRef}>
        {CLOUDS.map((spec, idx) => (
          <CloudPuff key={idx} spec={spec} />
        ))}
      </group>

      {/* Soft feathered surface rim glow */}
      <mesh scale={1.018}>
        <sphereGeometry args={[PLANET_RADIUS, 48, 36]} />
        <shaderMaterial
          vertexShader={ATMOSPHERE_VERTEX}
          fragmentShader={ATMOSPHERE_FRAGMENT}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Outer feathered atmospheric aura */}
      <mesh scale={1.2}>
        <sphereGeometry args={[PLANET_RADIUS, 48, 36]} />
        <shaderMaterial
          vertexShader={ATMOSPHERE_VERTEX}
          fragmentShader={HALO_FRAGMENT}
          side={THREE.BackSide}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}
