/*
    ReusableFacilityInterior.tsx

    Parameterized Atomic Age 3D interior shell shared by Threadline Communications
    Facility (/threadline), Operations Center (/clients), and LANZAR Labs (/labs).

    Responsibilities

    - Render themed floors, vaulted mid-century ribs, overhead golden oculus,
      pre-tuned marquee signage, and compact rotating centerpieces (elevated above sightlines)
    - Render console desks with procedural CanvasTextures disposed cleanly on unmount
    - Mount CharacterAnchorSlot (live Blender 3D hero characters) for Pete & Rusty only — zero Stella
    - Smoothly glide camera on station switches with rAF OrbitControls readiness guard
*/

import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import gsap from 'gsap';
import * as THREE from 'three';
import { THREADLINE_BUILDING } from '../../config/buildings/threadline';
import { CLIENTS_BUILDING } from '../../config/buildings/clients';
import { LABS_BUILDING } from '../../config/buildings/labs';
import type { BuildingConfig, InteriorObjectConfig } from '../../config/buildings/types';
import { InteractiveObject } from './InteractiveObject';
import { BuildingSignage } from '../buildings/BuildingSignage';
import { CharacterAnchorSlot } from '../buildings/CharacterAnchorSlot';
import { preloadCharacter } from '../characters/LanzarCharacter';

// =====================================
// Types & Themes
// =====================================

export type ReusableFacilityId = 'threadline' | 'clients' | 'labs';

interface ReusableFacilityInteriorProps {
  buildingId: ReusableFacilityId;
  activeObjectId: string | null;
  hoveredObjectId: string | null;
  reducedMotion: boolean;
  onSelectObject: (id: string) => void;
  onHoverObject: (id: string | null) => void;
  onExitInterior: () => void;
}

interface ScreenSpec {
  title: string;
  subtitle: string;
  lines: string[];
  accent: string;
}

interface FacilityTheme {
  building: BuildingConfig;
  bg: string;
  floor: string;
  wall: string;
  ringInner: string;
  ringMid: string;
  ringOuter: string;
  spoke: string;
  archPrimary: string;
  archAccent: string;
  marquee: string;
  marqueeAccent: string;
  ornament: 'radar' | 'beacon' | 'reactor';
  screens: Record<string, ScreenSpec>;
}

const FACILITY_THEMES: Record<ReusableFacilityId, FacilityTheme> = {
  threadline: {
    building: THREADLINE_BUILDING,
    bg: '#050f1e',
    floor: '#0c1a2c',
    wall: '#0f233b',
    ringInner: '#fbf7ee',
    ringMid: '#38bdf8',
    ringOuter: '#14b8a6',
    spoke: '#f5c444',
    archPrimary: '#e2e8f0',
    archAccent: '#38bdf8',
    marquee: 'THREADLINE COMMS',
    marqueeAccent: '#38bdf8',
    ornament: 'radar',
    screens: {
      'threadline-engine': {
        title: 'TIMELINE ENGINE',
        subtitle: 'SQLITE WAL + FTS5 // v0.3.0',
        lines: [
          'SMS/MMS • WhatsApp • Signal • Email',
          'Messenger • HTML • PDF • OCR Images',
          'Logs, Direct Paste & Zip-Slip Safe ZIP',
          'SQLite WAL + FTS5 Continuity'
        ],
        accent: '#38bdf8'
      },
      'threadline-cases': {
        title: 'PORTABLE .TL CASES',
        subtitle: 'SHA-256 TAMPER VERIFICATION',
        lines: [
          'Self-Contained .tl SQLite Packages',
          'SHA-256 Manifest Verification',
          'SELECT RANGE + Temporal Window',
          'Bates PDF • Watermark • JSON • CSV'
        ],
        accent: '#14b8a6'
      },
      'threadline-launch': {
        title: 'LAUNCH THREADLINE',
        subtitle: 'LOCAL-FIRST BETA WORKSPACE',
        lines: [
          'Investigators • Attorneys • Press',
          'Local-First SQLite Workspace',
          'Portable .tl Files • No Lock-In',
          'https://threadline.lanzar.me'
        ],
        accent: '#f5c444'
      }
    }
  },
  clients: {
    building: CLIENTS_BUILDING,
    bg: '#061121',
    floor: '#0b1b2f',
    wall: '#102642',
    ringInner: '#fbf7ee',
    ringMid: '#38bdf8',
    ringOuter: '#f5c444',
    spoke: '#f5c444',
    archPrimary: '#fbf7ee',
    archAccent: '#38bdf8',
    marquee: 'OPERATIONS CENTER',
    marqueeAccent: '#38bdf8',
    ornament: 'beacon',
    screens: {
      'clients-portal': {
        title: 'CLIENT PORTAL',
        subtitle: 'PORTAL.LANZAR.ME',
        lines: [
          'Account & Active Services',
          'Multi-Location Directory',
          'Equipment (Model, S/N, Status)',
          'Users • Stripe Billing • Apps'
        ],
        accent: '#38bdf8'
      },
      'clients-support': {
        title: 'SUPPORT TICKETS',
        subtitle: '5-STAGE DIAGNOSTIC INTAKE',
        lines: [
          'Managed IT Support Scope',
          'Web Services & DNS Scope',
          'Threadline App Support Scope',
          'Asset-Filtered Question Trees'
        ],
        accent: '#14b8a6'
      },
      'clients-it-plans': {
        title: 'LOCAL IT (HOMENET)',
        subtitle: 'STANDALONE // IT.LANZAR.ME',
        lines: [
          'Homeowner Plan       $49/mo',
          'Small Business Plan  $250/mo',
          'Full Admin Plan      $500/mo',
          'One-Time Support     $150/hr'
        ],
        accent: '#f5c444'
      }
    }
  },
  labs: {
    building: LABS_BUILDING,
    bg: '#08121b',
    floor: '#101d28',
    wall: '#162836',
    ringInner: '#fbf7ee',
    ringMid: '#f5c444',
    ringOuter: '#f46b45',
    spoke: '#14b8a6',
    archPrimary: '#fbf7ee',
    archAccent: '#f5c444',
    marquee: 'LANZAR LABS',
    marqueeAccent: '#f5c444',
    ornament: 'reactor',
    screens: {
      'labs-ai': {
        title: 'LANZAR AI',
        subtitle: 'DUAL-PERSONA WORKBENCH // BETA',
        lines: [
          'Penny: Act → Observe → Adapt',
          'Pete:  Understand → Plan → Act',
          '3-Tier Memory & Adaptive Depth',
          '8 Canonical Engineering Tools'
        ],
        accent: '#f5c444'
      },
      'labs-thermopredict': {
        title: 'THERMOPREDICT',
        subtitle: 'BUILDING // WPI COLLABORATION',
        lines: [
          'AI Chemical Prediction Platform',
          'Worcester Polytechnic Institute',
          'Academic Research Collaboration',
          'https://predict.wpi.edu'
        ],
        accent: '#38bdf8'
      },
      'labs-stir-my-coffee': {
        title: 'STIR MY COFFEE',
        subtitle: 'LIVE COMMUNITY PLATFORM',
        lines: [
          '19,000+ Nationwide Locations',
          'Patrol Map & Coffeenomics',
          'Web + Android/Capacitor Build',
          'QCC Student of the Month (2026)'
        ],
        accent: '#f46b45'
      }
    }
  }
};

// =====================================
// Procedural Screen Texture
// =====================================

function createConsoleTexture(spec: ScreenSpec): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 460;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#071324';
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
  ctx.lineWidth = 1;
  for (let x = 0; x < c.width; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, c.height);
    ctx.stroke();
  }
  for (let y = 0; y < c.height; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(c.width, y);
    ctx.stroke();
  }

  ctx.fillStyle = '#0e2440';
  ctx.fillRect(0, 0, c.width, 74);
  ctx.fillStyle = spec.accent;
  ctx.fillRect(0, 70, c.width, 5);

  ctx.font = '700 32px "Share Tech Mono", monospace';
  ctx.fillStyle = '#fbf7ee';
  ctx.fillText(spec.title, 30, 47);

  ctx.font = '700 20px "Share Tech Mono", monospace';
  ctx.fillStyle = spec.accent;
  ctx.fillText(spec.subtitle, 30, 124);

  ctx.font = '500 24px "Space Grotesk", sans-serif';
  ctx.fillStyle = '#e2e8f0';
  spec.lines.forEach((line, i) => {
    ctx.fillText(line, 32, 184 + i * 52);
  });

  ctx.strokeStyle = spec.accent;
  ctx.lineWidth = 5;
  ctx.strokeRect(14, 14, c.width - 28, c.height - 28);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// =====================================
// Component
// =====================================

export default function ReusableFacilityInterior({
  buildingId,
  activeObjectId,
  hoveredObjectId,
  reducedMotion,
  onSelectObject,
  onHoverObject,
  onExitInterior
}: ReusableFacilityInteriorProps) {
  const theme = FACILITY_THEMES[buildingId];
  const objects = theme.building.interior?.objects ?? [];

  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);

  const textures = useMemo(() => {
    const out: Record<string, THREE.CanvasTexture> = {};
    for (const [key, spec] of Object.entries(theme.screens)) {
      out[key] = createConsoleTexture(spec);
    }
    return out;
  }, [theme]);

  useEffect(() => {
    if (buildingId === 'threadline') preloadCharacter('pete', 'hero');
    if (buildingId === 'labs') preloadCharacter('rusty', 'hero');
  }, [buildingId]);

  useEffect(() => {
    return () => {
      Object.values(textures).forEach((tex) => tex.dispose());
    };
  }, [textures]);

  const starPositions = useMemo(() => {
    const arr = new Float32Array(160 * 3);
    for (let i = 0; i < 160; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.45 + 0.08;
      const r = 10.5 + Math.random() * 7.5;
      arr[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
      arr[i * 3 + 1] = Math.cos(phi) * r * 0.72 + 0.6;
      arr[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r;
    }
    return arr;
  }, []);

  // Smooth camera glide when switching stations (rAF guard ensures controls ready on deep links)
  useEffect(() => {
    const obj = objects.find((o) => o.id === activeObjectId);
    if (!obj) return;

    let rafId = 0;
    const startGlide = () => {
      const controls = controlsRef.current;
      if (!controls) {
        rafId = window.requestAnimationFrame(startGlide);
        return;
      }

      const target = new THREE.Vector3(
        obj.position[0],
        obj.position[1] + (obj.category === 'character' ? 0.88 : 1.08),
        obj.position[2]
      );
      const endPos = new THREE.Vector3(
        obj.position[0] + obj.cameraOffset[0],
        obj.position[1] + obj.cameraOffset[1],
        obj.position[2] + obj.cameraOffset[2]
      );

      tweenRef.current?.kill();
      const startPos = camera.position.clone();
      const startTarget = controls.target.clone();
      const proxy = { t: 0 };

      tweenRef.current = gsap.to(proxy, {
        t: 1,
        duration: reducedMotion ? 0.01 : 0.85,
        ease: 'power3.inOut',
        onUpdate: () => {
          camera.position.lerpVectors(startPos, endPos, proxy.t);
          controls.target.lerpVectors(startTarget, target, proxy.t);
          controls.update();
        }
      });
    };

    startGlide();

    return () => {
      window.cancelAnimationFrame(rafId);
      tweenRef.current?.kill();
    };
  }, [activeObjectId, camera, objects, reducedMotion]);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    if (outerRingRef.current) {
      outerRingRef.current.rotation.y += dt * (theme.ornament === 'radar' ? 0.65 : 0.42);
      if (theme.ornament !== 'radar') outerRingRef.current.rotation.x += dt * 0.16;
    }
    if (innerRef.current) {
      innerRef.current.rotation.y -= dt * 0.62;
    }
  });

  const isActive = (id: string) => activeObjectId === id || hoveredObjectId === id;

  const getStationYaw = (obj: InteriorObjectConfig): number => {
    return Math.atan2(-obj.position[0], -obj.position[2]);
  };

  const characterId = theme.building.character?.id;

  return (
    <>
      <color attach="background" args={[theme.bg]} />

      <ambientLight intensity={0.48} color="#dbeafe" />
      <hemisphereLight args={[theme.archAccent, theme.floor, 0.6]} />
      <pointLight position={[0, 3.6, 0.85]} intensity={2.2} distance={14} decay={1.6} color="#fff3cf" />
      <directionalLight position={[-4, 4.5, 4]} intensity={1.1} color="#e0f2fe" />
      <directionalLight position={[4.5, 2.5, -4]} intensity={0.95} color={theme.marqueeAccent} />

      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={160}
            array={starPositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial color="#fbf7ee" size={0.085} sizeAttenuation />
      </points>

      {/* Floor deck & concentric Atomic Age rings */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <cylinderGeometry args={[4.5, 4.7, 0.12, 48]} />
        <meshStandardMaterial color={theme.floor} roughness={0.48} metalness={0.28} />
      </mesh>
      <mesh position={[0, 0.012, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.6, 0.042, 8, 64]} />
        <meshStandardMaterial color={theme.ringInner} roughness={0.36} metalness={0.25} />
      </mesh>
      <mesh position={[0, 0.014, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.8, 0.036, 8, 64]} />
        <meshStandardMaterial color={theme.ringMid} emissive={theme.ringMid} emissiveIntensity={0.5} />
      </mesh>
      <mesh position={[0, 0.016, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.95, 0.048, 8, 64]} />
        <meshStandardMaterial color={theme.ringOuter} roughness={0.38} />
      </mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <mesh key={i} position={[0, 0.011, 0]} rotation={[0, (i * Math.PI) / 3, 0]}>
          <boxGeometry args={[7.8, 0.008, 0.038]} />
          <meshStandardMaterial color={theme.spoke} metalness={0.62} roughness={0.3} />
        </mesh>
      ))}

      {/* Perimeter knee wall, brass rail & panoramic dome glass */}
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[4.4, 4.4, 0.8, 48, 1, true]} />
        <meshStandardMaterial color={theme.wall} roughness={0.46} metalness={0.32} side={THREE.BackSide} />
      </mesh>
      <mesh position={[0, 0.82, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[4.38, 0.072, 10, 56]} />
        <meshStandardMaterial color="#f5c444" metalness={0.68} roughness={0.26} />
      </mesh>
      <mesh position={[0, 2.02, 0]}>
        <cylinderGeometry args={[4.36, 4.36, 2.4, 48, 1, true]} />
        <meshStandardMaterial
          color={theme.archAccent}
          transparent
          opacity={0.07}
          roughness={0.1}
          metalness={0.35}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* Vaulted mid-century arches converging to the golden Oculus Ring */}
      {[0.4, 1.2, 2.0, 2.8, 3.6, 4.4, 5.2, 5.95].map((angle, i) => (
        <group key={i} rotation={[0, angle, 0]}>
          <mesh position={[4.2, 2.05, 0]}>
            <boxGeometry args={[0.12, 2.7, 0.16]} />
            <meshStandardMaterial color={theme.archPrimary} roughness={0.4} metalness={0.2} />
          </mesh>
          <mesh position={[4.12, 1.75, 0]}>
            <boxGeometry args={[0.042, 1.65, 0.06]} />
            <meshStandardMaterial color={theme.archAccent} roughness={0.36} metalness={0.32} />
          </mesh>
          <mesh position={[2.8, 3.68, 0]} rotation={[0, 0, 1.12]}>
            <boxGeometry args={[0.14, 3.0, 0.18]} />
            <meshStandardMaterial color={theme.wall} roughness={0.4} metalness={0.3} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 4.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.55, 0.1, 12, 48]} />
        <meshStandardMaterial
          color="#fde68a"
          emissive="#f5c444"
          emissiveIntensity={1.15}
          metalness={0.65}
          roughness={0.24}
        />
      </mesh>

      {/* Compact elevated centerpiece ornament — clears overhead marquee on all viewports */}
      <group position={[0, 3.16, -0.35]}>
        <mesh ref={outerRingRef}>
          <torusGeometry args={[0.42, 0.022, 10, 44]} />
          <meshStandardMaterial
            color={theme.ringMid}
            emissive={theme.ringMid}
            emissiveIntensity={1.35}
            metalness={0.6}
            roughness={0.22}
          />
        </mesh>
        <mesh ref={innerRef}>
          {theme.ornament === 'reactor' ? (
            <cylinderGeometry args={[0.11, 0.11, 0.28, 14]} />
          ) : theme.ornament === 'radar' ? (
            <coneGeometry args={[0.16, 0.22, 16, 1, true]} />
          ) : (
            <octahedronGeometry args={[0.14, 0]} />
          )}
          <meshStandardMaterial
            color={theme.ringOuter}
            emissive={theme.ringOuter}
            emissiveIntensity={1.45}
            metalness={0.45}
            roughness={0.2}
          />
        </mesh>
      </group>

      {/* Pre-tuned overhead illuminated marquee signage (zero tablet top-bar collision) */}
      <BuildingSignage
        text={theme.marquee}
        accentColor={theme.marqueeAccent}
        active
        position={[0, 2.24, -3.55]}
        width={2.35}
        height={0.42}
      />

      {/* Interactive facility stations */}
      {objects.map((obj) => {
        const active = isActive(obj.id);
        const yaw = getStationYaw(obj);

        if (obj.category === 'character' && characterId) {
          const charYaw = Math.atan2(obj.cameraOffset[0], obj.cameraOffset[2]);
          return (
            <InteractiveObject
              key={obj.id}
              id={obj.id}
              position={obj.position}
              rotation={[0, charYaw, 0]}
              accentColor={obj.accentColor}
              active={active}
              reducedMotion={reducedMotion}
              onSelect={onSelectObject}
              onHover={onHoverObject}
            >
              <CharacterAnchorSlot
                characterId={characterId}
                mode={active ? 'greet' : 'idle'}
                reducedMotion={reducedMotion}
                conceptReady={true}
                accentColor={obj.accentColor}
                interactive={false}
              />
            </InteractiveObject>
          );
        }

        if (obj.category === 'exit') {
          return (
            <InteractiveObject
              key={obj.id}
              id={obj.id}
              position={obj.position}
              rotation={[0, yaw, 0]}
              accentColor={obj.accentColor}
              active={active}
              reducedMotion={reducedMotion}
              onSelect={(id) => {
                if (activeObjectId === id) {
                  onExitInterior();
                } else {
                  onSelectObject(id);
                }
              }}
              onHover={onHoverObject}
            >
              <group>
                <mesh position={[0, 0.72, 0]}>
                  <torusGeometry args={[0.56, 0.055, 10, 32, Math.PI]} />
                  <meshStandardMaterial
                    color="#fbf7ee"
                    metalness={0.35}
                    roughness={0.32}
                  />
                </mesh>
                <mesh position={[0, 0.72, -0.02]}>
                  <torusGeometry args={[0.5, 0.022, 8, 32, Math.PI]} />
                  <meshStandardMaterial
                    color={obj.accentColor}
                    emissive={obj.accentColor}
                    emissiveIntensity={active ? 2.4 : 1.1}
                  />
                </mesh>
                <mesh position={[-0.56, 0.36, 0]}>
                  <boxGeometry args={[0.1, 0.72, 0.14]} />
                  <meshStandardMaterial color="#162c44" metalness={0.35} roughness={0.4} />
                </mesh>
                <mesh position={[0.56, 0.36, 0]}>
                  <boxGeometry args={[0.1, 0.72, 0.14]} />
                  <meshStandardMaterial color="#162c44" metalness={0.35} roughness={0.4} />
                </mesh>
                <mesh position={[0, 0.38, -0.02]}>
                  <planeGeometry args={[1.02, 0.76]} />
                  <meshBasicMaterial
                    color={obj.accentColor}
                    transparent
                    opacity={active ? 0.24 : 0.1}
                    side={THREE.DoubleSide}
                  />
                </mesh>
              </group>
            </InteractiveObject>
          );
        }

        const tex = textures[obj.id];
        return (
          <InteractiveObject
            key={obj.id}
            id={obj.id}
            position={obj.position}
            rotation={[0, yaw, 0]}
            accentColor={obj.accentColor}
            active={active}
            reducedMotion={reducedMotion}
            hitRadius={0.95}
            hitCenterY={0.95}
            onSelect={onSelectObject}
            onHover={onHoverObject}
          >
            <group>
              {/* Console pedestal */}
              <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
                <boxGeometry args={[1.38, 0.84, 0.62]} />
                <meshStandardMaterial color="#102542" roughness={0.45} metalness={0.32} />
              </mesh>
              {/* Brushed cream countertop */}
              <mesh position={[0, 0.86, 0]}>
                <boxGeometry args={[1.48, 0.06, 0.72]} />
                <meshStandardMaterial color="#e6dcc8" roughness={0.38} metalness={0.18} />
              </mesh>
              {/* Vertical accent light bars */}
              {[-0.56, 0.56].map((x) => (
                <mesh key={x} position={[x, 0.44, 0.32]}>
                  <boxGeometry args={[0.045, 0.48, 0.02]} />
                  <meshStandardMaterial
                    color={obj.accentColor}
                    emissive={obj.accentColor}
                    emissiveIntensity={active ? 2.2 : 1.0}
                  />
                </mesh>
              ))}
              {/* Elevated angled display frame */}
              <group position={[0, 1.38, -0.08]}>
                <mesh>
                  <boxGeometry args={[1.44, 0.9, 0.08]} />
                  <meshStandardMaterial color="#0b1a2e" metalness={0.5} roughness={0.3} />
                </mesh>
                <mesh position={[0, 0, 0.044]}>
                  <planeGeometry args={[1.34, 0.8]} />
                  <meshStandardMaterial
                    map={tex}
                    emissive={obj.accentColor}
                    emissiveMap={tex}
                    emissiveIntensity={active ? 0.92 : 0.62}
                    roughness={0.62}
                    metalness={0.05}
                  />
                </mesh>
                <mesh position={[0, -0.47, 0]}>
                  <boxGeometry args={[1.46, 0.035, 0.1]} />
                  <meshStandardMaterial
                    color={obj.accentColor}
                    emissive={obj.accentColor}
                    emissiveIntensity={active ? 2.0 : 0.9}
                  />
                </mesh>
              </group>
            </group>
          </InteractiveObject>
        );
      })}

      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        enableDamping
        dampingFactor={0.07}
        minDistance={1.8}
        maxDistance={5.4}
        minPolarAngle={0.45}
        maxPolarAngle={Math.PI * 0.48}
        onStart={() => tweenRef.current?.kill()}
      />
    </>
  );
}
