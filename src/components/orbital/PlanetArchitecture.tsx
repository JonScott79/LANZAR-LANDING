/*
    PlanetArchitecture.tsx

    Atomic Age civilization mounted onto the LANZAR planet via BuildingConfig.

    Responsibilities

    - Render every destination building through the reusable InteractiveBuilding wrapper
    - Mount physical illuminated BuildingSignage on all enabled destinations
    - Equip PYTHOS Observatory with waving 3D Pythos character + clickable Entrance
    - Preserve the elevated curved monorail with moving shuttle and miniature city clusters
*/

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  PLANET_RADIUS,
  getSurfaceTransform,
  latLonToVector3,
  sampleGreatCircleArc
} from './orbitMath';
import { LANDMARK_SITES } from './planetTexture';
import {
  ALL_BUILDINGS,
  isBuildingEnabled,
  type BuildingConfig
} from '../../config/buildings';
import { InteractiveBuilding } from '../buildings/InteractiveBuilding';
import { BuildingSignage } from '../buildings/BuildingSignage';
import { BuildingCharacter } from '../buildings/BuildingCharacter';
import { BuildingEntrance } from '../buildings/BuildingEntrance';

// =====================================
// Props
// =====================================

interface PlanetArchitectureProps {
  reducedMotion: boolean;
  hoveredId: string | null;
  focusedId: string | null;
  onHoverLandmark: (id: string | null) => void;
  onSelectLandmark: (id: string) => void;
  onEnterInterior: (buildingId: string) => void;
  onClickCharacter?: (buildingId: string) => void;
  landmarkGroupRefs: React.MutableRefObject<Record<string, THREE.Group | null>>;
}

// =====================================
// Static Surface Mount Helper
// =====================================

function SurfaceMount({
  lat,
  lon,
  yaw = 0,
  embed = 0.04,
  scale = 1,
  children
}: {
  lat: number;
  lon: number;
  yaw?: number;
  embed?: number;
  scale?: number;
  children: React.ReactNode;
}) {
  const { position, quaternion } = useMemo(
    () => getSurfaceTransform(lat, lon, PLANET_RADIUS, embed, yaw),
    [lat, lon, embed, yaw]
  );

  return (
    <group position={position} quaternion={quaternion} scale={scale}>
      {children}
    </group>
  );
}

// =====================================
// 1. LANZAR Headquarters — Googie Space-Age Tower
// =====================================

function GoogieTowerModel({
  reducedMotion,
  active,
  isFocused = false,
  onEnterInterior
}: {
  reducedMotion: boolean;
  active: boolean;
  isFocused?: boolean;
  onEnterInterior?: () => void;
}) {
  const beaconRef = useRef<THREE.MeshStandardMaterial>(null);
  const windowRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame((state) => {
    if (beaconRef.current) {
      const pulse = reducedMotion
        ? 1
        : 0.65 + 0.55 * (0.5 + 0.5 * Math.sin(state.clock.elapsedTime * 3.8));
      beaconRef.current.emissiveIntensity = pulse * (active ? 3.2 : 2.1);
    }
    if (windowRef.current) {
      windowRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        windowRef.current.emissiveIntensity,
        active ? 2.8 : 1.55,
        0.14
      );
    }
  });

  return (
    <group>
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.24, 0.29, 0.1, 18]} />
        <meshStandardMaterial color="#fbf7ee" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.095, 0]}>
        <cylinderGeometry args={[0.19, 0.21, 0.03, 18]} />
        <meshStandardMaterial color="#f5c444" roughness={0.4} metalness={0.35} />
      </mesh>

      {[0, 1, 2].map((i) => {
        const angle = (i / 3) * Math.PI * 2;
        return (
          <group key={i} rotation={[0, angle, 0]}>
            <mesh position={[0.095, 0.36, 0]} rotation={[0, 0, 0.18]}>
              <boxGeometry args={[0.038, 0.62, 0.05]} />
              <meshStandardMaterial color="#fbf7ee" roughness={0.5} metalness={0.18} />
            </mesh>
            <mesh position={[0.135, 0.22, 0]} rotation={[0, 0, -0.34]}>
              <boxGeometry args={[0.02, 0.24, 0.026]} />
              <meshStandardMaterial color="#f46b45" roughness={0.45} />
            </mesh>
          </group>
        );
      })}

      <mesh position={[0, 0.36, 0]}>
        <cylinderGeometry args={[0.048, 0.062, 0.6, 12]} />
        <meshStandardMaterial color="#162c44" roughness={0.35} metalness={0.45} />
      </mesh>

      <mesh position={[0, 0.42, 0]}>
        <cylinderGeometry args={[0.095, 0.075, 0.04, 16]} />
        <meshStandardMaterial
          color="#f5c444"
          emissive="#f5c444"
          emissiveIntensity={active ? 1.8 : 0.9}
          roughness={0.3}
        />
      </mesh>

      <mesh position={[0, 0.66, 0]}>
        <cylinderGeometry args={[0.25, 0.11, 0.065, 24]} />
        <meshStandardMaterial color="#fbf7ee" roughness={0.38} metalness={0.22} />
      </mesh>

      <mesh position={[0, 0.715, 0]}>
        <cylinderGeometry args={[0.245, 0.245, 0.055, 24]} />
        <meshStandardMaterial
          ref={windowRef}
          color="#7dd3fc"
          emissive="#38bdf8"
          emissiveIntensity={1.55}
          roughness={0.18}
          metalness={0.2}
        />
      </mesh>

      <mesh position={[0, 0.765, 0]}>
        <cylinderGeometry args={[0.095, 0.275, 0.065, 24]} />
        <meshStandardMaterial color="#f46b45" roughness={0.36} metalness={0.2} />
      </mesh>

      <mesh position={[0, 0.85, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.115, 0.012, 8, 24]} />
        <meshStandardMaterial color="#f5c444" metalness={0.55} roughness={0.28} />
      </mesh>

      <mesh position={[0, 0.96, 0]}>
        <cylinderGeometry args={[0.008, 0.026, 0.36, 10]} />
        <meshStandardMaterial color="#fbf7ee" metalness={0.5} roughness={0.25} />
      </mesh>

      <mesh position={[0, 1.15, 0]}>
        <sphereGeometry args={[0.032, 12, 12]} />
        <meshStandardMaterial
          ref={beaconRef}
          color="#ff9068"
          emissive="#f46b45"
          emissiveIntensity={1.8}
        />
      </mesh>

      {isFocused && onEnterInterior && (
        <BuildingEntrance
          accentColor="#f5c444"
          active={active}
          interactive={isFocused}
          reducedMotion={reducedMotion}
          position={[0, 0.08, 0.25]}
          onEnter={onEnterInterior}
        />
      )}
    </group>
  );
}

// =====================================
// 2. PYTHOS Observatory (First Complete Exterior + Character + Door)
// =====================================

function GeodesicObservatoryModel({
  active,
  isFocused,
  reducedMotion,
  showInteractiveExtras = false,
  onEnterInterior,
  onClickCharacter
}: {
  active: boolean;
  isFocused: boolean;
  reducedMotion: boolean;
  showInteractiveExtras?: boolean;
  onEnterInterior?: () => void;
  onClickCharacter?: () => void;
}) {
  return (
    <group>
      {/* Expanded stepped observatory terrace plaza */}
      <mesh position={[0, 0.035, 0.04]}>
        <cylinderGeometry args={[0.36, 0.42, 0.09, 20]} />
        <meshStandardMaterial color="#e6dcc8" roughness={0.74} />
      </mesh>
      <mesh position={[0, 0.082, 0]}>
        <cylinderGeometry args={[0.26, 0.28, 0.024, 18]} />
        <meshStandardMaterial color="#102133" roughness={0.5} />
      </mesh>

      {/* Glowing teal-cyan interior core visible through geodesic glazing */}
      <mesh position={[0, 0.09, 0]}>
        <sphereGeometry args={[0.21, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial
          color="#5eead4"
          emissive="#14b8a6"
          emissiveIntensity={active ? 2.4 : 0.95}
          roughness={0.22}
        />
      </mesh>

      {/* Solid faceted geodesic shell */}
      <mesh position={[0, 0.09, 0]}>
        <icosahedronGeometry args={[0.24, 1]} />
        <meshStandardMaterial
          color="#fbf7ee"
          roughness={0.44}
          metalness={0.18}
          flatShading
          transparent
          opacity={0.76}
        />
      </mesh>

      {/* Gold / teal geodesic structural wireframe */}
      <mesh position={[0, 0.09, 0]}>
        <icosahedronGeometry args={[0.246, 1]} />
        <meshBasicMaterial color={active ? '#5eead4' : '#f5c444'} wireframe />
      </mesh>

      {/* Brass-and-navy telescope barrel protruding cleanly upward */}
      <mesh position={[0.12, 0.26, 0.05]} rotation={[0.2, 0.4, -0.78]}>
        <cylinderGeometry args={[0.027, 0.036, 0.27, 12]} />
        <meshStandardMaterial color="#162c44" metalness={0.62} roughness={0.28} />
      </mesh>
      <mesh position={[0.21, 0.34, 0.08]} rotation={[0.2, 0.4, -0.78]}>
        <cylinderGeometry args={[0.034, 0.034, 0.03, 12]} />
        <meshStandardMaterial color="#f5c444" metalness={0.7} roughness={0.22} />
      </mesh>

      {/* Adjoining curved mid-century research wing */}
      <mesh position={[-0.27, 0.09, -0.02]}>
        <boxGeometry args={[0.24, 0.1, 0.16]} />
        <meshStandardMaterial color="#fbf7ee" roughness={0.58} />
      </mesh>
      <mesh position={[-0.27, 0.148, -0.02]}>
        <boxGeometry args={[0.28, 0.02, 0.2]} />
        <meshStandardMaterial color="#14b8a6" roughness={0.42} />
      </mesh>
      <mesh position={[-0.27, 0.095, 0.062]}>
        <boxGeometry args={[0.19, 0.038, 0.01]} />
        <meshStandardMaterial
          color="#fde68a"
          emissive="#f5c444"
          emissiveIntensity={active ? 2.6 : 1.3}
        />
      </mesh>

      {/* Scientific antenna mast */}
      <group position={[-0.31, 0.14, -0.06]}>
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[0.007, 0.012, 0.24, 8]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.55} />
        </mesh>
        <mesh position={[0, 0.25, 0]}>
          <sphereGeometry args={[0.02, 8, 8]} />
          <meshStandardMaterial
            color="#5eead4"
            emissive="#14b8a6"
            emissiveIntensity={active ? 2.6 : 1.2}
          />
        </mesh>
      </group>

      {showInteractiveExtras && (
        <>
          {/* Clickable glowing arched observatory doorway */}
          <BuildingEntrance
            accentColor="#14b8a6"
            active={active}
            interactive={isFocused}
            reducedMotion={reducedMotion}
            position={[0.02, 0.09, 0.24]}
            onEnter={() => onEnterInterior?.()}
          />

          {/* Pythos himself standing on the plaza greeting visitors! */}
          <BuildingCharacter
            variant="pythos"
            mode={active ? 'greet' : 'idle'}
            reducedMotion={reducedMotion}
            scale={0.21}
            position={[0.22, 0.078, 0.24]}
            rotation={[0, -0.25, 0]}
            interactive={isFocused}
            onClick={() => onClickCharacter?.()}
          />
        </>
      )}
    </group>
  );
}

// =====================================
// 3. Communications Facility (Threadline)
// =====================================

function RadarStationModel({
  reducedMotion,
  active,
  isFocused,
  onEnterInterior
}: {
  reducedMotion: boolean;
  active: boolean;
  isFocused: boolean;
  onEnterInterior?: () => void;
}) {
  const dishRef = useRef<THREE.Group>(null);

  const dishGeo = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      pts.push(new THREE.Vector2(t * 0.2, t * t * 0.11));
    }
    return new THREE.LatheGeometry(pts, 20);
  }, []);

  useFrame((state) => {
    if (reducedMotion || !dishRef.current) return;
    dishRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.55) * 0.9;
  });

  return (
    <group>
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.19, 0.24, 0.12, 12]} />
        <meshStandardMaterial color="#162c44" roughness={0.5} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.17, 0]}>
        <cylinderGeometry args={[0.075, 0.11, 0.16, 12]} />
        <meshStandardMaterial color="#fbf7ee" roughness={0.5} />
      </mesh>

      <group ref={dishRef} position={[0, 0.28, 0]}>
        <group rotation={[0.92, 0, 0]}>
          <mesh geometry={dishGeo}>
            <meshStandardMaterial
              color="#fbf7ee"
              roughness={0.35}
              metalness={0.28}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[0, 0.11, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.2, 0.014, 8, 24]} />
            <meshStandardMaterial
              color="#38bdf8"
              emissive="#38bdf8"
              emissiveIntensity={active ? 1.8 : 0.3}
              roughness={0.35}
            />
          </mesh>
          <mesh position={[0, 0.11, 0]}>
            <cylinderGeometry args={[0.01, 0.015, 0.2, 8]} />
            <meshStandardMaterial color="#f5c444" metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.215, 0]}>
            <sphereGeometry args={[0.03, 10, 10]} />
            <meshStandardMaterial
              color="#7dd3fc"
              emissive="#38bdf8"
              emissiveIntensity={active ? 3.2 : 1.9}
            />
          </mesh>
        </group>
      </group>

      <group position={[0.26, 0, -0.1]}>
        <mesh position={[0, 0.26, 0]}>
          <cylinderGeometry args={[0.01, 0.024, 0.52, 8]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.5} roughness={0.3} />
        </mesh>
          <mesh position={[0, 0.52, 0]}>
          <octahedronGeometry args={[0.038, 0]} />
          <meshStandardMaterial
            color="#f5c444"
            emissive="#f5c444"
            emissiveIntensity={active ? 2.6 : 1.3}
          />
        </mesh>
      </group>
      <BuildingEntrance
        accentColor="#38bdf8"
        active={active}
        interactive={isFocused}
        reducedMotion={reducedMotion}
        position={[0, 0.08, 0.21]}
        onEnter={() => onEnterInterior?.()}
      />
    </group>
  );
}

// =====================================
// 4. Launch Complex (LANZAR ID)
// =====================================

function LaunchFacilityModel({
  active,
  isFocused,
  reducedMotion,
  onEnterInterior
}: {
  active: boolean;
  isFocused: boolean;
  reducedMotion: boolean;
  onEnterInterior?: () => void;
}) {
  return (
    <group>
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.32, 0.36, 0.07, 20]} />
        <meshStandardMaterial color="#102542" roughness={0.55} metalness={0.28} />
      </mesh>
      <mesh position={[0, 0.066, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.21, 0.014, 8, 28]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive={active ? '#38bdf8' : '#1d4ed8'}
          emissiveIntensity={active ? 2.4 : 1.15}
        />
      </mesh>

      <group position={[-0.14, 0.06, -0.02]}>
        {[
          [-0.035, -0.035],
          [0.035, -0.035],
          [-0.035, 0.035],
          [0.035, 0.035]
        ].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.25, z]}>
            <boxGeometry args={[0.016, 0.5, 0.016]} />
            <meshStandardMaterial color="#ef4444" roughness={0.45} metalness={0.25} />
          </mesh>
        ))}
        {[0.14, 0.28, 0.42].map((y) => (
          <group key={y}>
            <mesh position={[0, y, 0]}>
              <boxGeometry args={[0.095, 0.016, 0.095]} />
              <meshStandardMaterial color="#ef4444" roughness={0.45} />
            </mesh>
            <mesh position={[0.085, y, 0]}>
              <boxGeometry args={[0.12, 0.012, 0.024]} />
              <meshStandardMaterial color="#fbf7ee" roughness={0.45} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 0.54, 0]}>
          <sphereGeometry args={[0.026, 10, 10]} />
          <meshStandardMaterial
            color="#fef08a"
            emissive="#f5c444"
            emissiveIntensity={active ? 3.1 : 1.8}
          />
        </mesh>
      </group>

      <group position={[0.02, 0.16, 0]}>
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.022, 0.036, 0.22, 12]} />
          <meshStandardMaterial color="#fbf7ee" metalness={0.35} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.22, 0]}>
          <coneGeometry args={[0.022, 0.08, 12]} />
          <meshStandardMaterial color="#1d4ed8" roughness={0.35} />
        </mesh>
        {[0, 1, 2].map((f) => (
          <mesh
            key={f}
            position={[
              Math.cos((f * Math.PI * 2) / 3) * 0.038,
              -0.01,
              Math.sin((f * Math.PI * 2) / 3) * 0.038
            ]}
            rotation={[0, -(f * Math.PI * 2) / 3, 0]}
          >
            <boxGeometry args={[0.032, 0.06, 0.008]} />
            <meshStandardMaterial color="#ef4444" roughness={0.4} />
          </mesh>
        ))}
      </group>

      <mesh position={[0.19, 0.125, -0.13]}>
        <sphereGeometry args={[0.072, 14, 14]} />
        <meshStandardMaterial color="#fbf7ee" roughness={0.4} metalness={0.22} />
      </mesh>
      <mesh position={[0.06, 0.11, -0.22]}>
        <sphereGeometry args={[0.056, 14, 14]} />
        <meshStandardMaterial color="#1d4ed8" roughness={0.38} metalness={0.28} />
      </mesh>

      <BuildingEntrance
        accentColor="#38bdf8"
        active={active}
        interactive={isFocused}
        reducedMotion={reducedMotion}
        position={[0.06, 0.095, 0.26]}
        onEnter={() => onEnterInterior?.()}
      />
    </group>
  );
}

// =====================================
// 5. Design Studio (Web Studio)
// =====================================

function DesignStudioModel({
  active,
  isFocused,
  reducedMotion,
  onEnterInterior
}: {
  active: boolean;
  isFocused: boolean;
  reducedMotion: boolean;
  onEnterInterior?: () => void;
}) {
  return (
    <group>
      <mesh position={[0, 0.032, 0]}>
        <boxGeometry args={[0.38, 0.065, 0.28]} />
        <meshStandardMaterial color="#fbf7ee" roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.115, 0]}>
        <boxGeometry args={[0.31, 0.095, 0.21]} />
        <meshStandardMaterial
          color="#fde68a"
          emissive={active ? '#f46b45' : '#f5c444'}
          emissiveIntensity={active ? 2.15 : 1.15}
          roughness={0.22}
        />
      </mesh>
      <mesh position={[-0.105, 0.195, 0]} rotation={[0, 0, -0.24]}>
        <boxGeometry args={[0.25, 0.024, 0.31]} />
        <meshStandardMaterial color="#f46b45" roughness={0.38} />
      </mesh>
      <mesh position={[0.105, 0.195, 0]} rotation={[0, 0, 0.24]}>
        <boxGeometry args={[0.25, 0.024, 0.31]} />
        <meshStandardMaterial color="#14b8a6" roughness={0.38} />
      </mesh>
      <group position={[0.15, 0.21, 0.1]}>
        <mesh position={[0, 0.11, 0]}>
          <cylinderGeometry args={[0.01, 0.015, 0.22, 8]} />
          <meshStandardMaterial color="#fbf7ee" metalness={0.5} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.23, 0]}>
          <boxGeometry args={[0.1, 0.05, 0.022]} />
          <meshStandardMaterial
            color="#f46b45"
            emissive="#f46b45"
            emissiveIntensity={active ? 2.4 : 0.9}
          />
        </mesh>
      </group>
      <BuildingEntrance
        accentColor="#f46b45"
        active={active}
        interactive={isFocused}
        reducedMotion={reducedMotion}
        position={[0, 0.088, 0.115]}
        onEnter={() => onEnterInterior?.()}
      />
    </group>
  );
}

// =====================================
// 6. Operations Center (Clients & Portal)
// =====================================

function OperationsCenterModel({
  active,
  isFocused,
  reducedMotion,
  onEnterInterior
}: {
  active: boolean;
  isFocused: boolean;
  reducedMotion: boolean;
  onEnterInterior?: () => void;
}) {
  return (
    <group>
      <mesh position={[0, 0.025, 0]}>
        <cylinderGeometry args={[0.26, 0.29, 0.06, 16]} />
        <meshStandardMaterial color="#e6dcc8" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.06, 0]}>
        <torusGeometry args={[0.195, 0.03, 10, 28, Math.PI]} />
        <meshStandardMaterial color="#fbf7ee" roughness={0.35} metalness={0.25} />
      </mesh>
      <mesh position={[0, 0.06, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.195, 0.022, 10, 28, Math.PI]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#38bdf8"
          emissiveIntensity={active ? 1.5 : 0.3}
          roughness={0.35}
        />
      </mesh>
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.095, 0.105, 0.145, 14]} />
        <meshStandardMaterial color="#162c44" roughness={0.35} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.135, 0]}>
        <cylinderGeometry args={[0.099, 0.099, 0.044, 14]} />
        <meshStandardMaterial
          color="#7dd3fc"
          emissive="#38bdf8"
          emissiveIntensity={active ? 2.8 : 1.35}
        />
      </mesh>
      <BuildingEntrance
        accentColor="#38bdf8"
        active={active}
        interactive={isFocused}
        reducedMotion={reducedMotion}
        position={[0, 0.08, 0.23]}
        onEnter={() => onEnterInterior?.()}
      />
    </group>
  );
}

// =====================================
// 7. Marketing Complex (ATOM — Feature-Flagged)
// =====================================

function MarketingComplexModel({ active }: { active: boolean }) {
  return (
    <group>
      <mesh position={[0, 0.035, 0]}>
        <cylinderGeometry args={[0.25, 0.3, 0.08, 16]} />
        <meshStandardMaterial color="#162c44" roughness={0.55} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.19, 0]}>
        <cylinderGeometry args={[0.08, 0.13, 0.28, 14]} />
        <meshStandardMaterial color="#fbf7ee" roughness={0.42} metalness={0.22} />
      </mesh>
      <mesh position={[0, 0.36, 0]} rotation={[0.5, 0.2, 0.4]}>
        <torusGeometry args={[0.17, 0.015, 8, 28]} />
        <meshStandardMaterial
          color="#f46b45"
          emissive="#f46b45"
          emissiveIntensity={active ? 2.1 : 0.7}
        />
      </mesh>
      <mesh position={[0, 0.36, 0]} rotation={[-0.5, 0.4, -0.45]}>
        <torusGeometry args={[0.17, 0.015, 8, 28]} />
        <meshStandardMaterial
          color="#f5c444"
          emissive="#f5c444"
          emissiveIntensity={active ? 2.0 : 0.6}
        />
      </mesh>
      <mesh position={[0, 0.36, 0]}>
        <sphereGeometry args={[0.055, 14, 14]} />
        <meshStandardMaterial
          color="#ff9068"
          emissive="#f46b45"
          emissiveIntensity={active ? 2.8 : 1.1}
        />
      </mesh>
    </group>
  );
}

// =====================================
// 8. LANZAR Labs — Atomic Age R&D Workshop
// =====================================

function LabsFacilityModel({
  reducedMotion,
  active,
  isFocused,
  onEnterInterior
}: {
  reducedMotion: boolean;
  active: boolean;
  isFocused: boolean;
  onEnterInterior?: () => void;
}) {
  const coreRef = useRef<THREE.MeshStandardMaterial>(null);
  const coilRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (coreRef.current) {
      const pulse = reducedMotion
        ? 1
        : 0.8 + 0.35 * (0.5 + 0.5 * Math.sin(state.clock.elapsedTime * 2.6));
      coreRef.current.emissiveIntensity = pulse * (active ? 2.8 : 1.45);
    }
    if (!reducedMotion && coilRef.current) {
      coilRef.current.rotation.y += 0.012;
    }
  });

  return (
    <group>
      {/* Stepped terrace plinth */}
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.31, 0.36, 0.07, 20]} />
        <meshStandardMaterial color="#e6dcc8" roughness={0.72} />
      </mesh>
      {/* Split-level rounded cream laboratory bay */}
      <mesh position={[-0.08, 0.115, -0.02]}>
        <boxGeometry args={[0.34, 0.12, 0.24]} />
        <meshStandardMaterial color="#fbf7ee" roughness={0.5} />
      </mesh>
      {/* Curved skylight roof */}
      <mesh position={[-0.08, 0.175, -0.02]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.095, 0.095, 0.34, 14, 1, false, 0, Math.PI]} />
        <meshStandardMaterial color="#162c44" roughness={0.35} metalness={0.35} />
      </mesh>
      <mesh position={[-0.08, 0.22, -0.02]}>
        <boxGeometry args={[0.28, 0.02, 0.06]} />
        <meshStandardMaterial
          color="#fde68a"
          emissive="#f5c444"
          emissiveIntensity={active ? 2.6 : 1.3}
        />
      </mesh>
      {/* Front workshop window strip */}
      <mesh position={[-0.08, 0.11, 0.102]}>
        <boxGeometry args={[0.26, 0.048, 0.012]} />
        <meshStandardMaterial
          color="#7dd3fc"
          emissive="#38bdf8"
          emissiveIntensity={active ? 2.4 : 1.1}
        />
      </mesh>

      {/* Glowing amber/teal containment cylinder with rotating brass coils */}
      <group position={[0.16, 0.065, 0.02]}>
        <mesh position={[0, 0.025, 0]}>
          <cylinderGeometry args={[0.115, 0.125, 0.05, 16]} />
          <meshStandardMaterial color="#162c44" roughness={0.4} metalness={0.4} />
        </mesh>
        <mesh position={[0, 0.16, 0]}>
          <cylinderGeometry args={[0.072, 0.072, 0.24, 16]} />
          <meshStandardMaterial
            ref={coreRef}
            color="#5eead4"
            emissive="#14b8a6"
            emissiveIntensity={1.45}
            roughness={0.18}
          />
        </mesh>
        <group ref={coilRef} position={[0, 0.16, 0]}>
          {[-0.065, 0, 0.065].map((y) => (
            <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.095, 0.01, 8, 22]} />
              <meshStandardMaterial color="#f5c444" metalness={0.65} roughness={0.25} />
            </mesh>
          ))}
        </group>
        <mesh position={[0, 0.295, 0]}>
          <cylinderGeometry args={[0.095, 0.11, 0.04, 16]} />
          <meshStandardMaterial color="#f46b45" roughness={0.38} />
        </mesh>
        {/* Rooftop telemetry antenna */}
        <mesh position={[0, 0.4, 0]}>
          <cylinderGeometry args={[0.006, 0.011, 0.18, 8]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.55} />
        </mesh>
        <mesh position={[0, 0.5, 0]}>
          <sphereGeometry args={[0.022, 10, 10]} />
          <meshStandardMaterial
            color="#fef08a"
            emissive="#f5c444"
            emissiveIntensity={active ? 3.0 : 1.7}
          />
        </mesh>
      </group>
      <BuildingEntrance
        accentColor="#f5c444"
        active={active}
        interactive={isFocused}
        reducedMotion={reducedMotion}
        position={[-0.08, 0.08, 0.14]}
        onEnter={() => onEnterInterior?.()}
      />
    </group>
  );
}

// =====================================
// Living World Ambience — Coastal Bay Lighthouse & Ferry
// =====================================

function HarborLife({ reducedMotion }: { reducedMotion: boolean }) {
  const beaconRef = useRef<THREE.Group>(null);
  const ferryRef = useRef<THREE.Group>(null);
  const phaseRef = useRef(0.35);

  useFrame((_, delta) => {
    if (beaconRef.current && !reducedMotion) {
      beaconRef.current.rotation.y += Math.min(delta, 0.05) * 1.4;
    }
    if (!ferryRef.current) return;
    if (!reducedMotion) {
      phaseRef.current += Math.min(delta, 0.05) * 0.26;
    }
    const t = phaseRef.current;
    // Gentle elliptical loop inside the bright teal bay under the elevated monorail
    const lat = 4 + Math.sin(t) * 6.5;
    const lon = 22 + Math.cos(t) * 9.5;
    const nextLat = 4 + Math.sin(t + 0.05) * 6.5;
    const nextLon = 22 + Math.cos(t + 0.05) * 9.5;

    const pos = latLonToVector3(lat, lon, PLANET_RADIUS + 0.02);
    const nextPos = latLonToVector3(nextLat, nextLon, PLANET_RADIUS + 0.02);
    const normal = pos.clone().normalize();
    const forward = nextPos.clone().sub(pos).normalize();
    const right = new THREE.Vector3().crossVectors(normal, forward).normalize();
    const trueUp = new THREE.Vector3().crossVectors(forward, right).normalize();
    const basis = new THREE.Matrix4().makeBasis(right, trueUp, forward);

    ferryRef.current.position.copy(pos);
    ferryRef.current.quaternion.setFromRotationMatrix(basis);
  });

  return (
    <group>
      {/* Mid-century cream-and-coral headland lighthouse */}
      <SurfaceMount lat={2} lon={36} embed={0.02} scale={0.92}>
        <mesh position={[0, 0.03, 0]}>
          <cylinderGeometry args={[0.085, 0.105, 0.06, 14]} />
          <meshStandardMaterial color="#e6dcc8" roughness={0.78} />
        </mesh>
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[0.038, 0.056, 0.15, 14]} />
          <meshStandardMaterial color="#fbf7ee" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.14, 0]}>
          <cylinderGeometry args={[0.044, 0.051, 0.042, 14]} />
          <meshStandardMaterial color="#f46b45" roughness={0.42} />
        </mesh>
        <mesh position={[0, 0.215, 0]}>
          <cylinderGeometry args={[0.036, 0.036, 0.042, 12]} />
          <meshStandardMaterial
            color="#fef08a"
            emissive="#f5c444"
            emissiveIntensity={2.3}
          />
        </mesh>
        <mesh position={[0, 0.25, 0]}>
          <coneGeometry args={[0.046, 0.04, 12]} />
          <meshStandardMaterial color="#f46b45" roughness={0.4} />
        </mesh>
        <group ref={beaconRef} position={[0, 0.215, 0]}>
          <mesh position={[0.11, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <coneGeometry args={[0.032, 0.2, 10, 1, true]} />
            <meshBasicMaterial
              color="#fef08a"
              transparent
              opacity={0.22}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        </group>
      </SurfaceMount>

      {/* Automated cream-and-teal harbor ferry cruising the bay */}
      <group ref={ferryRef}>
        <mesh position={[0, 0.015, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <capsuleGeometry args={[0.024, 0.075, 6, 10]} />
          <meshStandardMaterial color="#fbf7ee" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.02, 0]}>
          <boxGeometry args={[0.052, 0.012, 0.088]} />
          <meshStandardMaterial color="#14b8a6" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.038, -0.005]}>
          <boxGeometry args={[0.034, 0.024, 0.052]} />
          <meshStandardMaterial color="#fbf7ee" roughness={0.38} />
        </mesh>
        <mesh position={[0, 0.042, 0.022]}>
          <boxGeometry args={[0.028, 0.01, 0.006]} />
          <meshStandardMaterial
            color="#fef08a"
            emissive="#f5c444"
            emissiveIntensity={2.0}
          />
        </mesh>
      </group>
    </group>
  );
}

// =====================================
// Living World Ambience — Low-Altitude Equatorial Aero-Speeder
// =====================================

function AeroSpeeder({ reducedMotion }: { reducedMotion: boolean }) {
  const craftRef = useRef<THREE.Group>(null);
  const angleRef = useRef(0.9);
  const altitude = PLANET_RADIUS + 0.34;
  const tiltQuat = useMemo(
    () => new THREE.Quaternion().setFromEuler(new THREE.Euler(0.24, 0, 0.28)),
    []
  );

  useFrame((_, delta) => {
    if (!craftRef.current) return;
    if (!reducedMotion) {
      angleRef.current += Math.min(delta, 0.05) * 0.28;
    }
    const a = angleRef.current;
    const pos = new THREE.Vector3(
      Math.cos(a) * altitude,
      Math.sin(a * 2) * 0.06,
      Math.sin(a) * altitude
    ).applyQuaternion(tiltQuat);
    const tangent = new THREE.Vector3(
      -Math.sin(a) * altitude,
      Math.cos(a * 2) * 0.12,
      Math.cos(a) * altitude
    )
      .applyQuaternion(tiltQuat)
      .normalize();
    const normal = pos.clone().normalize();
    const right = new THREE.Vector3().crossVectors(normal, tangent).normalize();
    const trueUp = new THREE.Vector3().crossVectors(tangent, right).normalize();
    const basis = new THREE.Matrix4().makeBasis(right, trueUp, tangent);

    craftRef.current.position.copy(pos);
    craftRef.current.quaternion.setFromRotationMatrix(basis);
  });

  return (
    <group ref={craftRef}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <capsuleGeometry args={[0.022, 0.11, 6, 10]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.55} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0, -0.015]}>
        <boxGeometry args={[0.105, 0.008, 0.036]} />
        <meshStandardMaterial color="#14b8a6" metalness={0.3} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.018, 0.01]}>
        <boxGeometry args={[0.026, 0.016, 0.048]} />
        <meshStandardMaterial
          color="#7dd3fc"
          emissive="#38bdf8"
          emissiveIntensity={1.6}
        />
      </mesh>
      <mesh position={[0, 0, 0.072]}>
        <sphereGeometry args={[0.013, 8, 8]} />
        <meshStandardMaterial
          color="#fef08a"
          emissive="#f5c444"
          emissiveIntensity={2.6}
        />
      </mesh>
      <mesh position={[0, 0, -0.082]}>
        <sphereGeometry args={[0.016, 8, 8]} />
        <meshStandardMaterial
          color="#7dd3fc"
          emissive="#38bdf8"
          emissiveIntensity={2.4}
        />
      </mesh>
    </group>
  );
}

// =====================================
// Ambient Elevated Monorail Arc + Shuttle
// =====================================

function MonorailSystem({ reducedMotion }: { reducedMotion: boolean }) {
  const shuttleRef = useRef<THREE.Group>(null);
  const progressRef = useRef(0.18);
  const dirRef = useRef(1);
  const railAlt = PLANET_RADIUS + 0.175;

  const { curve, pylons } = useMemo(() => {
    const pts = sampleGreatCircleArc(
      LANDMARK_SITES.monorailStart.lat,
      LANDMARK_SITES.monorailStart.lon,
      LANDMARK_SITES.monorailEnd.lat,
      LANDMARK_SITES.monorailEnd.lon,
      railAlt,
      36
    );
    const railCurve = new THREE.CatmullRomCurve3(pts);

    const pylonData: { pos: THREE.Vector3; quat: THREE.Quaternion; height: number }[] = [];
    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      const top = railCurve.getPoint(t);
      const normal = top.clone().normalize();
      const bottom = normal.clone().multiplyScalar(PLANET_RADIUS - 0.06);
      const height = top.distanceTo(bottom);
      const mid = bottom.clone().add(top).multiplyScalar(0.5);
      const quat = new THREE.Quaternion().setFromUnitVectors(up, normal);
      pylonData.push({ pos: mid, quat, height });
    }
    return { curve: railCurve, pylons: pylonData };
  }, [railAlt]);

  useFrame((_, delta) => {
    if (!shuttleRef.current) return;
    if (!reducedMotion) {
      const dt = Math.min(delta, 0.05);
      progressRef.current += dt * 0.115 * dirRef.current;
      if (progressRef.current >= 0.92) {
        progressRef.current = 0.92;
        dirRef.current = -1;
      } else if (progressRef.current <= 0.08) {
        progressRef.current = 0.08;
        dirRef.current = 1;
      }
    }

    const pos = curve.getPointAt(progressRef.current);
    const tangent = curve.getTangentAt(progressRef.current).multiplyScalar(dirRef.current);
    const normal = pos.clone().normalize();
    const right = new THREE.Vector3().crossVectors(normal, tangent).normalize();
    const trueUp = new THREE.Vector3().crossVectors(tangent, right).normalize();

    const mat = new THREE.Matrix4().makeBasis(right, trueUp, tangent);
    shuttleRef.current.position.copy(pos).addScaledVector(normal, 0.032);
    shuttleRef.current.quaternion.setFromRotationMatrix(mat);
  });

  return (
    <group>
      <mesh>
        <tubeGeometry args={[curve, 48, 0.022, 8, false]} />
        <meshStandardMaterial color="#fbf7ee" roughness={0.35} metalness={0.3} />
      </mesh>
      <mesh>
        <tubeGeometry args={[curve, 48, 0.011, 6, false]} />
        <meshStandardMaterial
          color="#f46b45"
          emissive="#f46b45"
          emissiveIntensity={0.45}
          roughness={0.4}
        />
      </mesh>

      {pylons.map((p, idx) => (
        <group key={idx} position={p.pos} quaternion={p.quat}>
          <mesh>
            <cylinderGeometry args={[0.016, 0.026, p.height, 8]} />
            <meshStandardMaterial color="#e5dcc8" roughness={0.5} metalness={0.2} />
          </mesh>
          <mesh position={[0, p.height * 0.4, 0]}>
            <boxGeometry args={[0.068, 0.02, 0.026]} />
            <meshStandardMaterial color="#f5c444" metalness={0.45} roughness={0.35} />
          </mesh>
        </group>
      ))}

      <group ref={shuttleRef}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <capsuleGeometry args={[0.032, 0.14, 6, 12]} />
          <meshStandardMaterial color="#fbf7ee" roughness={0.25} metalness={0.35} />
        </mesh>
        <mesh position={[0, -0.008, 0]}>
          <boxGeometry args={[0.072, 0.014, 0.15]} />
          <meshStandardMaterial color="#f46b45" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.014, 0]}>
          <boxGeometry args={[0.068, 0.016, 0.11]} />
          <meshStandardMaterial
            color="#7dd3fc"
            emissive="#38bdf8"
            emissiveIntensity={1.6}
          />
        </mesh>
        <mesh position={[0, 0.005, 0.095]}>
          <sphereGeometry args={[0.016, 8, 8]} />
          <meshStandardMaterial
            color="#fef08a"
            emissive="#f5c444"
            emissiveIntensity={2.2}
          />
        </mesh>
      </group>
    </group>
  );
}

// =====================================
// Miniature Illuminated City Clusters & Trees
// =====================================

interface MiniBuildingSpec {
  lat: number;
  lon: number;
  h: number;
  w: number;
  color: string;
  trim: string;
  shape: 'tower' | 'dome' | 'tree';
}

const MINI_WORLD_PROPS: MiniBuildingSpec[] = [
  { lat: 14, lon: -18, h: 0.28, w: 0.075, color: '#fbf7ee', trim: '#f5c444', shape: 'tower' },
  { lat: 20, lon: -24, h: 0.22, w: 0.07, color: '#e68c5c', trim: '#38bdf8', shape: 'tower' },
  { lat: 28, lon: -16, h: 0.18, w: 0.065, color: '#fbf7ee', trim: '#14b8a6', shape: 'tower' },
  { lat: 10, lon: -10, h: 0.1, w: 0.085, color: '#f46b45', trim: '#fbf7ee', shape: 'dome' },
  { lat: 26, lon: -4, h: 0.16, w: 0.06, color: '#162c44', trim: '#f5c444', shape: 'tower' },
  { lat: 8, lon: -32, h: 0.14, w: 0.055, color: '#fbf7ee', trim: '#f46b45', shape: 'tower' },
  { lat: 34, lon: -24, h: 0.09, w: 0.072, color: '#14b8a6', trim: '#fbf7ee', shape: 'dome' },
  { lat: 12, lon: -28, h: 0.11, w: 0.055, color: '#5b8f64', trim: '#8cc084', shape: 'tree' },
  { lat: -4, lon: -40, h: 0.12, w: 0.06, color: '#52875c', trim: '#98cb8e', shape: 'tree' },
  { lat: -10, lon: -36, h: 0.1, w: 0.05, color: '#61966a', trim: '#a3d398', shape: 'tree' },
  { lat: -18, lon: -16, h: 0.11, w: 0.052, color: '#548b5e', trim: '#8ec286', shape: 'tree' },
  { lat: -24, lon: -12, h: 0.09, w: 0.046, color: '#65996e', trim: '#a5d49c', shape: 'tree' },
  { lat: 4, lon: 68, h: 0.24, w: 0.075, color: '#fbf7ee', trim: '#38bdf8', shape: 'tower' },
  { lat: 12, lon: 60, h: 0.19, w: 0.065, color: '#f5c444', trim: '#fbf7ee', shape: 'tower' },
  { lat: -16, lon: 46, h: 0.17, w: 0.062, color: '#fbf7ee', trim: '#f46b45', shape: 'tower' },
  { lat: -20, lon: 58, h: 0.09, w: 0.08, color: '#14b8a6', trim: '#fbf7ee', shape: 'dome' },
  { lat: 22, lon: 62, h: 0.15, w: 0.056, color: '#162c44', trim: '#38bdf8', shape: 'tower' },
  { lat: -32, lon: 2, h: 0.22, w: 0.07, color: '#fbf7ee', trim: '#f5c444', shape: 'tower' },
  { lat: -30, lon: 20, h: 0.2, w: 0.068, color: '#e68c5c', trim: '#fbf7ee', shape: 'tower' },
  { lat: -36, lon: 14, h: 0.1, w: 0.078, color: '#f5c444', trim: '#162c44', shape: 'dome' },
  { lat: 18, lon: 136, h: 0.3, w: 0.08, color: '#fbf7ee', trim: '#f46b45', shape: 'tower' },
  { lat: 10, lon: 150, h: 0.24, w: 0.072, color: '#162c44', trim: '#38bdf8', shape: 'tower' },
  { lat: 4, lon: 142, h: 0.11, w: 0.085, color: '#14b8a6', trim: '#fbf7ee', shape: 'dome' },
  { lat: 22, lon: 148, h: 0.18, w: 0.06, color: '#f5c444', trim: '#fbf7ee', shape: 'tower' },
  { lat: -14, lon: -142, h: 0.24, w: 0.072, color: '#fbf7ee', trim: '#14b8a6', shape: 'tower' },
  { lat: -18, lon: -128, h: 0.19, w: 0.065, color: '#f46b45', trim: '#fbf7ee', shape: 'tower' },
  { lat: 24, lon: -116, h: 0.26, w: 0.074, color: '#fbf7ee', trim: '#f5c444', shape: 'tower' },
  { lat: 28, lon: -122, h: 0.16, w: 0.056, color: '#162c44', trim: '#38bdf8', shape: 'tower' },
  { lat: -36, lon: 154, h: 0.11, w: 0.055, color: '#5b8f64', trim: '#98cb8e', shape: 'tree' },
  { lat: -32, lon: 162, h: 0.1, w: 0.05, color: '#61966a', trim: '#a3d398', shape: 'tree' },
  { lat: 54, lon: 22, h: 0.1, w: 0.082, color: '#fbf7ee', trim: '#38bdf8', shape: 'dome' },
  { lat: 52, lon: 118, h: 0.2, w: 0.068, color: '#f46b45', trim: '#fbf7ee', shape: 'tower' },
  { lat: 46, lon: 128, h: 0.12, w: 0.076, color: '#f5c444', trim: '#162c44', shape: 'dome' }
];

function MiniProp({ spec }: { spec: MiniBuildingSpec }) {
  if (spec.shape === 'tree') {
    return (
      <SurfaceMount lat={spec.lat} lon={spec.lon} embed={0.02}>
        <mesh position={[0, spec.h * 0.3, 0]}>
          <cylinderGeometry args={[0.01, 0.014, spec.h * 0.6, 6]} />
          <meshStandardMaterial color="#8d6e52" roughness={0.9} />
        </mesh>
        <mesh position={[0, spec.h * 0.8, 0]}>
          <dodecahedronGeometry args={[spec.w, 0]} />
          <meshStandardMaterial color={spec.color} roughness={0.78} flatShading />
        </mesh>
        <mesh position={[spec.w * 0.55, spec.h * 0.66, 0]}>
          <dodecahedronGeometry args={[spec.w * 0.62, 0]} />
          <meshStandardMaterial color={spec.trim} roughness={0.78} flatShading />
        </mesh>
      </SurfaceMount>
    );
  }

  if (spec.shape === 'dome') {
    return (
      <SurfaceMount lat={spec.lat} lon={spec.lon} embed={0.03}>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[spec.w * 1.05, spec.w * 1.15, 0.04, 12]} />
          <meshStandardMaterial color="#e6dcc8" roughness={0.68} />
        </mesh>
        <mesh position={[0, 0.035, 0]}>
          <sphereGeometry args={[spec.w, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={spec.color} roughness={0.42} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[spec.w * 0.92, 0.008, 6, 16]} />
          <meshStandardMaterial color={spec.trim} emissive={spec.trim} emissiveIntensity={0.6} />
        </mesh>
      </SurfaceMount>
    );
  }

  return (
    <SurfaceMount lat={spec.lat} lon={spec.lon} embed={0.03}>
      <mesh position={[0, spec.h / 2, 0]}>
        <boxGeometry args={[spec.w, spec.h, spec.w]} />
        <meshStandardMaterial color={spec.color} roughness={0.5} metalness={0.18} />
      </mesh>
      <mesh position={[0, spec.h * 0.64, 0]}>
        <boxGeometry args={[spec.w * 1.04, spec.h * 0.16, spec.w * 1.04]} />
        <meshStandardMaterial
          color={spec.trim}
          emissive={spec.trim}
          emissiveIntensity={1.1}
          roughness={0.25}
        />
      </mesh>
      <mesh position={[0, spec.h + 0.012, 0]}>
        <boxGeometry args={[spec.w * 1.24, 0.018, spec.w * 1.24]} />
        <meshStandardMaterial color={spec.trim} roughness={0.4} metalness={0.3} />
      </mesh>
      <mesh position={[0, spec.h + 0.048, 0]}>
        <cylinderGeometry args={[0.005, 0.008, 0.06, 6]} />
        <meshStandardMaterial color="#fbf7ee" metalness={0.5} />
      </mesh>
    </SurfaceMount>
  );
}

// =====================================
// Main Export
// =====================================

export function PlanetArchitecture({
  reducedMotion,
  hoveredId,
  focusedId,
  onHoverLandmark,
  onSelectLandmark,
  onEnterInterior,
  onClickCharacter,
  landmarkGroupRefs
}: PlanetArchitectureProps) {
  const registerRef = (id: string, group: THREE.Group | null) => {
    landmarkGroupRefs.current[id] = group;
  };

  const renderBuilding = (config: BuildingConfig, active: boolean, isFocused: boolean) => {
    const enabled = isBuildingEnabled(config);

    switch (config.landmarkKey) {
      case 'googieTower':
        return (
          <>
            <GoogieTowerModel
              reducedMotion={reducedMotion}
              active={active}
              isFocused={isFocused}
              onEnterInterior={() => onEnterInterior(config.id)}
            />
            {enabled && (
              <BuildingSignage
                text={config.signageText}
                accentColor={config.accentColor}
                active={active}
                position={[0, 0.24, 0.34]}
                width={0.42}
                height={0.115}
              />
            )}
          </>
        );
      case 'observatory':
        return (
          <>
            <GeodesicObservatoryModel
              active={active}
              isFocused={isFocused}
              reducedMotion={reducedMotion}
              showInteractiveExtras
              onEnterInterior={() => onEnterInterior(config.id)}
              onClickCharacter={() => onClickCharacter?.(config.id)}
            />
            {enabled && (
              <BuildingSignage
                text={config.signageText}
                accentColor={config.accentColor}
                active={active}
                position={[-0.22, 0.3, 0.29]}
                width={0.4}
                height={0.12}
              />
            )}
          </>
        );
      case 'radarStation':
        return (
          <>
            <RadarStationModel
              reducedMotion={reducedMotion}
              active={active}
              isFocused={isFocused}
              onEnterInterior={() => onEnterInterior(config.id)}
            />
            {enabled && (
              <BuildingSignage
                text={config.signageText}
                accentColor={config.accentColor}
                active={active}
                position={[0, 0.22, 0.3]}
                width={0.44}
                height={0.115}
              />
            )}
          </>
        );
      case 'launchFacility':
        return (
          <>
            <LaunchFacilityModel
              active={active}
              isFocused={isFocused}
              reducedMotion={reducedMotion}
              onEnterInterior={() => onEnterInterior(config.id)}
            />
            {enabled && (
              <BuildingSignage
                text={config.signageText}
                accentColor={config.accentColor}
                active={active}
                position={[0.04, 0.22, 0.38]}
                width={0.42}
                height={0.115}
              />
            )}
          </>
        );
      case 'designStudio':
        return (
          <>
            <DesignStudioModel
              active={active}
              isFocused={isFocused}
              reducedMotion={reducedMotion}
              onEnterInterior={() => onEnterInterior(config.id)}
            />
            {enabled && (
              <BuildingSignage
                text={config.signageText}
                accentColor={config.accentColor}
                active={active}
                position={[0, 0.34, 0.26]}
                width={0.44}
                height={0.115}
              />
            )}
          </>
        );
      case 'operationsCenter':
        return (
          <>
            <OperationsCenterModel
              active={active}
              isFocused={isFocused}
              reducedMotion={reducedMotion}
              onEnterInterior={() => onEnterInterior(config.id)}
            />
            {enabled && (
              <BuildingSignage
                text={config.signageText}
                accentColor={config.accentColor}
                active={active}
                position={[0, 0.3, 0.28]}
                width={0.38}
                height={0.11}
              />
            )}
          </>
        );
      case 'marketingComplex':
        return (
          <>
            <MarketingComplexModel active={active} />
            {enabled && (
              <BuildingSignage
                text={config.signageText}
                accentColor={config.accentColor}
                active={active}
                position={[0, 0.24, 0.3]}
                width={0.38}
                height={0.115}
              />
            )}
          </>
        );
      case 'labsFacility':
        return (
          <>
            <LabsFacilityModel
              reducedMotion={reducedMotion}
              active={active}
              isFocused={isFocused}
              onEnterInterior={() => onEnterInterior(config.id)}
            />
            {enabled && (
              <BuildingSignage
                text={config.signageText}
                accentColor={config.accentColor}
                active={active}
                position={[-0.04, 0.33, 0.28]}
                width={0.38}
                height={0.115}
              />
            )}
          </>
        );
    }
  };

  return (
    <group>
      {ALL_BUILDINGS.map((config) => {
        const isHovered = hoveredId === config.id;
        const isFocused = focusedId === config.id;
        return (
          <InteractiveBuilding
            key={config.id}
            config={config}
            isHovered={isHovered}
            isFocused={isFocused}
            reducedMotion={reducedMotion}
            onHover={onHoverLandmark}
            onSelect={onSelectLandmark}
            registerRef={registerRef}
          >
            {renderBuilding(config, isHovered || isFocused, isFocused)}
          </InteractiveBuilding>
        );
      })}

      {/* Secondary decorative observatory on back hemisphere */}
      <SurfaceMount
        lat={LANDMARK_SITES.backObservatory.lat}
        lon={LANDMARK_SITES.backObservatory.lon}
        yaw={2.1}
        scale={0.95}
      >
        <GeodesicObservatoryModel
          active={false}
          isFocused={false}
          reducedMotion={reducedMotion}
        />
      </SurfaceMount>

      {/* Unlabelled decorative skyline silhouette preserving planet geometry when ATOM is gated */}
      {import.meta.env.VITE_ENABLE_ATOM !== 'true' && (
        <SurfaceMount
          lat={LANDMARK_SITES.marketingComplex.lat}
          lon={LANDMARK_SITES.marketingComplex.lon}
          yaw={0.9}
          scale={1.08}
        >
          <MarketingComplexModel active={false} />
        </SurfaceMount>
      )}

      <MonorailSystem reducedMotion={reducedMotion} />
      <HarborLife reducedMotion={reducedMotion} />
      <AeroSpeeder reducedMotion={reducedMotion} />

      {MINI_WORLD_PROPS.map((spec, idx) => (
        <MiniProp key={idx} spec={spec} />
      ))}
    </group>
  );
}
