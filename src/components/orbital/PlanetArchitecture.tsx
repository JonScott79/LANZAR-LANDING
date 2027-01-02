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
import { LanzarCharacter } from '../characters/LanzarCharacter';
import { BuildingEntrance } from '../buildings/BuildingEntrance';
import { LANZAR_CHARACTERS } from '../../config/characters';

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
  const beaconRef = useRef<THREE.MeshLambertMaterial>(null);
  const windowRef = useRef<THREE.MeshLambertMaterial>(null);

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
        <meshLambertMaterial color="#fbf7ee" />
      </mesh>
      <mesh position={[0, 0.095, 0]}>
        <cylinderGeometry args={[0.19, 0.21, 0.03, 18]} />
        <meshLambertMaterial color="#f5c444" />
      </mesh>

      {[0, 1, 2].map((i) => {
        const angle = (i / 3) * Math.PI * 2;
        return (
          <group key={i} rotation={[0, angle, 0]}>
            <mesh position={[0.095, 0.36, 0]} rotation={[0, 0, 0.18]}>
              <boxGeometry args={[0.038, 0.62, 0.05]} />
              <meshLambertMaterial color="#fbf7ee" />
            </mesh>
            <mesh position={[0.135, 0.22, 0]} rotation={[0, 0, -0.34]}>
              <boxGeometry args={[0.02, 0.24, 0.026]} />
              <meshLambertMaterial color="#f46b45" />
            </mesh>
          </group>
        );
      })}

      <mesh position={[0, 0.36, 0]}>
        <cylinderGeometry args={[0.048, 0.062, 0.6, 12]} />
        <meshLambertMaterial color="#162c44" />
      </mesh>

      <mesh position={[0, 0.42, 0]}>
        <cylinderGeometry args={[0.095, 0.075, 0.04, 16]} />
        <meshLambertMaterial
          color="#f5c444"
          emissive="#f5c444"
          emissiveIntensity={active ? 1.8 : 0.9}
        />
      </mesh>

      <mesh position={[0, 0.66, 0]}>
        <cylinderGeometry args={[0.25, 0.11, 0.065, 24]} />
        <meshLambertMaterial color="#fbf7ee" />
      </mesh>

      <mesh position={[0, 0.715, 0]}>
        <cylinderGeometry args={[0.245, 0.245, 0.055, 24]} />
        <meshLambertMaterial
          ref={windowRef}
          color="#7dd3fc"
          emissive="#38bdf8"
          emissiveIntensity={1.55}
        />
      </mesh>

      <mesh position={[0, 0.765, 0]}>
        <cylinderGeometry args={[0.095, 0.275, 0.065, 24]} />
        <meshLambertMaterial color="#f46b45" />
      </mesh>

      <mesh position={[0, 0.85, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.115, 0.012, 8, 24]} />
        <meshLambertMaterial color="#f5c444" />
      </mesh>

      <mesh position={[0, 0.96, 0]}>
        <cylinderGeometry args={[0.008, 0.026, 0.36, 10]} />
        <meshLambertMaterial color="#fbf7ee" />
      </mesh>

      <mesh position={[0, 1.15, 0]}>
        <sphereGeometry args={[0.032, 12, 12]} />
        <meshLambertMaterial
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
      {active && (
        <LanzarCharacter
          characterId="mina"
          tier="lod"
          mode={isFocused ? 'greet' : 'idle'}
          reducedMotion={reducedMotion}
          scale={0.24}
          position={[0.19, 0.08, 0.26]}
          rotation={[0, -0.25, 0]}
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
        <meshLambertMaterial color="#e6dcc8" />
      </mesh>
      <mesh position={[0, 0.082, 0]}>
        <cylinderGeometry args={[0.26, 0.28, 0.024, 18]} />
        <meshLambertMaterial color="#102133" />
      </mesh>

      {/* Glowing teal-cyan interior core visible through geodesic glazing */}
      <mesh position={[0, 0.09, 0]}>
        <sphereGeometry args={[0.21, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshLambertMaterial
          color="#5eead4"
          emissive="#14b8a6"
          emissiveIntensity={active ? 2.4 : 0.95}
        />
      </mesh>

      {/* Solid faceted geodesic shell */}
      <mesh position={[0, 0.09, 0]}>
        <icosahedronGeometry args={[0.24, 1]} />
        <meshLambertMaterial
          color="#fbf7ee"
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
        <meshLambertMaterial color="#162c44" />
      </mesh>
      <mesh position={[0.21, 0.34, 0.08]} rotation={[0.2, 0.4, -0.78]}>
        <cylinderGeometry args={[0.034, 0.034, 0.03, 12]} />
        <meshLambertMaterial color="#f5c444" />
      </mesh>

      {/* Adjoining curved mid-century research wing */}
      <mesh position={[-0.27, 0.09, -0.02]}>
        <boxGeometry args={[0.24, 0.1, 0.16]} />
        <meshLambertMaterial color="#fbf7ee" />
      </mesh>
      <mesh position={[-0.27, 0.148, -0.02]}>
        <boxGeometry args={[0.28, 0.02, 0.2]} />
        <meshLambertMaterial color="#14b8a6" />
      </mesh>
      <mesh position={[-0.27, 0.095, 0.062]}>
        <boxGeometry args={[0.19, 0.038, 0.01]} />
        <meshLambertMaterial
          color="#fde68a"
          emissive="#f5c444"
          emissiveIntensity={active ? 2.6 : 1.3}
        />
      </mesh>

      {/* Scientific antenna mast */}
      <group position={[-0.31, 0.14, -0.06]}>
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[0.007, 0.012, 0.24, 8]} />
          <meshLambertMaterial color="#e2e8f0" />
        </mesh>
        <mesh position={[0, 0.25, 0]}>
          <sphereGeometry args={[0.02, 8, 8]} />
          <meshLambertMaterial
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
          <LanzarCharacter
            characterId="pythos"
            tier="lod"
            mode={active ? 'greet' : 'idle'}
            reducedMotion={reducedMotion}
            scale={0.25}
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
        <meshLambertMaterial color="#162c44" />
      </mesh>
      <mesh position={[0, 0.17, 0]}>
        <cylinderGeometry args={[0.075, 0.11, 0.16, 12]} />
        <meshLambertMaterial color="#fbf7ee" />
      </mesh>

      <group ref={dishRef} position={[0, 0.28, 0]}>
        <group rotation={[0.92, 0, 0]}>
          <mesh geometry={dishGeo}>
            <meshLambertMaterial
              color="#fbf7ee"
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[0, 0.11, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.2, 0.014, 8, 24]} />
            <meshLambertMaterial
              color="#38bdf8"
              emissive="#38bdf8"
              emissiveIntensity={active ? 1.8 : 0.3}
            />
          </mesh>
          <mesh position={[0, 0.11, 0]}>
            <cylinderGeometry args={[0.01, 0.015, 0.2, 8]} />
            <meshLambertMaterial color="#f5c444" />
          </mesh>
          <mesh position={[0, 0.215, 0]}>
            <sphereGeometry args={[0.03, 10, 10]} />
            <meshLambertMaterial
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
          <meshLambertMaterial color="#e2e8f0" />
        </mesh>
          <mesh position={[0, 0.52, 0]}>
          <octahedronGeometry args={[0.038, 0]} />
          <meshLambertMaterial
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
      {active && (
        <LanzarCharacter
          characterId="pete"
          tier="lod"
          mode={isFocused ? 'greet' : 'idle'}
          reducedMotion={reducedMotion}
          scale={0.24}
          position={[0.18, 0.08, 0.22]}
          rotation={[0, -0.25, 0]}
        />
      )}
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
        <meshLambertMaterial color="#102542" />
      </mesh>
      <mesh position={[0, 0.066, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.21, 0.014, 8, 28]} />
        <meshLambertMaterial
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
            <meshLambertMaterial color="#ef4444" />
          </mesh>
        ))}
        {[0.14, 0.28, 0.42].map((y) => (
          <group key={y}>
            <mesh position={[0, y, 0]}>
              <boxGeometry args={[0.095, 0.016, 0.095]} />
              <meshLambertMaterial color="#ef4444" />
            </mesh>
            <mesh position={[0.085, y, 0]}>
              <boxGeometry args={[0.12, 0.012, 0.024]} />
              <meshLambertMaterial color="#fbf7ee" />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 0.54, 0]}>
          <sphereGeometry args={[0.026, 10, 10]} />
          <meshLambertMaterial
            color="#fef08a"
            emissive="#f5c444"
            emissiveIntensity={active ? 3.1 : 1.8}
          />
        </mesh>
      </group>

      <group position={[0.02, 0.16, 0]}>
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.022, 0.036, 0.22, 12]} />
          <meshLambertMaterial color="#fbf7ee" />
        </mesh>
        <mesh position={[0, 0.22, 0]}>
          <coneGeometry args={[0.022, 0.08, 12]} />
          <meshLambertMaterial color="#1d4ed8" />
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
            <meshLambertMaterial color="#ef4444" />
          </mesh>
        ))}
      </group>

      <mesh position={[0.19, 0.125, -0.13]}>
        <sphereGeometry args={[0.072, 14, 14]} />
        <meshLambertMaterial color="#fbf7ee" />
      </mesh>
      <mesh position={[0.06, 0.11, -0.22]}>
        <sphereGeometry args={[0.056, 14, 14]} />
        <meshLambertMaterial color="#1d4ed8" />
      </mesh>

      <BuildingEntrance
        accentColor="#38bdf8"
        active={active}
        interactive={isFocused}
        reducedMotion={reducedMotion}
        position={[0.06, 0.095, 0.26]}
        onEnter={() => onEnterInterior?.()}
      />
      {active && (
        <LanzarCharacter
          characterId="stella"
          tier="lod"
          mode={isFocused ? 'greet' : 'idle'}
          reducedMotion={reducedMotion}
          scale={0.24}
          position={[0.23, 0.095, 0.26]}
          rotation={[0, -0.25, 0]}
        />
      )}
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
        <meshLambertMaterial color="#fbf7ee" />
      </mesh>
      <mesh position={[0, 0.115, 0]}>
        <boxGeometry args={[0.31, 0.095, 0.21]} />
        <meshLambertMaterial
          color="#fde68a"
          emissive={active ? '#f46b45' : '#f5c444'}
          emissiveIntensity={active ? 2.15 : 1.15}
        />
      </mesh>
      <mesh position={[-0.105, 0.195, 0]} rotation={[0, 0, -0.24]}>
        <boxGeometry args={[0.25, 0.024, 0.31]} />
        <meshLambertMaterial color="#f46b45" />
      </mesh>
      <mesh position={[0.105, 0.195, 0]} rotation={[0, 0, 0.24]}>
        <boxGeometry args={[0.25, 0.024, 0.31]} />
        <meshLambertMaterial color="#14b8a6" />
      </mesh>
      <group position={[0.15, 0.21, 0.1]}>
        <mesh position={[0, 0.11, 0]}>
          <cylinderGeometry args={[0.01, 0.015, 0.22, 8]} />
          <meshLambertMaterial color="#fbf7ee" />
        </mesh>
        <mesh position={[0, 0.23, 0]}>
          <boxGeometry args={[0.1, 0.05, 0.022]} />
          <meshLambertMaterial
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
      {active && (
        <LanzarCharacter
          characterId="penny"
          tier="lod"
          mode={isFocused ? 'greet' : 'idle'}
          reducedMotion={reducedMotion}
          scale={0.24}
          position={[0.18, 0.088, 0.16]}
          rotation={[0, -0.25, 0]}
        />
      )}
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
        <meshLambertMaterial color="#e6dcc8" />
      </mesh>
      <mesh position={[0, 0.06, 0]}>
        <torusGeometry args={[0.195, 0.03, 10, 28, Math.PI]} />
        <meshLambertMaterial color="#fbf7ee" />
      </mesh>
      <mesh position={[0, 0.06, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.195, 0.022, 10, 28, Math.PI]} />
        <meshLambertMaterial
          color="#38bdf8"
          emissive="#38bdf8"
          emissiveIntensity={active ? 1.5 : 0.3}
        />
      </mesh>
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.095, 0.105, 0.145, 14]} />
        <meshLambertMaterial color="#162c44" />
      </mesh>
      <mesh position={[0, 0.135, 0]}>
        <cylinderGeometry args={[0.099, 0.099, 0.044, 14]} />
        <meshLambertMaterial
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
      {active && (
        <LanzarCharacter
          characterId="stella"
          tier="lod"
          mode={isFocused ? 'greet' : 'idle'}
          reducedMotion={reducedMotion}
          scale={0.24}
          position={[0.22, 0.06, 0.21]}
          rotation={[0, -0.25, 0]}
        />
      )}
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
        <meshLambertMaterial color="#162c44" />
      </mesh>
      <mesh position={[0, 0.19, 0]}>
        <cylinderGeometry args={[0.08, 0.13, 0.28, 14]} />
        <meshLambertMaterial color="#fbf7ee" />
      </mesh>
      <mesh position={[0, 0.36, 0]} rotation={[0.5, 0.2, 0.4]}>
        <torusGeometry args={[0.17, 0.015, 8, 28]} />
        <meshLambertMaterial
          color="#f46b45"
          emissive="#f46b45"
          emissiveIntensity={active ? 2.1 : 0.7}
        />
      </mesh>
      <mesh position={[0, 0.36, 0]} rotation={[-0.5, 0.4, -0.45]}>
        <torusGeometry args={[0.17, 0.015, 8, 28]} />
        <meshLambertMaterial
          color="#f5c444"
          emissive="#f5c444"
          emissiveIntensity={active ? 2.0 : 0.6}
        />
      </mesh>
      <mesh position={[0, 0.36, 0]}>
        <sphereGeometry args={[0.055, 14, 14]} />
        <meshLambertMaterial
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
  const coreRef = useRef<THREE.MeshLambertMaterial>(null);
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
        <meshLambertMaterial color="#e6dcc8" />
      </mesh>
      {/* Split-level rounded cream laboratory bay */}
      <mesh position={[-0.08, 0.115, -0.02]}>
        <boxGeometry args={[0.34, 0.12, 0.24]} />
        <meshLambertMaterial color="#fbf7ee" />
      </mesh>
      {/* Curved skylight roof */}
      <mesh position={[-0.08, 0.175, -0.02]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.095, 0.095, 0.34, 14, 1, false, 0, Math.PI]} />
        <meshLambertMaterial color="#162c44" />
      </mesh>
      <mesh position={[-0.08, 0.22, -0.02]}>
        <boxGeometry args={[0.28, 0.02, 0.06]} />
        <meshLambertMaterial
          color="#fde68a"
          emissive="#f5c444"
          emissiveIntensity={active ? 2.6 : 1.3}
        />
      </mesh>
      {/* Front workshop window strip */}
      <mesh position={[-0.08, 0.11, 0.102]}>
        <boxGeometry args={[0.26, 0.048, 0.012]} />
        <meshLambertMaterial
          color="#7dd3fc"
          emissive="#38bdf8"
          emissiveIntensity={active ? 2.4 : 1.1}
        />
      </mesh>

      {/* Glowing amber/teal containment cylinder with rotating brass coils */}
      <group position={[0.16, 0.065, 0.02]}>
        <mesh position={[0, 0.025, 0]}>
          <cylinderGeometry args={[0.115, 0.125, 0.05, 16]} />
          <meshLambertMaterial color="#162c44" />
        </mesh>
        <mesh position={[0, 0.16, 0]}>
          <cylinderGeometry args={[0.072, 0.072, 0.24, 16]} />
          <meshLambertMaterial
            ref={coreRef}
            color="#5eead4"
            emissive="#14b8a6"
            emissiveIntensity={1.45}
          />
        </mesh>
        <group ref={coilRef} position={[0, 0.16, 0]}>
          {[-0.065, 0, 0.065].map((y) => (
            <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.095, 0.01, 8, 22]} />
              <meshLambertMaterial color="#f5c444" />
            </mesh>
          ))}
        </group>
        <mesh position={[0, 0.295, 0]}>
          <cylinderGeometry args={[0.095, 0.11, 0.04, 16]} />
          <meshLambertMaterial color="#f46b45" />
        </mesh>
        {/* Rooftop telemetry antenna */}
        <mesh position={[0, 0.4, 0]}>
          <cylinderGeometry args={[0.006, 0.011, 0.18, 8]} />
          <meshLambertMaterial color="#e2e8f0" />
        </mesh>
        <mesh position={[0, 0.5, 0]}>
          <sphereGeometry args={[0.022, 10, 10]} />
          <meshLambertMaterial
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
    const lat = 6 + Math.sin(t) * 5.5;
    const lon = 32 + Math.cos(t) * 8.5;
    const nextLat = 6 + Math.sin(t + 0.05) * 5.5;
    const nextLon = 32 + Math.cos(t + 0.05) * 8.5;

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
      <SurfaceMount lat={2} lon={46} embed={0.02} scale={0.92}>
        <mesh position={[0, 0.03, 0]}>
          <cylinderGeometry args={[0.085, 0.105, 0.06, 14]} />
          <meshLambertMaterial color="#e6dcc8" />
        </mesh>
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[0.038, 0.056, 0.15, 14]} />
          <meshLambertMaterial color="#fbf7ee" />
        </mesh>
        <mesh position={[0, 0.14, 0]}>
          <cylinderGeometry args={[0.044, 0.051, 0.042, 14]} />
          <meshLambertMaterial color="#f46b45" />
        </mesh>
        <mesh position={[0, 0.215, 0]}>
          <cylinderGeometry args={[0.036, 0.036, 0.042, 12]} />
          <meshLambertMaterial
            color="#fef08a"
            emissive="#f5c444"
            emissiveIntensity={2.3}
          />
        </mesh>
        <mesh position={[0, 0.25, 0]}>
          <coneGeometry args={[0.046, 0.04, 12]} />
          <meshLambertMaterial color="#f46b45" />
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
          <meshLambertMaterial color="#fbf7ee" />
        </mesh>
        <mesh position={[0, 0.02, 0]}>
          <boxGeometry args={[0.052, 0.012, 0.088]} />
          <meshLambertMaterial color="#14b8a6" />
        </mesh>
        <mesh position={[0, 0.038, -0.005]}>
          <boxGeometry args={[0.034, 0.024, 0.052]} />
          <meshLambertMaterial color="#fbf7ee" />
        </mesh>
        <mesh position={[0, 0.042, 0.022]}>
          <boxGeometry args={[0.028, 0.01, 0.006]} />
          <meshLambertMaterial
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
        <meshLambertMaterial color="#e2e8f0" />
      </mesh>
      <mesh position={[0, 0, -0.015]}>
        <boxGeometry args={[0.105, 0.008, 0.036]} />
        <meshLambertMaterial color="#14b8a6" />
      </mesh>
      <mesh position={[0, 0.018, 0.01]}>
        <boxGeometry args={[0.026, 0.016, 0.048]} />
        <meshLambertMaterial
          color="#7dd3fc"
          emissive="#38bdf8"
          emissiveIntensity={1.6}
        />
      </mesh>
      <mesh position={[0, 0, 0.072]}>
        <sphereGeometry args={[0.013, 8, 8]} />
        <meshLambertMaterial
          color="#fef08a"
          emissive="#f5c444"
          emissiveIntensity={2.6}
        />
      </mesh>
      <mesh position={[0, 0, -0.082]}>
        <sphereGeometry args={[0.016, 8, 8]} />
        <meshLambertMaterial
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
        <meshLambertMaterial color="#fbf7ee" />
      </mesh>
      <mesh>
        <tubeGeometry args={[curve, 48, 0.011, 6, false]} />
        <meshLambertMaterial
          color="#f46b45"
          emissive="#f46b45"
          emissiveIntensity={0.45}
        />
      </mesh>

      {pylons.map((p, idx) => (
        <group key={idx} position={p.pos} quaternion={p.quat}>
          <mesh>
            <cylinderGeometry args={[0.016, 0.026, p.height, 8]} />
            <meshLambertMaterial color="#e5dcc8" />
          </mesh>
          <mesh position={[0, p.height * 0.4, 0]}>
            <boxGeometry args={[0.068, 0.02, 0.026]} />
            <meshLambertMaterial color="#f5c444" />
          </mesh>
        </group>
      ))}

      <group ref={shuttleRef}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <capsuleGeometry args={[0.032, 0.14, 6, 12]} />
          <meshLambertMaterial color="#fbf7ee" />
        </mesh>
        <mesh position={[0, -0.008, 0]}>
          <boxGeometry args={[0.072, 0.014, 0.15]} />
          <meshLambertMaterial color="#f46b45" />
        </mesh>
        <mesh position={[0, 0.014, 0]}>
          <boxGeometry args={[0.068, 0.016, 0.11]} />
          <meshLambertMaterial
            color="#7dd3fc"
            emissive="#38bdf8"
            emissiveIntensity={1.6}
          />
        </mesh>
        <mesh position={[0, 0.005, 0.095]}>
          <sphereGeometry args={[0.016, 8, 8]} />
          <meshLambertMaterial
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
  { lat: 44, lon: 6, h: 0.16, w: 0.06, color: '#162c44', trim: '#f5c444', shape: 'tower' },
  { lat: 10, lon: -30, h: 0.14, w: 0.055, color: '#fbf7ee', trim: '#f46b45', shape: 'tower' },
  { lat: 34, lon: -24, h: 0.09, w: 0.072, color: '#14b8a6', trim: '#fbf7ee', shape: 'dome' },
  { lat: 12, lon: -28, h: 0.11, w: 0.055, color: '#5b8f64', trim: '#8cc084', shape: 'tree' },
  { lat: -22, lon: -58, h: 0.12, w: 0.06, color: '#52875c', trim: '#98cb8e', shape: 'tree' },
  { lat: -22, lon: -36, h: 0.1, w: 0.05, color: '#61966a', trim: '#a3d398', shape: 'tree' },
  { lat: -18, lon: -16, h: 0.11, w: 0.052, color: '#548b5e', trim: '#8ec286', shape: 'tree' },
  { lat: -24, lon: -12, h: 0.09, w: 0.046, color: '#65996e', trim: '#a5d49c', shape: 'tree' },
  { lat: 12, lon: 78, h: 0.24, w: 0.075, color: '#fbf7ee', trim: '#38bdf8', shape: 'tower' },
  { lat: 12, lon: 60, h: 0.19, w: 0.065, color: '#f5c444', trim: '#fbf7ee', shape: 'tower' },
  { lat: -16, lon: 46, h: 0.17, w: 0.062, color: '#fbf7ee', trim: '#f46b45', shape: 'tower' },
  { lat: -20, lon: 58, h: 0.09, w: 0.08, color: '#14b8a6', trim: '#fbf7ee', shape: 'dome' },
  { lat: 22, lon: 62, h: 0.15, w: 0.056, color: '#162c44', trim: '#38bdf8', shape: 'tower' },
  { lat: -36, lon: -6, h: 0.22, w: 0.07, color: '#fbf7ee', trim: '#f5c444', shape: 'tower' },
  { lat: -26, lon: 34, h: 0.2, w: 0.068, color: '#e68c5c', trim: '#fbf7ee', shape: 'tower' },
  { lat: -48, lon: 36, h: 0.1, w: 0.078, color: '#f5c444', trim: '#162c44', shape: 'dome' },
  { lat: 8, lon: 146, h: 0.3, w: 0.08, color: '#fbf7ee', trim: '#f46b45', shape: 'tower' },
  { lat: 10, lon: 150, h: 0.24, w: 0.072, color: '#162c44', trim: '#38bdf8', shape: 'tower' },
  { lat: 4, lon: 142, h: 0.11, w: 0.085, color: '#14b8a6', trim: '#fbf7ee', shape: 'dome' },
  { lat: 20, lon: 154, h: 0.18, w: 0.06, color: '#f5c444', trim: '#fbf7ee', shape: 'tower' },
  { lat: -6, lon: -150, h: 0.24, w: 0.072, color: '#fbf7ee', trim: '#14b8a6', shape: 'tower' },
  { lat: -26, lon: -116, h: 0.19, w: 0.065, color: '#f46b45', trim: '#fbf7ee', shape: 'tower' },
  { lat: 24, lon: -116, h: 0.26, w: 0.074, color: '#fbf7ee', trim: '#f5c444', shape: 'tower' },
  { lat: 28, lon: -122, h: 0.16, w: 0.056, color: '#162c44', trim: '#38bdf8', shape: 'tower' },
  { lat: -44, lon: 146, h: 0.11, w: 0.055, color: '#5b8f64', trim: '#98cb8e', shape: 'tree' },
  { lat: -46, lon: 162, h: 0.1, w: 0.05, color: '#61966a', trim: '#a3d398', shape: 'tree' },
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
          <meshLambertMaterial color="#8d6e52" />
        </mesh>
        <mesh position={[0, spec.h * 0.8, 0]}>
          <dodecahedronGeometry args={[spec.w, 0]} />
          <meshLambertMaterial color={spec.color} />
        </mesh>
        <mesh position={[spec.w * 0.55, spec.h * 0.66, 0]}>
          <dodecahedronGeometry args={[spec.w * 0.62, 0]} />
          <meshLambertMaterial color={spec.trim} />
        </mesh>
      </SurfaceMount>
    );
  }

  if (spec.shape === 'dome') {
    return (
      <SurfaceMount lat={spec.lat} lon={spec.lon} embed={0.03}>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[spec.w * 1.05, spec.w * 1.15, 0.04, 12]} />
          <meshLambertMaterial color="#e6dcc8" />
        </mesh>
        <mesh position={[0, 0.035, 0]}>
          <sphereGeometry args={[spec.w, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshLambertMaterial color={spec.color} />
        </mesh>
        <mesh position={[0, 0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[spec.w * 0.92, 0.008, 6, 16]} />
          <meshLambertMaterial color={spec.trim} emissive={spec.trim} emissiveIntensity={0.6} />
        </mesh>
      </SurfaceMount>
    );
  }

  return (
    <SurfaceMount lat={spec.lat} lon={spec.lon} embed={0.03}>
      <mesh position={[0, spec.h / 2, 0]}>
        <boxGeometry args={[spec.w, spec.h, spec.w]} />
        <meshLambertMaterial color={spec.color} />
      </mesh>
      <mesh position={[0, spec.h * 0.64, 0]}>
        <boxGeometry args={[spec.w * 1.04, spec.h * 0.16, spec.w * 1.04]} />
        <meshLambertMaterial
          color={spec.trim}
          emissive={spec.trim}
          emissiveIntensity={1.1}
        />
      </mesh>
      <mesh position={[0, spec.h + 0.012, 0]}>
        <boxGeometry args={[spec.w * 1.24, 0.018, spec.w * 1.24]} />
        <meshLambertMaterial color={spec.trim} />
      </mesh>
      <mesh position={[0, spec.h + 0.048, 0]}>
        <cylinderGeometry args={[0.005, 0.008, 0.06, 6]} />
        <meshLambertMaterial color="#fbf7ee" />
      </mesh>
    </SurfaceMount>
  );
}

// =====================================
// Roaming Field Engineer (Rusty LOD)
// =====================================

function RoamingRusty({ reducedMotion }: { reducedMotion: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const progressRef = useRef(0);

  const waypoints = useMemo(() => {
    const raw = LANZAR_CHARACTERS.rusty.roamingWaypoints ?? [
      { label: 'LANZAR Labs', lat: -8, lon: -40 },
      { label: 'Monorail Bay', lat: 12, lon: 18 }
    ];
    return raw.map((w) => latLonToVector3(w.lat, w.lon, PLANET_RADIUS + 0.015).normalize());
  }, []);

  const upVec = useRef(new THREE.Vector3());
  const nextVec = useRef(new THREE.Vector3());
  const fwdVec = useRef(new THREE.Vector3());
  const rightVec = useRef(new THREE.Vector3());
  const basisMat = useRef(new THREE.Matrix4());
  const quat = useRef(new THREE.Quaternion());
  const pos = useRef(new THREE.Vector3());

  useFrame((_, delta) => {
    const g = groupRef.current;
    if (!g || waypoints.length < 2) return;
    if (!reducedMotion) {
      progressRef.current = (progressRef.current + Math.min(delta, 0.05) * 0.045) % waypoints.length;
    }
    const idx = Math.floor(progressRef.current);
    const nextIdx = (idx + 1) % waypoints.length;
    const t = progressRef.current - idx;

    // Smooth spherical lerp along planet surface
    const a = waypoints[idx];
    const b = waypoints[nextIdx];
    const dot = THREE.MathUtils.clamp(a.dot(b), -1, 1);
    const theta = Math.acos(dot);
    if (theta < 0.001) {
      upVec.current.copy(a);
    } else {
      const sinT = Math.sin(theta);
      const wa = Math.sin((1 - t) * theta) / sinT;
      const wb = Math.sin(t * theta) / sinT;
      upVec.current.set(a.x * wa + b.x * wb, a.y * wa + b.y * wb, a.z * wa + b.z * wb).normalize();
    }

    pos.current.copy(upVec.current).multiplyScalar(PLANET_RADIUS + 0.015);
    g.position.copy(pos.current);

    nextVec.current.copy(b);
    fwdVec.current.subVectors(nextVec.current, upVec.current.clone().multiplyScalar(nextVec.current.dot(upVec.current)));
    if (fwdVec.current.lengthSq() < 1e-5) {
      fwdVec.current.set(0, 0, 1);
    } else {
      fwdVec.current.normalize();
    }
    rightVec.current.crossVectors(upVec.current, fwdVec.current).normalize();
    basisMat.current.makeBasis(rightVec.current, upVec.current, fwdVec.current);
    quat.current.setFromRotationMatrix(basisMat.current);
    g.quaternion.copy(quat.current);
  });

  return (
    <group ref={groupRef}>
      <LanzarCharacter
        characterId="rusty"
        tier="lod"
        mode={reducedMotion ? 'idle' : 'walk'}
        reducedMotion={reducedMotion}
        scale={0.24}
      />
    </group>
  );
}

// =====================================
// Coffee Police Precinct — Stir My Coffee™ Landmark
// =====================================

function CoffeePoliceStationModel({
  active,
  isFocused = false,
  reducedMotion,
  onEnterInterior
}: {
  active: boolean;
  isFocused?: boolean;
  reducedMotion: boolean;
  onEnterInterior?: () => void;
}) {
  const amberRef = useRef<THREE.MeshStandardMaterial>(null);
  const blueRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    if (amberRef.current) amberRef.current.emissiveIntensity = 0.8 + 1.4 * (0.5 + 0.5 * Math.sin(t * 5.0));
    if (blueRef.current) blueRef.current.emissiveIntensity = 0.8 + 1.4 * (0.5 + 0.5 * Math.sin(t * 5.0 + Math.PI));
  });

  return (
    <group>
      {/* Precinct foundation plaza */}
      <mesh position={[0, 0.035, 0]}>
        <cylinderGeometry args={[0.32, 0.36, 0.07, 18]} />
        <meshLambertMaterial color="#e6dcc8" />
      </mesh>
      {/* Cream-stone station house */}
      <mesh position={[0, 0.16, -0.02]}>
        <boxGeometry args={[0.42, 0.22, 0.28]} />
        <meshLambertMaterial color="#fbf7ee" />
      </mesh>
      {/* Cobalt-navy precinct trim band */}
      <mesh position={[0, 0.24, -0.02]}>
        <boxGeometry args={[0.45, 0.045, 0.31]} />
        <meshLambertMaterial color="#182b46" />
      </mesh>
      {/* Espresso roof cornice */}
      <mesh position={[0, 0.28, -0.02]}>
        <boxGeometry args={[0.48, 0.035, 0.34]} />
        <meshLambertMaterial color="#4a2c1a" />
      </mesh>
      {/* Warm gold illuminated precinct windows */}
      {[-0.12, 0.12].map((wx) => (
        <mesh key={wx} position={[wx, 0.16, 0.122]}>
          <boxGeometry args={[0.075, 0.065, 0.012]} />
          <meshLambertMaterial color="#fef08a" emissive="#f59e0b" emissiveIntensity={active ? 2.2 : 1.1} />
        </mesh>
      ))}
      {/* Rooftop Police Light Bar (Amber / Blue alternating) */}
      <mesh position={[-0.08, 0.32, 0.08]}>
        <boxGeometry args={[0.1, 0.042, 0.06]} />
        <meshStandardMaterial ref={amberRef} color="#f59e0b" emissive="#f59e0b" emissiveIntensity={1.6} />
      </mesh>
      <mesh position={[0.08, 0.32, 0.08]}>
        <boxGeometry args={[0.1, 0.042, 0.06]} />
        <meshStandardMaterial ref={blueRef} color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.6} />
      </mesh>
      {/* Giant Rooftop Stylized Steaming Takeout Cup Monument */}
      <group position={[0, 0.42, -0.04]}>
        <mesh>
          <cylinderGeometry args={[0.082, 0.062, 0.2, 16]} />
          <meshLambertMaterial color="#fbf8f3" />
        </mesh>
        <mesh position={[0, -0.005, 0]}>
          <cylinderGeometry args={[0.076, 0.068, 0.08, 16]} />
          <meshLambertMaterial color="#b98752" />
        </mesh>
        <mesh position={[0, 0.11, 0]}>
          <cylinderGeometry args={[0.088, 0.088, 0.025, 16]} />
          <meshLambertMaterial color="#f5f0e6" />
        </mesh>
        <mesh position={[0, 0.13, 0]}>
          <cylinderGeometry args={[0.072, 0.072, 0.018, 16]} />
          <meshLambertMaterial color="#f5f0e6" />
        </mesh>
      </group>
      {/* Clickable Precinct Entrance */}
      <BuildingEntrance
        position={[0, 0.07, 0.13]}
        accentColor="#f59e0b"
        active={active}
        interactive={Boolean(onEnterInterior)}
        reducedMotion={reducedMotion}
        onEnter={() => onEnterInterior?.()}
      />
      {/* 3D Coffee Cop mascot liaison waving outside the precinct! */}
      <group position={[-0.29, 0.06, 0.31]} rotation={[0, 0.28, 0]}>
        <LanzarCharacter
          characterId="coffee-cop"
          tier="lod"
          mode={isFocused || active ? 'greet' : 'idle'}
          reducedMotion={reducedMotion}
          scale={0.28}
        />
      </group>
    </group>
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
                position={[0, 0.27, 0.36]}
                rotation={[-0.22, 0, 0]}
                width={0.56}
                height={0.17}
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
                position={[-0.22, 0.33, 0.31]}
                rotation={[-0.22, 0, 0]}
                width={0.54}
                height={0.17}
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
                position={[0, 0.26, 0.33]}
                rotation={[-0.22, 0, 0]}
                width={0.6}
                height={0.17}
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
                position={[0.04, 0.26, 0.4]}
                rotation={[-0.22, 0, 0]}
                width={0.58}
                height={0.17}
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
                position={[0, 0.37, 0.29]}
                rotation={[-0.22, 0, 0]}
                width={0.6}
                height={0.17}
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
                position={[0, 0.33, 0.31]}
                rotation={[-0.22, 0, 0]}
                width={0.54}
                height={0.17}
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
                position={[0, 0.27, 0.33]}
                rotation={[-0.22, 0, 0]}
                width={0.54}
                height={0.17}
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
                position={[-0.04, 0.36, 0.31]}
                rotation={[-0.22, 0, 0]}
                width={0.54}
                height={0.17}
              />
            )}
          </>
        );
      case 'coffeeStation':
        return (
          <>
            <CoffeePoliceStationModel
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
                position={[0.14, 0.25, 0.30]}
                rotation={[-0.22, 0, 0]}
                width={0.58}
                height={0.17}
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
            onEnterInterior={onEnterInterior}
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
      <RoamingRusty reducedMotion={reducedMotion} />

      {MINI_WORLD_PROPS.map((spec, idx) => (
        <MiniProp key={idx} spec={spec} />
      ))}
    </group>
  );
}
