/*
    LabsHangarInterior.tsx

    Phase 2E-6 bespoke 3D interior: LANZAR Labs — Vaulted Industrial R&D Hangar
    & Cleanroom Bay. Retires ReusableFacilityInterior.tsx completely, completing
    7/7 bespoke Atomic Age facility interiors.

    Design Direction: Optimistic 1955 aerospace R&D hangar uniting three purpose-built
    prototype zones (LANZAR AI workbench, ThermoPredict cleanroom bench, Stir My Coffee
    espresso kiosk) under a safety-yellow gantry crane, with softly balanced warm-neutral
    lighting tuned for Rusty's cream sleeves and varsity jacket.

    Responsibilities

    - Render deep slate epoxy-terrazzo floor with zone bay inlays, instanced steel I-beam
      hangar ribs, overhead yellow gantry crane with gentle trolley travel, aerospace sky
      cyclorama, and recessed cleanroom molecular lattice bay
    - Mount two proud bulkhead exhibits: Dual-Persona AI Automaton (GalleryLightboxFrame)
      and backlit R&D Prototype & WPI Research Schematic Board
    - Preserve all 5 interactive stations driven by src/config/buildings/labs.ts
      (including Rusty's live Phase 2D Blender .glb character)
    - Open on a wide architectural establishing shot before station zoom clicks
    - Dispose all generated CanvasTextures and loaded WebP textures cleanly on unmount
*/

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import gsap from 'gsap';
import * as THREE from 'three';
import { LABS_BUILDING } from '../../config/buildings/labs';
import { InteractiveObject } from './InteractiveObject';
import { BuildingSignage } from '../buildings/BuildingSignage';
import { CharacterAnchorSlot } from '../buildings/CharacterAnchorSlot';
import { preloadCharacter } from '../characters/LanzarCharacter';
import {
  createPlasterTextures,
  createTerrazzoTextures,
  createWalnutTextures
} from './shared/atomicMaterials';
import { GalleryLightboxFrame } from './shared/GalleryLightboxFrame';
import {
  AtomicBulletPlanter,
  MidCenturyArmchair,
  MidCenturyCoffeeTable
} from './shared/AtomicFurniture';

// =====================================
// Constants & Establishing Framing
// =====================================

const ESTABLISHING_CAM = new THREE.Vector3(0.3, 2.32, 5.25);
const ESTABLISHING_TARGET = new THREE.Vector3(0.0, 1.38, -1.35);

// =====================================
// Props
// =====================================

interface LabsHangarInteriorProps {
  activeObjectId: string | null;
  hoveredObjectId: string | null;
  reducedMotion: boolean;
  onSelectObject: (id: string) => void;
  onHoverObject: (id: string | null) => void;
  onExitInterior: () => void;
}

// =====================================
// Procedural Screen & R&D Schematic Board Textures
// =====================================

function createLabsScreenTexture(
  title: string,
  subtitle: string,
  lines: string[],
  accent: string
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 460;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#091522';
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

  ctx.fillStyle = '#112538';
  ctx.fillRect(0, 0, c.width, 74);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 70, c.width, 5);

  ctx.font = '700 32px "Share Tech Mono", monospace';
  ctx.fillStyle = '#fbf7ee';
  ctx.fillText(title, 30, 47);

  ctx.font = '700 20px "Share Tech Mono", monospace';
  ctx.fillStyle = accent;
  ctx.fillText(subtitle, 30, 124);

  ctx.font = '500 24px "Space Grotesk", sans-serif';
  ctx.fillStyle = '#e2e8f0';
  lines.forEach((line, i) => {
    ctx.fillText(line, 32, 184 + i * 52);
  });

  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  ctx.strokeRect(14, 14, c.width - 28, c.height - 28);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createResearchBoardTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 576;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#0c1826';
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.fillStyle = '#172a3d';
  ctx.fillRect(0, 0, c.width, 86);
  ctx.fillStyle = '#f5c444';
  ctx.fillRect(0, 82, c.width, 5);
  ctx.font = '700 29px "Share Tech Mono", monospace';
  ctx.fillStyle = '#fbf7ee';
  ctx.fillText('R&D PROTOTYPE & RESEARCH SCHEMATIC', 38, 54);

  // Strictly verified public initiatives only (zero hidden/dev entries)
  const items = [
    {
      title: 'LANZAR AI',
      badge: 'PENNY + PETE // BETA',
      detail: 'Dual-persona workbench, 3-tier memory & 8 tools',
      host: 'ai.lanzar.me',
      color: '#f5c444'
    },
    {
      title: 'THERMOPREDICT',
      badge: 'WPI COLLABORATION // BUILDING',
      detail: 'Academic research led by Worcester Polytechnic Institute',
      host: 'predict.wpi.edu',
      color: '#38bdf8'
    },
    {
      title: 'STIR MY COFFEE™',
      badge: '19,000+ LOCATIONS // LIVE',
      detail: 'Patrol Map, Coffeenomics & Android/Capacitor build',
      host: 'stirmycoffee.com',
      color: '#f46b45'
    }
  ];

  items.forEach((item, i) => {
    const y = 122 + i * 136;
    ctx.fillStyle = 'rgba(255, 247, 230, 0.06)';
    ctx.fillRect(38, y, c.width - 76, 114);
    ctx.fillStyle = item.color;
    ctx.fillRect(38, y, 10, 114);

    ctx.font = '700 26px "Share Tech Mono", monospace';
    ctx.fillStyle = '#fbf7ee';
    ctx.fillText(item.title, 70, y + 40);

    ctx.font = '700 18px "Share Tech Mono", monospace';
    ctx.fillStyle = item.color;
    ctx.fillText(item.badge, 70, y + 70);

    ctx.font = '500 19px "Space Grotesk", sans-serif';
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(item.detail, 70, y + 99);

    ctx.font = '700 19px "Share Tech Mono", monospace';
    ctx.fillStyle = item.color;
    ctx.textAlign = 'right';
    ctx.fillText(item.host, c.width - 62, y + 42);
    ctx.textAlign = 'left';
  });

  ctx.strokeStyle = '#e0bd65';
  ctx.lineWidth = 6;
  ctx.strokeRect(16, 16, c.width - 32, c.height - 32);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// =====================================
// Instanced Canted Steel I-Beam Hangar Ribs (10)
// =====================================

function HangarRibs() {
  const steelRef = useRef<THREE.InstancedMesh>(null);
  const amberRef = useRef<THREE.InstancedMesh>(null);
  const zStops = useMemo(() => [-3.8, -2.0, -0.2, 1.6, 3.4], []);

  useEffect(() => {
    const steel = steelRef.current;
    const amber = amberRef.current;
    if (!steel || !amber) return;
    const dummy = new THREE.Object3D();
    let idx = 0;
    for (const z of zStops) {
      for (const side of [-1, 1]) {
        dummy.position.set(side * 5.45, 2.45, z);
        dummy.rotation.set(0, 0, side * -0.1);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        steel.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(side * 5.33, 2.45, z);
        dummy.rotation.set(0, 0, side * -0.1);
        dummy.updateMatrix();
        amber.setMatrixAt(idx, dummy.matrix);
        idx++;
      }
    }
    steel.instanceMatrix.needsUpdate = true;
    amber.instanceMatrix.needsUpdate = true;
  }, [zStops]);

  return (
    <>
      <instancedMesh ref={steelRef} args={[undefined, undefined, zStops.length * 2]}>
        <boxGeometry args={[0.18, 3.9, 0.22]} />
        <meshStandardMaterial color="#1f2d3c" roughness={0.44} metalness={0.54} />
      </instancedMesh>
      <instancedMesh ref={amberRef} args={[undefined, undefined, zStops.length * 2]}>
        <boxGeometry args={[0.045, 3.76, 0.08]} />
        <meshStandardMaterial color="#f5c444" roughness={0.34} metalness={0.42} />
      </instancedMesh>
    </>
  );
}

// =====================================
// Recessed 3D Molecular Bond Cluster
// =====================================

const MOLECULE_NODES: Array<{ pos: [number, number, number]; color: string; r: number }> = [
  { pos: [0, 0, 0], color: '#f5c444', r: 0.14 },
  { pos: [-0.46, 0.28, 0.04], color: '#38bdf8', r: 0.1 },
  { pos: [0.46, 0.28, -0.04], color: '#38bdf8', r: 0.1 },
  { pos: [-0.36, -0.34, -0.04], color: '#14b8a6', r: 0.095 },
  { pos: [0.38, -0.32, 0.05], color: '#f46b45', r: 0.095 },
  { pos: [0, 0.56, 0.02], color: '#e2e8f0', r: 0.08 }
];

const MOLECULE_BONDS: Array<[number, number]> = [
  [0, 1],
  [0, 2],
  [0, 3],
  [0, 4],
  [1, 5],
  [2, 5]
];

function MolecularLattice({ reducedMotion }: { reducedMotion: boolean }) {
  const clusterRef = useRef<THREE.Group>(null);

  const bondTransforms = useMemo(() => {
    const up = new THREE.Vector3(0, 1, 0);
    return MOLECULE_BONDS.map(([a, b]) => {
      const start = new THREE.Vector3(...MOLECULE_NODES[a].pos);
      const end = new THREE.Vector3(...MOLECULE_NODES[b].pos);
      const mid = start.clone().add(end).multiplyScalar(0.5);
      const dir = end.clone().sub(start);
      const len = dir.length();
      const quat = new THREE.Quaternion().setFromUnitVectors(up, dir.normalize());
      return { mid, len, quat };
    });
  }, []);

  useFrame((_, delta) => {
    if (reducedMotion || !clusterRef.current) return;
    clusterRef.current.rotation.y += Math.min(delta, 0.05) * 0.35;
  });

  return (
    <group ref={clusterRef} position={[0, 0.42, 0.04]}>
      {bondTransforms.map((b, i) => (
        <mesh key={i} position={b.mid} quaternion={b.quat}>
          <cylinderGeometry args={[0.016, 0.016, b.len, 8]} />
          <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.24} />
        </mesh>
      ))}
      {MOLECULE_NODES.map((n, i) => (
        <mesh key={i} position={n.pos}>
          <sphereGeometry args={[n.r, 16, 16]} />
          <meshStandardMaterial
            color={n.color}
            emissive={n.color}
            emissiveIntensity={0.42}
            roughness={0.26}
            metalness={0.3}
          />
        </mesh>
      ))}
    </group>
  );
}

// =====================================
// Main Component
// =====================================

export default function LabsHangarInterior({
  activeObjectId,
  hoveredObjectId,
  reducedMotion,
  onSelectObject,
  onHoverObject,
  onExitInterior
}: LabsHangarInteriorProps) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const trolleyRef = useRef<THREE.Group>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const isInitialMountRef = useRef(true);
  const clockAccumRef = useRef(0);
  const [skyTex, setSkyTex] = useState<THREE.Texture | null>(null);

  const objects = LABS_BUILDING.interior?.objects ?? [];

  const terrazzo = useMemo(() => createTerrazzoTextures(6, 6, '#152230'), []);
  const walnut = useMemo(() => createWalnutTextures(3, 2), []);
  const plaster = useMemo(() => createPlasterTextures(4, 2), []);
  const researchBoardTex = useMemo(() => createResearchBoardTexture(), []);

  // Load aerospace sky cyclorama WebP non-blockingly
  useEffect(() => {
    let active = true;
    let loaded: THREE.Texture | null = null;
    const loader = new THREE.TextureLoader();

    loader.load('/assets/textures/labs/labs-hangar-sky.webp', (tex) => {
      if (!active) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.anisotropy = 4;
      loaded = tex;
      setSkyTex(tex);
    });

    return () => {
      active = false;
      if (loaded) loaded.dispose();
    };
  }, []);

  const textures = useMemo(() => {
    return {
      ai: createLabsScreenTexture(
        'LANZAR AI',
        'DUAL-PERSONA WORKBENCH // BETA',
        [
          'Penny: Act → Observe → Adapt',
          'Pete:  Understand → Plan → Act',
          '3-Tier Memory & Adaptive Depth',
          '8 Canonical Engineering Tools'
        ],
        '#f5c444'
      ),
      thermo: createLabsScreenTexture(
        'THERMOPREDICT',
        'BUILDING // WPI COLLABORATION',
        [
          'AI Chemical Prediction Platform',
          'Worcester Polytechnic Institute',
          'Academic Research Collaboration',
          'https://predict.wpi.edu'
        ],
        '#38bdf8'
      ),
      coffee: createLabsScreenTexture(
        'STIR MY COFFEE',
        'LIVE COMMUNITY PLATFORM',
        [
          '19,000+ Nationwide Locations',
          'Patrol Map & Coffeenomics',
          'Web + Android/Capacitor Build',
          'QCC Student of the Month (2026)'
        ],
        '#f46b45'
      )
    };
  }, []);

  useEffect(() => {
    preloadCharacter('rusty', 'hero');
  }, []);

  useEffect(() => {
    return () => {
      terrazzo.dispose();
      walnut.dispose();
      plaster.dispose();
      researchBoardTex.dispose();
      Object.values(textures).forEach((tex) => tex.dispose());
    };
  }, [terrazzo, walnut, plaster, researchBoardTex, textures]);

  // Wide establishing arrival shot on /labs/; smooth glide on clicks or deep links
  useEffect(() => {
    let rafId = 0;

    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      if (!activeObjectId || activeObjectId === 'labs-ai') {
        const setWide = () => {
          const controls = controlsRef.current;
          if (!controls) {
            rafId = window.requestAnimationFrame(setWide);
            return;
          }
          camera.position.copy(ESTABLISHING_CAM);
          controls.target.copy(ESTABLISHING_TARGET);
          controls.update();
        };
        setWide();
        return () => window.cancelAnimationFrame(rafId);
      }
    }

    const obj = objects.find((o) => o.id === activeObjectId);
    if (!obj) return;

    const startGlide = () => {
      const controls = controlsRef.current;
      if (!controls) {
        rafId = window.requestAnimationFrame(startGlide);
        return;
      }

      const target = new THREE.Vector3(
        obj.position[0],
        obj.id === 'rusty-podium' ? 0.94 : 1.02,
        obj.position[2]
      );
      const endPos = new THREE.Vector3(
        THREE.MathUtils.clamp(obj.position[0] + obj.cameraOffset[0], -4.65, 4.65),
        obj.position[1] + obj.cameraOffset[1],
        THREE.MathUtils.clamp(obj.position[2] + obj.cameraOffset[2], -4.15, 4.45)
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
    clockAccumRef.current += Math.min(delta, 0.05);
    if (trolleyRef.current) {
      trolleyRef.current.position.x = Math.sin(clockAccumRef.current * 0.24) * 1.6;
    }
  });

  const isActive = (id: string) => activeObjectId === id || hoveredObjectId === id;
  const getObj = (id: string) => objects.find((o) => o.id === id);

  return (
    <>
      <color attach="background" args={['#0d1824']} />
      <fog attach="fog" args={['#0f1d2b', 16, 38]} />

      {/* Softly balanced warm-neutral PMREM (prevents blown-out whites on Rusty!) */}
      <Environment resolution={64}>
        <Lightformer form="rect" intensity={1.05} position={[-5, 6, 4]} rotation={[Math.PI / 4, 0, 0]} scale={[10, 4, 1]} color="#fff1dc" />
        <Lightformer form="ring" intensity={0.9} position={[0, 7, 0]} rotation={[Math.PI / 2, 0, 0]} scale={10} color="#f5e2c4" />
        <Lightformer form="rect" intensity={0.7} position={[6, 3, -3]} rotation={[0, -Math.PI / 2, 0]} scale={[10, 4, 1]} color="#f5c444" />
        <Lightformer form="rect" intensity={0.45} position={[0, 3, -7]} scale={[12, 3, 1]} color="#bae6fd" />
      </Environment>

      {/* Harmonized lighting rig keeping Rusty's cream sleeves & face in rich mid-tones */}
      <ambientLight intensity={0.42} color="#fff2de" />
      <hemisphereLight args={['#f5e7d0', '#182635', 0.58]} />
      <directionalLight position={[-3.8, 6.8, 5.2]} intensity={1.08} color="#fff3e2" />
      <directionalLight position={[4.5, 3.6, -3.5]} intensity={0.54} color="#f5c444" />
      <pointLight position={[0.4, 3.9, -1.2]} intensity={1.15} distance={15} decay={1.7} color="#ffefd4" />

      {/* Aerospace Sunrise Sky Cyclorama */}
      <mesh position={[0, 3.1, 0]}>
        <cylinderGeometry args={[16.5, 16.5, 11.5, 48, 1, true]} />
        {skyTex ? (
          <meshBasicMaterial key="labs-sky-loaded" map={skyTex} side={THREE.BackSide} toneMapped={false} />
        ) : (
          <meshBasicMaterial key="labs-sky-loading" color="#112233" side={THREE.BackSide} />
        )}
      </mesh>

      {/* Deep Slate Epoxy-Terrazzo Floor (11.6 × 10.4u) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[11.6, 10.4]} />
        <meshStandardMaterial
          map={terrazzo.map}
          bumpMap={terrazzo.bumpMap}
          bumpScale={0.012}
          roughness={0.44}
          metalness={0.18}
        />
      </mesh>

      {/* Prototype Zone Bay Inlays (Amber AI / Cyan ThermoPredict / Coral Coffee) */}
      {[
        { x: -2.65, z: -2.05, c: '#f5c444' },
        { x: 0, z: -2.35, c: '#38bdf8' },
        { x: 2.85, z: -1.85, c: '#f46b45' }
      ].map((zone) => (
        <group key={zone.c} position={[zone.x, 0.012, zone.z]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.28, 1.33, 40]} />
            <meshStandardMaterial color={zone.c} emissive={zone.c} emissiveIntensity={0.62} />
          </mesh>
        </group>
      ))}
      {/* Main brushed-steel bay lane strips */}
      {[-4.1, 4.1].map((x) => (
        <mesh key={x} position={[x, 0.011, -0.25]}>
          <boxGeometry args={[0.045, 0.01, 8.6]} />
          <meshStandardMaterial color="#f5c444" metalness={0.62} roughness={0.34} />
        </mesh>
      ))}

      {/* Side Charcoal-Steel Knee Walls, Safety-Gold Rails & Clerestory Glass */}
      {[-5.35, 5.35].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.42, 0]}>
            <boxGeometry args={[0.2, 0.84, 10.4]} />
            <meshStandardMaterial color="#1d2c3b" roughness={0.46} metalness={0.48} />
          </mesh>
          <mesh position={[0, 0.86, 0]}>
            <boxGeometry args={[0.28, 0.06, 10.4]} />
            <meshStandardMaterial color="#f5c444" roughness={0.36} metalness={0.38} />
          </mesh>
          <mesh position={[0, 2.55, 0]}>
            <boxGeometry args={[0.04, 3.45, 10.2]} />
            <meshPhysicalMaterial
              color="#bae6fd"
              transparent
              opacity={0.07}
              roughness={0.12}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}
      <HangarRibs />

      {/* Overhead Safety-Yellow Gantry Crane Bridge & Traversing Hoist Trolley */}
      <group position={[0, 4.18, 0]}>
        {[-0.75, -0.15].map((gz) => (
          <mesh key={gz} position={[0, 0, gz]}>
            <boxGeometry args={[10.8, 0.16, 0.12]} />
            <meshStandardMaterial color="#f5c444" roughness={0.38} metalness={0.42} />
          </mesh>
        ))}
        <group ref={trolleyRef} position={[0, -0.14, -0.45]}>
          <mesh>
            <boxGeometry args={[0.68, 0.18, 0.72]} />
            <meshStandardMaterial color="#1f2d3c" roughness={0.4} metalness={0.62} />
          </mesh>
          <mesh position={[0, -0.22, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.28, 8]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.22} />
          </mesh>
          <mesh position={[0, -0.38, 0]}>
            <torusGeometry args={[0.075, 0.02, 8, 18, Math.PI * 1.4]} />
            <meshStandardMaterial color="#e0bd65" metalness={0.86} roughness={0.2} />
          </mesh>
        </group>
      </group>

      {/* Rear Industrial-Atomic Bulkhead (z = -4.65) */}
      <mesh position={[0, 1.75, -4.65]}>
        <boxGeometry args={[11.6, 3.5, 0.22]} />
        <meshStandardMaterial map={plaster.map} roughness={0.76} color="#d9d4c7" />
      </mesh>
      <mesh position={[0, 0.475, -4.53]}>
        <boxGeometry args={[11.6, 0.95, 0.06]} />
        <meshStandardMaterial color="#1d2c3b" roughness={0.48} metalness={0.46} />
      </mesh>
      <mesh position={[0, 0.96, -4.51]}>
        <boxGeometry args={[11.6, 0.045, 0.08]} />
        <meshStandardMaterial color="#f5c444" roughness={0.36} metalness={0.38} />
      </mesh>
      <mesh position={[0, 3.52, -4.54]}>
        <boxGeometry args={[11.6, 0.14, 0.28]} />
        <meshStandardMaterial color="#f5c444" roughness={0.38} metalness={0.42} />
      </mesh>
      {[-4.95, -2.02, 2.02, 4.95].map((px) => (
        <mesh key={px} position={[px, 1.76, -4.48]}>
          <boxGeometry args={[0.24, 3.44, 0.16]} />
          <meshStandardMaterial color="#1f2d3c" roughness={0.44} metalness={0.54} />
        </mesh>
      ))}
      <mesh position={[0, 4.08, -4.62]}>
        <planeGeometry args={[11.4, 1.1]} />
        <meshPhysicalMaterial color="#fff3e2" transparent opacity={0.1} roughness={0.12} depthWrite={false} />
      </mesh>

      {/* Centered Recessed Cleanroom Molecular Lattice Bay (z ∈ [-4.52, -4.36]) */}
      <group position={[0, 1.66, -4.48]}>
        {/* Outer brushed-steel window frame */}
        <mesh position={[0, 0, -0.02]}>
          <boxGeometry args={[2.16, 1.98, 0.06]} />
          <meshStandardMaterial color="#1a2c3f" roughness={0.42} metalness={0.52} />
        </mesh>
        {/* Deep navy illuminated cleanroom backing */}
        <mesh position={[0, 0, 0.015]}>
          <planeGeometry args={[1.98, 1.8]} />
          <meshStandardMaterial color="#0b1d30" roughness={0.5} />
        </mesh>
        {/* Cleanroom cyan & gold trim border */}
        <mesh position={[0, 0.9, 0.04]}>
          <boxGeometry args={[2.04, 0.03, 0.04]} />
          <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.85} />
        </mesh>
        <mesh position={[0, -0.9, 0.04]}>
          <boxGeometry args={[2.04, 0.03, 0.04]} />
          <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.65} />
        </mesh>
        <MolecularLattice reducedMotion={reducedMotion} />
      </group>

      {/* Overhead Marquee Signage tuned cleanly below desktop & tablet top nav */}
      <BuildingSignage
        text="LANZAR LABS"
        accentColor="#f5c444"
        active
        position={[0, 2.96, -4.22]}
        width={2.55}
        height={0.46}
        showStanchions={false}
      />

      {/* Two Proud Bulkhead Exhibits (z = -4.32) */}
      <GalleryLightboxFrame
        imageUrl="/assets/textures/labs/labs-ai-automaton.webp"
        caption="DUAL-PERSONA AI AUTOMATON"
        width={1.26}
        height={1.26}
        position={[-3.38, 2.02, -4.32]}
        rotation={[0, 0, 0]}
        accentColor="#f5c444"
      />
      <group position={[3.38, 2.02, -4.32]}>
        <mesh>
          <boxGeometry args={[1.92, 1.12, 0.08]} />
          <meshStandardMaterial color="#1f2d3c" roughness={0.46} metalness={0.48} />
        </mesh>
        <mesh position={[0, 0, 0.015]}>
          <boxGeometry args={[1.82, 1.02, 0.068]} />
          <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.24} />
        </mesh>
        <mesh position={[0, 0, 0.052]}>
          <planeGeometry args={[1.76, 0.98]} />
          <meshBasicMaterial map={researchBoardTex} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.65, 0.1]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.018, 0.018, 0.85, 12]} />
          <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.22} />
        </mesh>
      </group>

      {/* 1. LANZAR AI Dual-Persona Workbench */}
      {(() => {
        const obj = getObj('labs-ai');
        if (!obj) return null;
        return (
          <InteractiveObject
            id={obj.id}
            position={obj.position}
            rotation={[0, 0.36, 0]}
            active={isActive(obj.id)}
            accentColor={obj.accentColor}
            reducedMotion={reducedMotion}
            onSelect={() => onSelectObject(obj.id)}
            onHover={(h) => onHoverObject(h ? obj.id : null)}
          >
            <mesh position={[0, 0.48, 0]}>
              <boxGeometry args={[1.64, 0.96, 0.56]} />
              <meshStandardMaterial map={walnut.map} roughnessMap={walnut.roughnessMap} roughness={0.54} />
            </mesh>
            <mesh position={[0, 0.98, 0]}>
              <boxGeometry args={[1.76, 0.08, 0.66]} />
              <meshStandardMaterial color="#f5efe2" roughness={0.36} />
            </mesh>
            <mesh position={[0, 0.98, 0.335]}>
              <boxGeometry args={[1.78, 0.024, 0.024]} />
              <meshStandardMaterial color="#f5c444" metalness={0.82} roughness={0.24} />
            </mesh>
            {/* Rear brass monitor struts (strictly behind display) */}
            {[-0.54, 0.54].map((sx) => (
              <mesh key={sx} position={[sx, 1.24, -0.22]}>
                <cylinderGeometry args={[0.026, 0.032, 0.48, 10]} />
                <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.24} />
              </mesh>
            ))}
            <mesh position={[0, 1.54, -0.06]} rotation={[-0.08, 0, 0]}>
              <boxGeometry args={[1.58, 0.94, 0.1]} />
              <meshStandardMaterial color="#102133" roughness={0.34} />
            </mesh>
            <mesh position={[0, 1.54, 0.0]} rotation={[-0.08, 0, 0]}>
              <planeGeometry args={[1.46, 0.84]} />
              <meshBasicMaterial map={textures.ai} toneMapped={false} />
            </mesh>
            {/* Twin glowing persona indicators (Penny coral-gold + Pete sky-blue) & rotary dials */}
            <mesh position={[-0.42, 1.045, 0.2]}>
              <sphereGeometry args={[0.045, 14, 14]} />
              <meshStandardMaterial color="#f46b45" emissive="#f46b45" emissiveIntensity={isActive(obj.id) ? 1.85 : 0.95} />
            </mesh>
            <mesh position={[-0.22, 1.045, 0.2]}>
              <sphereGeometry args={[0.045, 14, 14]} />
              <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={isActive(obj.id) ? 1.85 : 0.95} />
            </mesh>
            {[0.18, 0.36, 0.54].map((kx) => (
              <mesh key={kx} position={[kx, 1.04, 0.2]}>
                <cylinderGeometry args={[0.036, 0.042, 0.04, 14]} />
                <meshStandardMaterial color="#f5c444" metalness={0.78} roughness={0.26} />
              </mesh>
            ))}
          </InteractiveObject>
        );
      })()}

      {/* 2. ThermoPredict Cleanroom Research Bench (WPI Collaboration) */}
      {(() => {
        const obj = getObj('labs-thermopredict');
        if (!obj) return null;
        return (
          <InteractiveObject
            id={obj.id}
            position={obj.position}
            rotation={[0, 0, 0]}
            active={isActive(obj.id)}
            accentColor={obj.accentColor}
            reducedMotion={reducedMotion}
            onSelect={() => onSelectObject(obj.id)}
            onHover={(h) => onHoverObject(h ? obj.id : null)}
          >
            {/* White-enamel & brushed-steel cleanroom cabinet */}
            <mesh position={[0, 0.46, 0]}>
              <boxGeometry args={[1.88, 0.92, 0.62]} />
              <meshStandardMaterial color="#e8eaec" roughness={0.38} metalness={0.14} />
            </mesh>
            <mesh position={[0, 0.46, 0.315]}>
              <boxGeometry args={[1.64, 0.035, 0.02]} />
              <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={isActive(obj.id) ? 1.65 : 0.72} />
            </mesh>
            <mesh position={[0, 0.94, 0.02]}>
              <boxGeometry args={[2.0, 0.08, 0.72]} />
              <meshStandardMaterial color="#253647" roughness={0.38} metalness={0.44} />
            </mesh>
            {/* Low outer frosted-glass cleanroom side baffles (never block screen) */}
            {[-0.96, 0.96].map((bx) => (
              <mesh key={bx} position={[bx, 1.18, 0.04]}>
                <boxGeometry args={[0.03, 0.44, 0.56]} />
                <meshPhysicalMaterial color="#bae6fd" transparent opacity={0.28} roughness={0.18} depthWrite={false} />
              </mesh>
            ))}
            {/* Rear steel monitor struts (strictly behind display) */}
            {[-0.56, 0.56].map((sx) => (
              <mesh key={sx} position={[sx, 1.24, -0.22]}>
                <cylinderGeometry args={[0.026, 0.032, 0.52, 10]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.24} />
              </mesh>
            ))}
            <mesh position={[0, 1.54, -0.06]} rotation={[-0.08, 0, 0]}>
              <boxGeometry args={[1.62, 0.94, 0.1]} />
              <meshStandardMaterial color="#102133" roughness={0.34} />
            </mesh>
            <mesh position={[0, 1.54, 0.0]} rotation={[-0.08, 0, 0]}>
              <planeGeometry args={[1.5, 0.84]} />
              <meshBasicMaterial map={textures.thermo} toneMapped={false} />
            </mesh>
            {/* 3D Brass test-tube rack with 3 translucent cyan/amber/teal glass tubes */}
            <group position={[-0.58, 0.98, 0.2]}>
              <mesh position={[0, 0.015, 0]}>
                <boxGeometry args={[0.34, 0.03, 0.1]} />
                <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.24} />
              </mesh>
              <mesh position={[0, 0.12, 0]}>
                <boxGeometry args={[0.34, 0.02, 0.1]} />
                <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.24} />
              </mesh>
              {[-0.1, 0, 0.1].map((tx, i) => (
                <mesh key={tx} position={[tx, 0.11, 0]}>
                  <cylinderGeometry args={[0.024, 0.024, 0.19, 10]} />
                  <meshStandardMaterial
                    color={i === 0 ? '#38bdf8' : i === 1 ? '#f5c444' : '#14b8a6'}
                    emissive={i === 0 ? '#38bdf8' : i === 1 ? '#f5c444' : '#14b8a6'}
                    emissiveIntensity={0.45}
                    transparent
                    opacity={0.78}
                    roughness={0.14}
                  />
                </mesh>
              ))}
            </group>
            {/* Miniature conical Erlenmeyer flask */}
            <group position={[0.62, 0.98, 0.2]}>
              <mesh position={[0, 0.08, 0]}>
                <coneGeometry args={[0.075, 0.16, 16]} />
                <meshStandardMaterial color="#7dd3fc" transparent opacity={0.72} roughness={0.12} emissive="#38bdf8" emissiveIntensity={0.28} />
              </mesh>
              <mesh position={[0, 0.175, 0]}>
                <cylinderGeometry args={[0.025, 0.025, 0.07, 12]} />
                <meshStandardMaterial color="#e2e8f0" transparent opacity={0.72} roughness={0.14} />
              </mesh>
            </group>
          </InteractiveObject>
        );
      })()}

      {/* 3. Stir My Coffee™ Retro-Futuristic Espresso Prototype Kiosk */}
      {(() => {
        const obj = getObj('labs-stir-my-coffee');
        if (!obj) return null;
        return (
          <InteractiveObject
            id={obj.id}
            position={obj.position}
            rotation={[0, -0.42, 0]}
            active={isActive(obj.id)}
            accentColor={obj.accentColor}
            reducedMotion={reducedMotion}
            onSelect={() => onSelectObject(obj.id)}
            onHover={(h) => onHoverObject(h ? obj.id : null)}
          >
            {/* Atomic-coral & walnut espresso kiosk counter */}
            <mesh position={[0, 0.46, 0]}>
              <boxGeometry args={[1.6, 0.92, 0.58]} />
              <meshStandardMaterial color="#d45c3c" roughness={0.42} metalness={0.12} />
            </mesh>
            {[-0.68, 0.68].map((wx) => (
              <mesh key={wx} position={[wx, 0.46, 0.02]}>
                <boxGeometry args={[0.16, 0.9, 0.56]} />
                <meshStandardMaterial map={walnut.map} roughnessMap={walnut.roughnessMap} roughness={0.52} />
              </mesh>
            ))}
            <mesh position={[0, 0.94, 0.02]}>
              <boxGeometry args={[1.72, 0.08, 0.68]} />
              <meshStandardMaterial color="#f5efe2" roughness={0.32} />
            </mesh>
            <mesh position={[0, 0.94, 0.365]}>
              <boxGeometry args={[1.74, 0.024, 0.024]} />
              <meshStandardMaterial color="#e0bd65" metalness={0.84} roughness={0.22} />
            </mesh>
            {/* Rear brass monitor struts (strictly behind display) */}
            {[-0.5, 0.5].map((sx) => (
              <mesh key={sx} position={[sx, 1.2, -0.22]}>
                <cylinderGeometry args={[0.026, 0.032, 0.46, 10]} />
                <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.24} />
              </mesh>
            ))}
            <mesh position={[0, 1.48, -0.06]} rotation={[-0.08, 0, 0]}>
              <boxGeometry args={[1.5, 0.9, 0.1]} />
              <meshStandardMaterial color="#211815" />
            </mesh>
            <mesh position={[0, 1.48, 0.0]} rotation={[-0.08, 0, 0]}>
              <planeGeometry args={[1.38, 0.8]} />
              <meshBasicMaterial map={textures.coffee} toneMapped={false} />
            </mesh>
            {/* 1950s Chrome-and-coral lever espresso machine */}
            <group position={[-0.56, 0.98, 0.2]} scale={0.82}>
              <mesh position={[0, 0.13, 0]}>
                <boxGeometry args={[0.3, 0.26, 0.22]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.84} roughness={0.22} />
              </mesh>
              <mesh position={[0, 0.27, 0]}>
                <boxGeometry args={[0.28, 0.04, 0.2]} />
                <meshStandardMaterial color="#f46b45" roughness={0.34} />
              </mesh>
              {/* Brew lever */}
              <mesh position={[0, 0.16, 0.14]} rotation={[0.55, 0, 0]}>
                <cylinderGeometry args={[0.012, 0.012, 0.18, 8]} />
                <meshStandardMaterial color="#583724" roughness={0.5} />
              </mesh>
            </group>
            {/* Cream ceramic coffee cup on saucer */}
            <group position={[0.48, 0.98, 0.18]}>
              <mesh position={[0, 0.012, 0]}>
                <cylinderGeometry args={[0.09, 0.065, 0.024, 16]} />
                <meshStandardMaterial color="#f5efe2" roughness={0.3} />
              </mesh>
              <mesh position={[0, 0.062, 0]}>
                <cylinderGeometry args={[0.056, 0.044, 0.095, 16]} />
                <meshStandardMaterial color="#f5efe2" roughness={0.28} />
              </mesh>
              <mesh position={[0, 0.106, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.048, 16]} />
                <meshStandardMaterial color="#3c2214" roughness={0.4} />
              </mesh>
            </group>
          </InteractiveObject>
        );
      })()}

      {/* 4. Rusty's Stepped Steel, Cream & Safety-Gold Engineer Dais */}
      {(() => {
        const obj = getObj('rusty-podium');
        if (!obj) return null;
        return (
          <group position={obj.position}>
            <mesh position={[0, 0.055, 0]}>
              <cylinderGeometry args={[0.88, 0.95, 0.11, 36]} />
              <meshStandardMaterial color="#e8e2d4" roughness={0.42} metalness={0.12} />
            </mesh>
            <mesh position={[0, 0.112, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.88, 0.02, 10, 44]} />
              <meshStandardMaterial color="#f5c444" metalness={0.78} roughness={0.26} />
            </mesh>
            <mesh position={[0, 0.114, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.68, 0.014, 8, 36]} />
              <meshStandardMaterial color="#f5c444" emissive="#f5c444" emissiveIntensity={0.85} />
            </mesh>
            <CharacterAnchorSlot
              characterId="rusty"
              position={[0, 0.11, 0]}
              rotation={[0, 0.53, 0]}
              mode={isActive(obj.id) ? 'greet' : 'idle'}
              reducedMotion={reducedMotion}
              conceptReady={true}
              accentColor={obj.accentColor}
              onClick={() => onSelectObject(obj.id)}
              onHover={(h) => onHoverObject(h ? obj.id : null)}
            />
          </group>
        );
      })()}

      {/* 5. Charcoal-Steel & Safety-Gold Hangar Airlock Exit */}
      {(() => {
        const obj = getObj('labs-exit');
        if (!obj) return null;
        return (
          <InteractiveObject
            id={obj.id}
            position={obj.position}
            rotation={[0, -2.35, 0]}
            active={isActive(obj.id)}
            accentColor={obj.accentColor}
            reducedMotion={reducedMotion}
            onSelect={onExitInterior}
            onHover={(h) => onHoverObject(h ? obj.id : null)}
          >
            <mesh position={[0, 1.1, 0]}>
              <boxGeometry args={[1.48, 2.2, 0.24]} />
              <meshStandardMaterial color="#1f2d3c" roughness={0.42} metalness={0.5} />
            </mesh>
            <mesh position={[0, 1.1, 0.08]}>
              <boxGeometry args={[1.32, 2.04, 0.1]} />
              <meshStandardMaterial color="#f5c444" roughness={0.38} metalness={0.38} />
            </mesh>
            <mesh position={[0, 1.06, 0.145]}>
              <planeGeometry args={[1.08, 1.84]} />
              <meshStandardMaterial
                color="#fde68a"
                emissive="#f5c444"
                emissiveIntensity={isActive(obj.id) ? 1.5 : 0.65}
                roughness={0.24}
              />
            </mesh>
            <mesh position={[0.36, 1.02, 0.18]}>
              <cylinderGeometry args={[0.022, 0.022, 0.36, 10]} />
              <meshStandardMaterial color="#e0bd65" metalness={0.85} roughness={0.2} />
            </mesh>
            <BuildingSignage
              text="EXIT"
              accentColor="#f5c444"
              active={isActive(obj.id)}
              position={[0, 2.4, 0.12]}
              width={0.94}
              height={0.28}
              showStanchions={false}
            />
          </InteractiveObject>
        );
      })()}

      {/* World-Space Engineer Lounge & Planters (strictly clear of all 5 stations) */}
      <MidCenturyArmchair position={[3.35, 0, 0.55]} rotation={[0, -1.1, 0]} upholstery="#f46b45" />
      <MidCenturyCoffeeTable position={[2.45, 0, 1.05]} includeLamp />
      <AtomicBulletPlanter position={[4.25, 0, -0.45]} scale={0.92} />
      <AtomicBulletPlanter position={[-4.25, 0, 0.15]} scale={0.92} />

      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        minDistance={2.0}
        maxDistance={5.4}
        minPolarAngle={Math.PI * 0.16}
        maxPolarAngle={Math.PI * 0.52}
        onStart={() => tweenRef.current?.kill()}
      />
    </>
  );
}
