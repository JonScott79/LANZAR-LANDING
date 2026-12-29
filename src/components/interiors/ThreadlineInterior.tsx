/*
    ThreadlineInterior.tsx

    Phase 2E-4 bespoke 3D interior: Threadline Communications — Forensic Signal Center.
    Retires ReusableFacilityInterior for /threadline.

    Design Direction: 1955 air-traffic control tower & forensic signal intelligence deck
    reimagined for 2075, with warm amber-first lighting harmonizing Pete's aviator palette.

    Responsibilities

    - Render deep charcoal-indigo terrazzo Signal Deck with brass azimuth rings, outward-canted
      control-tower mullions, sweeping brass radar oculus, twilight monorail panorama,
      4 vintage reel-to-reel tape-drive cabinets, and rear parabolic radar dish relief
    - Mount two proud bulkhead exhibits: Signal Relay Network (GalleryLightboxFrame) and
      Forensic Chronological Timeline Ribbon plaque
    - Preserve all 5 interactive stations driven by src/config/buildings/threadline.ts
      (including the backlit .tl Forensic Evidence Lightbox Table with loupe & folders)
      and Pete's live Phase 2D Blender .glb character
    - Open on a wide architectural establishing shot before station zoom clicks
    - Dispose all generated CanvasTextures and loaded WebP textures cleanly on unmount
*/

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import gsap from 'gsap';
import * as THREE from 'three';
import { THREADLINE_BUILDING } from '../../config/buildings/threadline';
import { InteractiveObject } from './InteractiveObject';
import { BuildingSignage } from '../buildings/BuildingSignage';
import { CharacterAnchorSlot } from '../buildings/CharacterAnchorSlot';
import { preloadCharacter } from '../characters/LanzarCharacter';
import { createTerrazzoTextures, createWalnutTextures } from './shared/atomicMaterials';
import { GalleryLightboxFrame } from './shared/GalleryLightboxFrame';
import {
  AtomicBulletPlanter,
  MidCenturyArmchair,
  MidCenturyCoffeeTable
} from './shared/AtomicFurniture';

// =====================================
// Constants & Establishing Framing
// =====================================

const ESTABLISHING_CAM = new THREE.Vector3(0.35, 2.28, 5.25);
const ESTABLISHING_TARGET = new THREE.Vector3(0.0, 1.38, -1.25);

// =====================================
// Props
// =====================================

interface ThreadlineInteriorProps {
  activeObjectId: string | null;
  hoveredObjectId: string | null;
  reducedMotion: boolean;
  onSelectObject: (id: string) => void;
  onHoverObject: (id: string | null) => void;
  onExitInterior: () => void;
}

// =====================================
// Procedural Screen, Lightbox & Timeline Ribbon Textures
// =====================================

function createSignalScreenTexture(
  title: string,
  subtitle: string,
  lines: string[],
  accent: string
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 460;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#071324';
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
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

  ctx.fillStyle = '#0f2540';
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

function createTimelineRibbonTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 576;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#091526';
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.fillStyle = '#122842';
  ctx.fillRect(0, 0, c.width, 86);
  ctx.fillStyle = '#f5c444';
  ctx.fillRect(0, 82, c.width, 5);
  ctx.font = '700 30px "Share Tech Mono", monospace';
  ctx.fillStyle = '#fbf7ee';
  ctx.fillText('CHRONOLOGICAL TIMELINE RIBBON // v0.3.0', 38, 54);

  // Horizontal swimlanes for multi-channel normalization
  const lanes = [
    { name: 'SMS/MMS', color: '#38bdf8', pts: [180, 290, 420, 620, 790] },
    { name: 'WHATSAPP', color: '#14b8a6', pts: [220, 360, 510, 680, 850] },
    { name: 'SIGNAL', color: '#f5c444', pts: [260, 460, 560, 740] },
    { name: 'EMAIL / OCR', color: '#f46b45', pts: [200, 390, 595, 815] }
  ];

  // SELECT RANGE window highlight
  ctx.fillStyle = 'rgba(245, 196, 68, 0.14)';
  ctx.fillRect(340, 128, 320, 316);
  ctx.strokeStyle = '#f5c444';
  ctx.setLineDash([8, 6]);
  ctx.lineWidth = 3;
  ctx.strokeRect(340, 128, 320, 316);
  ctx.setLineDash([]);
  ctx.font = '700 18px "Share Tech Mono", monospace';
  ctx.fillStyle = '#f5c444';
  ctx.fillText('SELECT RANGE // TEMPORAL WINDOW', 354, 152);

  lanes.forEach((lane, i) => {
    const y = 200 + i * 64;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(165, y);
    ctx.lineTo(940, y);
    ctx.stroke();

    ctx.font = '700 18px "Share Tech Mono", monospace';
    ctx.fillStyle = lane.color;
    ctx.fillText(lane.name, 34, y + 6);

    lane.pts.forEach((px) => {
      ctx.fillStyle = lane.color;
      ctx.beginPath();
      ctx.arc(px, y, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fbf7ee';
      ctx.beginPath();
      ctx.arc(px, y, 4, 0, Math.PI * 2);
      ctx.fill();
    });
  });

  ctx.fillStyle = '#7dd3fc';
  ctx.font = '600 22px "Share Tech Mono", monospace';
  ctx.fillText('NORMALIZED SQLITE WAL + FTS5  →  SHA-256 .tl CASE PACKAGE', 38, 502);

  ctx.strokeStyle = '#e0bd65';
  ctx.lineWidth = 6;
  ctx.strokeRect(16, 16, c.width - 32, c.height - 32);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createLightboxTableTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 420;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#e8f4fa';
  ctx.fillRect(0, 0, c.width, c.height);

  // Subtle forensic grid lines
  ctx.strokeStyle = 'rgba(15, 37, 64, 0.14)';
  ctx.lineWidth = 1;
  for (let x = 0; x < c.width; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, c.height);
    ctx.stroke();
  }
  for (let y = 0; y < c.height; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(c.width, y);
    ctx.stroke();
  }

  ctx.fillStyle = '#0f2540';
  ctx.fillRect(24, 22, c.width - 48, 54);
  ctx.font = '700 24px "Share Tech Mono", monospace';
  ctx.fillStyle = '#fbf7ee';
  ctx.fillText('CASE FILE: .tl  //  SHA-256 MANIFEST VERIFIED', 42, 56);

  const entries = [
    '09:14:02  [SMS]       Incoming log normalized',
    '09:18:45  [WHATSAPP]  Counterparty matched',
    '09:22:11  [SIGNAL]    Timestamp UTC aligned',
    '09:27:30  [OCR-PDF]   Exhibit Bates #0042'
  ];
  ctx.font = '600 20px "Share Tech Mono", monospace';
  ctx.fillStyle = '#102542';
  entries.forEach((line, idx) => {
    const y = 128 + idx * 54;
    ctx.fillStyle = idx % 2 === 0 ? 'rgba(20, 184, 166, 0.14)' : 'rgba(56, 189, 248, 0.14)';
    ctx.fillRect(28, y - 26, c.width - 56, 40);
    ctx.fillStyle = '#0f2540';
    ctx.fillText(line, 44, y);
  });

  ctx.fillStyle = '#c95b3b';
  ctx.font = '700 20px "Share Tech Mono", monospace';
  ctx.fillText('EXPORT: BATES PDF • WATERMARK • JSON • CSV', 44, 372);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// =====================================
// Instanced Outward-Canted Tower Mullions (10)
// =====================================

function ControlTowerMullions() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const zStops = useMemo(() => [-3.8, -2.0, -0.2, 1.6, 3.4], []);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    let idx = 0;
    for (const z of zStops) {
      for (const side of [-1, 1]) {
        // Outward-canted 1955 air-traffic control-tower cab mullion
        dummy.position.set(side * 5.42, 2.45, z);
        dummy.rotation.set(0, 0, side * -0.14);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        mesh.setMatrixAt(idx++, dummy.matrix);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [zStops]);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, zStops.length * 2]}>
      <boxGeometry args={[0.15, 3.85, 0.18]} />
      <meshStandardMaterial color="#f2eadc" roughness={0.4} metalness={0.18} />
    </instancedMesh>
  );
}

// =====================================
// Vintage Mid-Century Reel-to-Reel Tape-Drive Cabinet
// =====================================

function TapeDriveCabinet({
  position,
  walnutMap,
  walnutRoughness,
  reducedMotion,
  phaseOffset = 0
}: {
  position: [number, number, number];
  walnutMap: THREE.CanvasTexture;
  walnutRoughness: THREE.CanvasTexture;
  reducedMotion: boolean;
  phaseOffset?: number;
}) {
  const reelL = useRef<THREE.Mesh>(null);
  const reelR = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    if (reelL.current) reelL.current.rotation.z -= dt * (0.65 + phaseOffset * 0.15);
    if (reelR.current) reelR.current.rotation.z -= dt * (0.55 + phaseOffset * 0.12);
  });

  return (
    <group position={position}>
      {/* Gunmetal mainframe body */}
      <mesh position={[0, 1.35, 0]}>
        <boxGeometry args={[0.88, 2.7, 0.42]} />
        <meshStandardMaterial color="#182738" roughness={0.42} metalness={0.44} />
      </mesh>
      {/* Oiled walnut side cheeks */}
      {[-0.46, 0.46].map((x) => (
        <mesh key={x} position={[x, 1.35, 0.02]}>
          <boxGeometry args={[0.06, 2.72, 0.46]} />
          <meshStandardMaterial map={walnutMap} roughnessMap={walnutRoughness} roughness={0.55} />
        </mesh>
      ))}
      {/* Brass top cap trim */}
      <mesh position={[0, 2.72, 0.02]}>
        <boxGeometry args={[0.98, 0.06, 0.48]} />
        <meshStandardMaterial color="#e0bd65" metalness={0.84} roughness={0.22} />
      </mesh>
      {/* Recessed glass reel bay */}
      <mesh position={[0, 1.98, 0.215]}>
        <planeGeometry args={[0.72, 0.78]} />
        <meshStandardMaterial color="#0b1829" roughness={0.25} metalness={0.25} />
      </mesh>
      {/* Twin rotating brass magnetic tape reels */}
      {[-0.18, 0.18].map((rx, i) => (
        <mesh
          key={rx}
          ref={i === 0 ? reelL : reelR}
          position={[rx, 2.02, 0.24]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[0.14, 0.14, 0.04, 18]} />
          <meshStandardMaterial color="#e0bd65" metalness={0.84} roughness={0.22} />
        </mesh>
      ))}
      {/* Glowing amber & teal status LED row */}
      {[-0.24, -0.08, 0.08, 0.24].map((lx, i) => (
        <mesh key={lx} position={[lx, 1.38, 0.22]}>
          <boxGeometry args={[0.075, 0.036, 0.02]} />
          <meshStandardMaterial
            color={i % 2 === 0 ? '#f5c444' : '#14b8a6'}
            emissive={i % 2 === 0 ? '#f5c444' : '#14b8a6'}
            emissiveIntensity={1.2}
          />
        </mesh>
      ))}
    </group>
  );
}

// =====================================
// Main Component
// =====================================

export default function ThreadlineInterior({
  activeObjectId,
  hoveredObjectId,
  reducedMotion,
  onSelectObject,
  onHoverObject,
  onExitInterior
}: ThreadlineInteriorProps) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const radarSweepRef = useRef<THREE.Group>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const isInitialMountRef = useRef(true);
  const [skyTex, setSkyTex] = useState<THREE.Texture | null>(null);

  const objects = THREADLINE_BUILDING.interior?.objects ?? [];

  const terrazzo = useMemo(() => createTerrazzoTextures(6, 6, '#0d1a2b'), []);
  const walnut = useMemo(() => createWalnutTextures(3, 2), []);
  const timelineRibbonTex = useMemo(() => createTimelineRibbonTexture(), []);
  const lightboxTableTex = useMemo(() => createLightboxTableTexture(), []);

  // Load twilight monorail radar cyclorama WebP non-blockingly
  useEffect(() => {
    let active = true;
    let loaded: THREE.Texture | null = null;
    const loader = new THREE.TextureLoader();

    loader.load('/assets/textures/threadline/threadline-radar-sky.webp', (tex) => {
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
      engine: createSignalScreenTexture(
        'TIMELINE ENGINE',
        'SQLITE WAL + FTS5 // v0.3.0',
        [
          'SMS/MMS • WhatsApp • Signal • Email',
          'Messenger • HTML • PDF • OCR Images',
          'Logs, Direct Paste & Zip-Slip Safe ZIP',
          'SQLite WAL + FTS5 Continuity'
        ],
        '#38bdf8'
      ),
      cases: createSignalScreenTexture(
        'PORTABLE .TL CASES',
        'SHA-256 TAMPER VERIFICATION',
        [
          'Self-Contained .tl SQLite Packages',
          'SHA-256 Manifest Verification',
          'SELECT RANGE + Temporal Window',
          'Bates PDF • Watermark • JSON • CSV'
        ],
        '#14b8a6'
      ),
      launch: createSignalScreenTexture(
        'LAUNCH THREADLINE',
        'LOCAL-FIRST BETA WORKSPACE',
        [
          'Investigators • Attorneys • Press',
          'Local-First SQLite Workspace',
          'Portable .tl Files • No Lock-In',
          'https://threadline.lanzar.me'
        ],
        '#f5c444'
      )
    };
  }, []);

  useEffect(() => {
    preloadCharacter('pete', 'hero');
  }, []);

  useEffect(() => {
    return () => {
      terrazzo.dispose();
      walnut.dispose();
      timelineRibbonTex.dispose();
      lightboxTableTex.dispose();
      Object.values(textures).forEach((tex) => tex.dispose());
    };
  }, [terrazzo, walnut, timelineRibbonTex, lightboxTableTex, textures]);

  // Wide establishing arrival shot on /threadline/; smooth glide on subsequent clicks or deep links
  useEffect(() => {
    let rafId = 0;

    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      if (!activeObjectId || activeObjectId === 'threadline-engine') {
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
        obj.id === 'pete-podium' ? 0.94 : 1.0,
        obj.position[2]
      );
      const endPos = new THREE.Vector3(
        THREE.MathUtils.clamp(obj.position[0] + obj.cameraOffset[0], -4.6, 4.6),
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
    const dt = Math.min(delta, 0.05);
    if (radarSweepRef.current) {
      radarSweepRef.current.rotation.y += dt * 0.6;
    }
  });

  const isActive = (id: string) => activeObjectId === id || hoveredObjectId === id;
  const getObj = (id: string) => objects.find((o) => o.id === id);

  return (
    <>
      <color attach="background" args={['#091423']} />
      <fog attach="fog" args={['#0b1829', 15, 34]} />

      {/* Warm amber-first PMREM reflections (eliminates cool cyan sheen on Pete!) */}
      <Environment resolution={64}>
        <Lightformer form="rect" intensity={1.25} position={[-5, 6, 4]} rotation={[Math.PI / 4, 0, 0]} scale={[10, 4, 1]} color="#ffeed6" />
        <Lightformer form="ring" intensity={1.05} position={[0, 7, 0]} rotation={[Math.PI / 2, 0, 0]} scale={10} color="#fde7c8" />
        <Lightformer form="rect" intensity={0.85} position={[6, 3, -3]} rotation={[0, -Math.PI / 2, 0]} scale={[10, 4, 1]} color="#f5c444" />
        <Lightformer form="rect" intensity={0.5} position={[0, 3, -7]} scale={[12, 3, 1]} color="#9bd3ee" />
      </Environment>

      {/* Balanced warm-first Signal Deck lighting rig */}
      <ambientLight intensity={0.48} color="#fff1dc" />
      <hemisphereLight args={['#fde7c8', '#162436', 0.65]} />
      <directionalLight position={[-4.0, 7.2, 5.4]} intensity={1.32} color="#fff2dc" />
      <directionalLight position={[4.5, 3.8, -3.5]} intensity={0.68} color="#f5c444" />
      <pointLight position={[0, 3.8, -0.3]} intensity={1.55} distance={16} decay={1.6} color="#ffefd4" />

      {/* Twilight Monorail Radar Cyclorama */}
      <mesh position={[0, 3.1, 0]}>
        <cylinderGeometry args={[16.5, 16.5, 11.5, 48, 1, true]} />
        {skyTex ? (
          <meshBasicMaterial key="tl-sky-loaded" map={skyTex} side={THREE.BackSide} toneMapped={false} />
        ) : (
          <meshBasicMaterial key="tl-sky-loading" color="#0c1d33" side={THREE.BackSide} />
        )}
      </mesh>

      {/* Signal Deck Terrazzo Floor (11.4 × 10.2u) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[11.4, 10.2]} />
        <meshStandardMaterial
          map={terrazzo.map}
          bumpMap={terrazzo.bumpMap}
          bumpScale={0.012}
          roughness={0.44}
          metalness={0.14}
        />
      </mesh>
      {/* Inlaid brushed-brass radar azimuth rings */}
      {[1.8, 3.1, 4.35].map((r) => (
        <mesh key={r} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, -0.35]}>
          <ringGeometry args={[r - 0.024, r + 0.024, 64]} />
          <meshStandardMaterial color="#e0bd65" metalness={0.84} roughness={0.22} />
        </mesh>
      ))}
      {/* Glowing sky-blue & amber floor signal conduits */}
      <mesh position={[0, 0.013, -0.35]}>
        <boxGeometry args={[0.04, 0.012, 8.2]} />
        <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.85} />
      </mesh>
      <mesh position={[0, 0.013, -1.95]}>
        <boxGeometry args={[5.4, 0.012, 0.04]} />
        <meshStandardMaterial color="#f5c444" emissive="#f5c444" emissiveIntensity={0.7} />
      </mesh>

      {/* Side Oiled-Walnut Knee Walls & Panoramic Control-Tower Glass */}
      {[-5.25, 5.25].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.39, 0]}>
            <boxGeometry args={[0.18, 0.78, 10.2]} />
            <meshStandardMaterial map={walnut.map} roughnessMap={walnut.roughnessMap} roughness={0.56} />
          </mesh>
          <mesh position={[0, 0.8, 0]}>
            <boxGeometry args={[0.26, 0.06, 10.2]} />
            <meshStandardMaterial color="#f2eadc" roughness={0.38} />
          </mesh>
          <mesh position={[0, 2.55, 0]}>
            <boxGeometry args={[0.04, 3.45, 10.0]} />
            <meshPhysicalMaterial
              color="#93d5ff"
              transparent
              opacity={0.07}
              roughness={0.12}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}
      <ControlTowerMullions />

      {/* Overhead Brushed-Brass Circular Radar Oculus & Slow-Sweeping Radar Bar */}
      <mesh position={[0, 4.35, -0.55]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.15, 0.11, 12, 56]} />
        <meshStandardMaterial color="#e0bd65" metalness={0.84} roughness={0.22} />
      </mesh>
      <group ref={radarSweepRef} position={[0, 3.82, -0.55]}>
        <mesh position={[0.78, 0, 0]}>
          <boxGeometry args={[1.56, 0.04, 0.06]} />
          <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.25} />
        </mesh>
        <mesh>
          <cylinderGeometry args={[0.12, 0.14, 0.12, 18]} />
          <meshStandardMaterial color="#e0bd65" metalness={0.86} roughness={0.2} />
        </mesh>
      </group>

      {/* Rear Signal Intelligence Bulkhead (z = -4.65) */}
      <mesh position={[0, 1.75, -4.65]}>
        <boxGeometry args={[11.4, 3.5, 0.22]} />
        <meshStandardMaterial map={walnut.map} roughnessMap={walnut.roughnessMap} roughness={0.62} color="#8c6d52" />
      </mesh>
      <mesh position={[0, 3.52, -4.54]}>
        <boxGeometry args={[11.4, 0.09, 0.28]} />
        <meshStandardMaterial color="#e0bd65" metalness={0.84} roughness={0.22} />
      </mesh>
      <mesh position={[0, 4.08, -4.62]}>
        <planeGeometry args={[11.2, 1.1]} />
        <meshPhysicalMaterial color="#fde7c8" transparent opacity={0.1} roughness={0.12} depthWrite={false} />
      </mesh>

      {/* 4 Vintage Mid-Century Reel-to-Reel Tape-Drive Mainframe Cabinets */}
      {[-4.65, -2.05, 2.05, 4.65].map((x, idx) => (
        <TapeDriveCabinet
          key={x}
          position={[x, 0, -4.35]}
          walnutMap={walnut.map}
          walnutRoughness={walnut.roughnessMap}
          reducedMotion={reducedMotion}
          phaseOffset={idx}
        />
      ))}

      {/* Centered 3D Sculpted Concave Parabolic Radar Signal Dish Relief */}
      <group position={[0, 1.66, -4.5]}>
        <mesh position={[0, 0, 0.175]}>
          <torusGeometry args={[0.97, 0.048, 12, 48]} />
          <meshStandardMaterial color="#e0bd65" metalness={0.84} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0, 0.24]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.26, 1]}>
          <sphereGeometry args={[1.0, 36, 16, 0, Math.PI * 2, 0, Math.PI * 0.42]} />
          <meshStandardMaterial color="#1b2f45" roughness={0.38} metalness={0.42} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0, 0.09]}>
          <torusGeometry args={[0.64, 0.022, 10, 40]} />
          <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.15} />
        </mesh>
        {/* Crosshair brass feed struts */}
        <mesh position={[0, 0, 0.14]}>
          <boxGeometry args={[1.88, 0.018, 0.018]} />
          <meshStandardMaterial color="#e0bd65" metalness={0.84} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0, 0.14]}>
          <boxGeometry args={[0.018, 1.88, 0.018]} />
          <meshStandardMaterial color="#e0bd65" metalness={0.84} roughness={0.22} />
        </mesh>
        {/* Central brass feed horn & glowing cyan tip */}
        <mesh position={[0, 0, 0.11]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.032, 0.07, 0.22, 14]} />
          <meshStandardMaterial color="#e0bd65" metalness={0.86} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0, 0.23]}>
          <sphereGeometry args={[0.045, 14, 14]} />
          <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.35} />
        </mesh>
      </group>

      {/* Overhead Marquee Signage tuned cleanly below desktop & tablet top nav */}
      <BuildingSignage
        text="THREADLINE SIGNAL DECK"
        accentColor="#38bdf8"
        active
        position={[0, 2.96, -4.22]}
        width={2.65}
        height={0.46}
        showStanchions={false}
      />

      {/* Two Proud Backlit Museum Bulkhead Exhibits (z = -4.32) */}
      <GalleryLightboxFrame
        imageUrl="/assets/textures/threadline/threadline-relay-network.webp"
        caption="SIGNAL RELAY NETWORK"
        width={1.24}
        height={1.24}
        position={[-3.38, 2.02, -4.32]}
        rotation={[0, 0, 0]}
        accentColor="#f5c444"
      />
      <group position={[3.38, 2.02, -4.32]}>
        <mesh>
          <boxGeometry args={[1.92, 1.12, 0.08]} />
          <meshStandardMaterial color="#4e3222" roughness={0.54} />
        </mesh>
        <mesh position={[0, 0, 0.015]}>
          <boxGeometry args={[1.82, 1.02, 0.068]} />
          <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.24} />
        </mesh>
        <mesh position={[0, 0, 0.052]}>
          <planeGeometry args={[1.76, 0.98]} />
          <meshBasicMaterial map={timelineRibbonTex} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.65, 0.1]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.018, 0.018, 0.85, 12]} />
          <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.22} />
        </mesh>
      </group>

      {/* 1. Timeline Engine & Parsers Console */}
      {(() => {
        const obj = getObj('threadline-engine');
        if (!obj) return null;
        return (
          <InteractiveObject
            id={obj.id}
            position={obj.position}
            rotation={[0, 0.42, 0]}
            active={isActive(obj.id)}
            accentColor={obj.accentColor}
            reducedMotion={reducedMotion}
            onSelect={() => onSelectObject(obj.id)}
            onHover={(h) => onHoverObject(h ? obj.id : null)}
          >
            <mesh position={[0, 0.5, 0]}>
              <boxGeometry args={[1.64, 1.0, 0.5]} />
              <meshStandardMaterial map={walnut.map} roughnessMap={walnut.roughnessMap} roughness={0.54} />
            </mesh>
            <mesh position={[0, 1.02, 0]}>
              <boxGeometry args={[1.74, 0.08, 0.58]} />
              <meshStandardMaterial color="#f2eadc" roughness={0.38} />
            </mesh>
            <mesh position={[0, 1.02, 0.295]}>
              <boxGeometry args={[1.76, 0.024, 0.024]} />
              <meshStandardMaterial color="#e0bd65" metalness={0.84} roughness={0.22} />
            </mesh>
            {/* Rear brass monitor struts (strictly behind display) */}
            {[-0.54, 0.54].map((sx) => (
              <mesh key={sx} position={[sx, 1.24, -0.22]}>
                <cylinderGeometry args={[0.026, 0.032, 0.46, 10]} />
                <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.24} />
              </mesh>
            ))}
            <mesh position={[0, 1.54, -0.06]} rotation={[-0.08, 0, 0]}>
              <boxGeometry args={[1.62, 0.94, 0.1]} />
              <meshStandardMaterial color="#102133" roughness={0.34} />
            </mesh>
            <mesh position={[0, 1.54, 0.0]} rotation={[-0.08, 0, 0]}>
              <planeGeometry args={[1.48, 0.84]} />
              <meshBasicMaterial map={textures.engine} toneMapped={false} />
            </mesh>
            {/* Glowing telemetry VU bar + patchbay knobs */}
            <mesh position={[0, 0.62, 0.26]}>
              <boxGeometry args={[0.92, 0.06, 0.03]} />
              <meshStandardMaterial color="#14b8a6" emissive="#14b8a6" emissiveIntensity={isActive(obj.id) ? 1.8 : 0.9} />
            </mesh>
            {[-0.52, -0.26, 0.26, 0.52].map((kx) => (
              <mesh key={kx} position={[kx, 1.07, 0.18]}>
                <cylinderGeometry args={[0.038, 0.044, 0.04, 14]} />
                <meshStandardMaterial color="#38bdf8" metalness={0.5} roughness={0.28} />
              </mesh>
            ))}
          </InteractiveObject>
        );
      })()}

      {/* 2. Forensic Evidence Lightbox Table (.tl Case Files & SHA-256 Manifest) */}
      {(() => {
        const obj = getObj('threadline-cases');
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
            {/* Tapered walnut-and-brass drafting table legs */}
            {[
              [-0.92, -0.4],
              [0.92, -0.4],
              [-0.92, 0.4],
              [0.92, 0.4]
            ].map(([x, z], i) => (
              <mesh key={i} position={[x, 0.42, z]}>
                <cylinderGeometry args={[0.036, 0.024, 0.84, 10]} />
                <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.24} />
              </mesh>
            ))}
            {/* Tilted illuminated glass drafting surface */}
            <group position={[0, 0.88, 0.08]} rotation={[0.18, 0, 0]}>
              <mesh>
                <boxGeometry args={[2.24, 0.09, 1.14]} />
                <meshStandardMaterial map={walnut.map} roughness={0.5} />
              </mesh>
              <mesh position={[0, 0.048, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[2.04, 0.98]} />
                <meshBasicMaterial map={lightboxTableTex} toneMapped={false} />
              </mesh>
              {/* Brass-rimmed forensic magnifying loupe */}
              <group position={[0.62, 0.075, 0.22]}>
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.13, 0.018, 10, 28]} />
                  <meshStandardMaterial color="#e0bd65" metalness={0.86} roughness={0.2} />
                </mesh>
                <mesh rotation={[-Math.PI / 2, 0, 0]}>
                  <circleGeometry args={[0.12, 24]} />
                  <meshPhysicalMaterial color="#d4f3ff" transparent opacity={0.42} roughness={0.08} />
                </mesh>
                {/* Brass ferrule + diagonal walnut handle */}
                <mesh position={[0.128, 0, 0.096]} rotation={[0, -0.6435, -Math.PI / 2]}>
                  <cylinderGeometry args={[0.018, 0.022, 0.05, 10]} />
                  <meshStandardMaterial color="#e0bd65" metalness={0.86} roughness={0.2} />
                </mesh>
                <mesh position={[0.2, 0, 0.15]} rotation={[0, -0.6435, -Math.PI / 2]}>
                  <cylinderGeometry args={[0.02, 0.026, 0.18, 10]} />
                  <meshStandardMaterial map={walnut.map} roughnessMap={walnut.roughnessMap} roughness={0.5} />
                </mesh>
              </group>
              {/* Stacked stamped case folders */}
              <mesh position={[-0.74, 0.068, 0.28]} rotation={[0, 0.14, 0]}>
                <boxGeometry args={[0.38, 0.035, 0.26]} />
                <meshStandardMaterial color="#d4b37e" roughness={0.75} />
              </mesh>
              <mesh position={[-0.7, 0.095, 0.25]} rotation={[0, -0.08, 0]}>
                <boxGeometry args={[0.34, 0.03, 0.24]} />
                <meshStandardMaterial color="#183252" roughness={0.68} />
              </mesh>
            </group>
            {/* Sleek low rear telemetry display */}
            <mesh position={[0, 1.56, -0.46]}>
              <boxGeometry args={[1.56, 0.88, 0.09]} />
              <meshStandardMaterial color="#102133" roughness={0.34} />
            </mesh>
            <mesh position={[0, 1.56, -0.412]}>
              <planeGeometry args={[1.44, 0.78]} />
              <meshBasicMaterial map={textures.cases} toneMapped={false} />
            </mesh>
          </InteractiveObject>
        );
      })()}

      {/* 3. Threadline Launch Briefing Console */}
      {(() => {
        const obj = getObj('threadline-launch');
        if (!obj) return null;
        return (
          <InteractiveObject
            id={obj.id}
            position={obj.position}
            rotation={[0, -0.44, 0]}
            active={isActive(obj.id)}
            accentColor={obj.accentColor}
            reducedMotion={reducedMotion}
            onSelect={() => onSelectObject(obj.id)}
            onHover={(h) => onHoverObject(h ? obj.id : null)}
          >
            <mesh position={[0, 0.44, 0]}>
              <boxGeometry args={[1.58, 0.88, 0.62]} />
              <meshStandardMaterial map={walnut.map} roughnessMap={walnut.roughnessMap} roughness={0.54} />
            </mesh>
            <mesh position={[0, 0.9, 0.04]} rotation={[0.08, 0, 0]}>
              <boxGeometry args={[1.68, 0.08, 0.72]} />
              <meshStandardMaterial color="#f2eadc" roughness={0.38} />
            </mesh>
            <mesh position={[0, 0.9, 0.405]}>
              <boxGeometry args={[1.7, 0.025, 0.025]} />
              <meshStandardMaterial color="#e0bd65" metalness={0.84} roughness={0.22} />
            </mesh>
            <mesh position={[0, 1.42, -0.08]} rotation={[-0.1, 0, 0]}>
              <boxGeometry args={[1.48, 0.88, 0.1]} />
              <meshStandardMaterial color="#102133" />
            </mesh>
            <mesh position={[0, 1.42, -0.022]} rotation={[-0.1, 0, 0]}>
              <planeGeometry args={[1.36, 0.78]} />
              <meshBasicMaterial map={textures.launch} toneMapped={false} />
            </mesh>
            {/* Glowing amber launch button */}
            <mesh position={[-0.36, 0.97, 0.22]}>
              <cylinderGeometry args={[0.082, 0.09, 0.06, 18]} />
              <meshStandardMaterial color="#f5c444" emissive="#f5c444" emissiveIntensity={isActive(obj.id) ? 2.0 : 1.0} />
            </mesh>
            {/* Brass desk lamp */}
            <mesh position={[0.56, 1.08, 0.18]}>
              <cylinderGeometry args={[0.015, 0.022, 0.34, 8]} />
              <meshStandardMaterial color="#e0bd65" metalness={0.84} roughness={0.22} />
            </mesh>
            <mesh position={[0.5, 1.24, 0.18]} rotation={[0.3, 0, 0.4]}>
              <coneGeometry args={[0.12, 0.14, 14]} />
              <meshStandardMaterial color="#f46b45" roughness={0.34} />
            </mesh>
          </InteractiveObject>
        );
      })()}

      {/* 4. Pete's Stepped Cream-Stone & Brass Analyst Dais (Warm Natural Key Light!) */}
      {(() => {
        const obj = getObj('pete-podium');
        if (!obj) return null;
        return (
          <group position={obj.position}>
            <mesh position={[0, 0.055, 0]}>
              <cylinderGeometry args={[0.88, 0.95, 0.11, 36]} />
              <meshStandardMaterial color="#f2eadc" roughness={0.38} metalness={0.08} />
            </mesh>
            <mesh position={[0, 0.112, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.88, 0.02, 10, 44]} />
              <meshStandardMaterial color="#e0bd65" metalness={0.84} roughness={0.22} />
            </mesh>
            <mesh position={[0, 0.114, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.68, 0.014, 8, 36]} />
              <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.0} />
            </mesh>
            <CharacterAnchorSlot
              characterId="pete"
              position={[0, 0.11, 0]}
              rotation={[0, 0.52, 0]}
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

      {/* 5. Sculpted Gunmetal & Cream Signal Airlock Exit */}
      {(() => {
        const obj = getObj('threadline-exit');
        if (!obj) return null;
        return (
          <InteractiveObject
            id={obj.id}
            position={obj.position}
            rotation={[0, 2.35, 0]}
            active={isActive(obj.id)}
            accentColor={obj.accentColor}
            reducedMotion={reducedMotion}
            onSelect={onExitInterior}
            onHover={(h) => onHoverObject(h ? obj.id : null)}
          >
            <mesh position={[0, 1.1, 0]}>
              <boxGeometry args={[1.48, 2.2, 0.24]} />
              <meshStandardMaterial color="#182738" roughness={0.4} metalness={0.42} />
            </mesh>
            <mesh position={[0, 1.1, 0.08]}>
              <boxGeometry args={[1.32, 2.04, 0.1]} />
              <meshStandardMaterial color="#f2eadc" roughness={0.4} />
            </mesh>
            <mesh position={[0, 1.06, 0.145]}>
              <planeGeometry args={[1.08, 1.84]} />
              <meshStandardMaterial
                color="#7dd3fc"
                emissive="#38bdf8"
                emissiveIntensity={isActive(obj.id) ? 1.65 : 0.72}
                roughness={0.22}
              />
            </mesh>
            <mesh position={[0.36, 1.02, 0.18]}>
              <cylinderGeometry args={[0.022, 0.022, 0.36, 10]} />
              <meshStandardMaterial color="#e0bd65" metalness={0.85} roughness={0.2} />
            </mesh>
            <BuildingSignage
              text="EXIT"
              accentColor="#38bdf8"
              active={isActive(obj.id)}
              position={[0, 2.4, 0.12]}
              width={0.94}
              height={0.28}
              showStanchions={false}
            />
          </InteractiveObject>
        );
      })()}

      {/* World-Space Analyst Briefing Corner (cleanly separated from all stations) */}
      <MidCenturyArmchair position={[3.65, 0, 1.35]} rotation={[0, -1.05, 0]} upholstery="#1d5f7a" />
      <MidCenturyCoffeeTable position={[2.85, 0, 0.75]} includeLamp />
      <AtomicBulletPlanter position={[4.35, 0, -1.35]} scale={0.92} />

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
