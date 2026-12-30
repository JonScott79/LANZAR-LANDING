/*
    OperationsCenterInterior.tsx

    Phase 2E-5 bespoke 3D interior: Operations Center — Hospitality Concierge Hall.
    Retires ReusableFacilityInterior for /clients (leaving only /labs for Phase 2E-6).

    Design Direction: Sunlit 1955 mid-century hospitality concierge hall & mission desk
    echoing the exterior parabolic gateway — warm terrazzo, oiled walnut, cream plaster,
    and brushed brass, with a clearly divided HomeNet Hudson local IT alcove.

    Responsibilities

    - Render warm slate-blue terrazzo floor with inlaid brass runner & compass ring,
      instanced parabolic-cant atrium columns, sunlit Googie cyclorama, oval brass
      canopy ring with milk-glass globe pendants, and recessed parabolic wall relief
    - Mount two proud bulkhead exhibits: Customer Portal Gateway (GalleryLightboxFrame)
      and backlit 5-Stage Intake & Operations Directory Board
    - Architecturally separate HomeNet Hudson (it.lanzar.me) via a mid-century walnut
      and brass slat divider screen
    - Preserve all 5 interactive stations driven by src/config/buildings/clients.ts,
      including Stella's warm-marble & brass primary ambassador concierge dais
    - Open on a wide architectural establishing shot before station zoom clicks
    - Dispose all generated CanvasTextures and loaded WebP textures cleanly on unmount
*/

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import gsap from 'gsap';
import * as THREE from 'three';
import { CLIENTS_BUILDING } from '../../config/buildings/clients';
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

interface OperationsCenterInteriorProps {
  activeObjectId: string | null;
  hoveredObjectId: string | null;
  reducedMotion: boolean;
  onSelectObject: (id: string) => void;
  onHoverObject: (id: string | null) => void;
  onExitInterior: () => void;
}

// =====================================
// Procedural Screen, Directory & Alcove Header Textures
// =====================================

function createOpsScreenTexture(
  title: string,
  subtitle: string,
  lines: string[],
  accent: string
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 460;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#0c1c30';
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.strokeStyle = 'rgba(186, 230, 253, 0.14)';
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

  ctx.fillStyle = '#142d4c';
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
  ctx.fillStyle = '#f1f5f9';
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

function createIntakeDirectoryTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 576;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#0e1f33';
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.fillStyle = '#16314f';
  ctx.fillRect(0, 0, c.width, 88);
  ctx.fillStyle = '#14b8a6';
  ctx.fillRect(0, 84, c.width, 5);
  ctx.font = '700 30px "Share Tech Mono", monospace';
  ctx.fillStyle = '#fbf7ee';
  ctx.fillText('5-STAGE INTAKE & OPERATIONS DIRECTORY', 38, 55);

  // Five verified diagnostic intake steps
  const stages = [
    { num: '1', label: 'SCOPE', color: '#38bdf8' },
    { num: '2', label: 'LOCATION', color: '#22d3ee' },
    { num: '3', label: 'ASSET', color: '#14b8a6' },
    { num: '4', label: 'DIAGNOSTICS', color: '#f5c444' },
    { num: '5', label: 'DISPATCH', color: '#f46b45' }
  ];

  // Connecting brass flow line
  ctx.strokeStyle = 'rgba(224, 189, 101, 0.72)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(118, 224);
  ctx.lineTo(906, 224);
  ctx.stroke();

  stages.forEach((stage, i) => {
    const cx = 118 + i * 197;
    ctx.fillStyle = '#10243b';
    ctx.beginPath();
    ctx.arc(cx, 224, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = stage.color;
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.font = '700 34px "Share Tech Mono", monospace';
    ctx.fillStyle = '#fbf7ee';
    ctx.textAlign = 'center';
    ctx.fillText(stage.num, cx, 236);

    ctx.font = '700 20px "Share Tech Mono", monospace';
    ctx.fillStyle = stage.color;
    ctx.fillText(stage.label, cx, 298);
  });

  // Verified operational destinations row
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255, 247, 230, 0.08)';
  ctx.fillRect(38, 356, c.width - 76, 162);
  ctx.strokeStyle = 'rgba(224, 189, 101, 0.5)';
  ctx.lineWidth = 2;
  ctx.strokeRect(38, 356, c.width - 76, 162);

  const dests = [
    { host: 'portal.lanzar.me', desc: 'Organization, locations, assets & billing', color: '#38bdf8' },
    { host: 'tickets.lanzar.me', desc: 'Guided IT, Web & Threadline intake', color: '#14b8a6' },
    { host: 'it.lanzar.me', desc: 'HomeNet Hudson — standalone local IT', color: '#f5c444' }
  ];
  dests.forEach((d, idx) => {
    const y = 404 + idx * 44;
    ctx.fillStyle = d.color;
    ctx.beginPath();
    ctx.arc(72, y - 7, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '700 22px "Share Tech Mono", monospace';
    ctx.fillStyle = d.color;
    ctx.fillText(d.host, 96, y);

    ctx.font = '500 21px "Space Grotesk", sans-serif';
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText(d.desc, 412, y);
  });

  ctx.strokeStyle = '#e0bd65';
  ctx.lineWidth = 6;
  ctx.strokeRect(16, 16, c.width - 32, c.height - 32);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createAlcoveHeaderTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 96;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#2d2015';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = '#f5c444';
  ctx.lineWidth = 5;
  ctx.strokeRect(5, 5, c.width - 10, c.height - 10);
  ctx.font = '700 30px "Share Tech Mono", monospace';
  ctx.fillStyle = '#fde68a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('HOMENET HUDSON  •  IT.LANZAR.ME', c.width / 2, c.height / 2 + 1);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// =====================================
// Instanced Parabolic-Cant Atrium Columns (10)
// =====================================

function AtriumColumns() {
  const creamRef = useRef<THREE.InstancedMesh>(null);
  const brassRef = useRef<THREE.InstancedMesh>(null);
  const zStops = useMemo(() => [-3.8, -2.0, -0.2, 1.6, 3.4], []);

  useEffect(() => {
    const cream = creamRef.current;
    const brass = brassRef.current;
    if (!cream || !brass) return;
    const dummy = new THREE.Object3D();
    let idx = 0;
    for (const z of zStops) {
      for (const side of [-1, 1]) {
        dummy.position.set(side * 5.45, 2.42, z);
        dummy.rotation.set(0, 0, side * -0.11);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        cream.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(side * 5.34, 2.42, z);
        dummy.rotation.set(0, 0, side * -0.11);
        dummy.updateMatrix();
        brass.setMatrixAt(idx, dummy.matrix);
        idx++;
      }
    }
    cream.instanceMatrix.needsUpdate = true;
    brass.instanceMatrix.needsUpdate = true;
  }, [zStops]);

  return (
    <>
      <instancedMesh ref={creamRef} args={[undefined, undefined, zStops.length * 2]}>
        <boxGeometry args={[0.16, 3.85, 0.2]} />
        <meshStandardMaterial color="#f5efe2" roughness={0.38} metalness={0.14} />
      </instancedMesh>
      <instancedMesh ref={brassRef} args={[undefined, undefined, zStops.length * 2]}>
        <boxGeometry args={[0.045, 3.7, 0.06]} />
        <meshStandardMaterial color="#e0bd65" metalness={0.84} roughness={0.22} />
      </instancedMesh>
    </>
  );
}

// =====================================
// Main Component
// =====================================

export default function OperationsCenterInterior({
  activeObjectId,
  hoveredObjectId,
  reducedMotion,
  onSelectObject,
  onHoverObject,
  onExitInterior
}: OperationsCenterInteriorProps) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const canopyRingRef = useRef<THREE.Group>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const isInitialMountRef = useRef(true);
  const [skyTex, setSkyTex] = useState<THREE.Texture | null>(null);

  const objects = CLIENTS_BUILDING.interior?.objects ?? [];

  const terrazzo = useMemo(() => createTerrazzoTextures(6, 6, '#223447'), []);
  const walnut = useMemo(() => createWalnutTextures(3, 2), []);
  const plaster = useMemo(() => createPlasterTextures(4, 2), []);
  const intakeBoardTex = useMemo(() => createIntakeDirectoryTexture(), []);
  const alcoveHeaderTex = useMemo(() => createAlcoveHeaderTexture(), []);

  // Load sunlit Googie plaza cyclorama WebP non-blockingly
  useEffect(() => {
    let active = true;
    let loaded: THREE.Texture | null = null;
    const loader = new THREE.TextureLoader();

    loader.load('/assets/textures/ops/ops-concierge-sky.webp', (tex) => {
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
      portal: createOpsScreenTexture(
        'CLIENT PORTAL',
        'PORTAL.LANZAR.ME',
        [
          'Account & Active Services',
          'Multi-Location Directory',
          'Equipment (Model, S/N, Status)',
          'Users • Stripe Billing • Apps'
        ],
        '#38bdf8'
      ),
      support: createOpsScreenTexture(
        'SUPPORT TICKETS',
        '5-STAGE DIAGNOSTIC INTAKE',
        [
          'Managed IT Support Scope',
          'Web Services & DNS Scope',
          'Threadline App Support Scope',
          'Asset-Filtered Question Trees'
        ],
        '#14b8a6'
      ),
      itPlans: createOpsScreenTexture(
        'LOCAL IT (HOMENET)',
        'STANDALONE // IT.LANZAR.ME',
        [
          'Homeowner Plan       $49/mo',
          'Small Business Plan  $250/mo',
          'Full Admin Plan      $500/mo',
          'One-Time Support     $150/hr'
        ],
        '#f5c444'
      )
    };
  }, []);

  useEffect(() => {
    return () => {
      terrazzo.dispose();
      walnut.dispose();
      plaster.dispose();
      intakeBoardTex.dispose();
      alcoveHeaderTex.dispose();
      Object.values(textures).forEach((tex) => tex.dispose());
    };
  }, [terrazzo, walnut, plaster, intakeBoardTex, alcoveHeaderTex, textures]);

  // Preload Stella's hero GLB non-blockingly for instant hospitality greeting
  useEffect(() => {
    preloadCharacter('stella', 'hero');
  }, []);

  // Wide establishing arrival shot on /clients/; smooth glide on clicks or deep links
  useEffect(() => {
    let rafId = 0;

    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      if (!activeObjectId || activeObjectId === 'clients-portal') {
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
        obj.id === 'clients-stella' ? 1.12 : 1.02,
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
    const dt = Math.min(delta, 0.05);
    if (canopyRingRef.current) {
      canopyRingRef.current.rotation.y += dt * 0.08;
    }
  });

  const isActive = (id: string) => activeObjectId === id || hoveredObjectId === id;
  const getObj = (id: string) => objects.find((o) => o.id === id);

  return (
    <>
      <color attach="background" args={['#132236']} />
      <fog attach="fog" args={['#16273c', 16, 38]} />

      {/* Warm sunlit hospitality PMREM reflections */}
      <Environment resolution={64}>
        <Lightformer form="rect" intensity={1.35} position={[-5, 6, 4]} rotation={[Math.PI / 4, 0, 0]} scale={[10, 4, 1]} color="#fff5e4" />
        <Lightformer form="ring" intensity={1.1} position={[0, 7, 0]} rotation={[Math.PI / 2, 0, 0]} scale={10} color="#fde7c8" />
        <Lightformer form="rect" intensity={0.9} position={[6, 3, -3]} rotation={[0, -Math.PI / 2, 0]} scale={[10, 4, 1]} color="#f5c444" />
        <Lightformer form="rect" intensity={0.6} position={[0, 3, -7]} scale={[12, 3, 1]} color="#bae6fd" />
      </Environment>

      {/* Balanced warm hospitality lighting rig */}
      <ambientLight intensity={0.52} color="#fff4e0" />
      <hemisphereLight args={['#fff1d6', '#213245', 0.72]} />
      <directionalLight position={[-4.2, 7.4, 5.2]} intensity={1.35} color="#fff6e5" />
      <directionalLight position={[4.5, 4.0, -3.2]} intensity={0.62} color="#f5c444" />
      <pointLight position={[0, 3.85, -0.4]} intensity={1.45} distance={16} decay={1.6} color="#fff0d4" />

      {/* Sunlit Googie Boulevard Cyclorama */}
      <mesh position={[0, 3.1, 0]}>
        <cylinderGeometry args={[16.5, 16.5, 11.5, 48, 1, true]} />
        {skyTex ? (
          <meshBasicMaterial key="ops-sky-loaded" map={skyTex} side={THREE.BackSide} toneMapped={false} />
        ) : (
          <meshBasicMaterial key="ops-sky-loading" color="#1a314a" side={THREE.BackSide} />
        )}
      </mesh>

      {/* Warm Slate-Blue Terrazzo Floor (11.6 × 10.4u) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[11.6, 10.4]} />
        <meshStandardMaterial
          map={terrazzo.map}
          bumpMap={terrazzo.bumpMap}
          bumpScale={0.012}
          roughness={0.42}
          metalness={0.12}
        />
      </mesh>

      {/* Inlaid brushed-brass concourse runner frame & central compass medallion */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, -0.35]}>
        <ringGeometry args={[1.82, 1.88, 64]} />
        <meshStandardMaterial color="#e0bd65" metalness={0.84} roughness={0.22} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.011, -0.35]}>
        <ringGeometry args={[3.22, 3.26, 64]} />
        <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.24} />
      </mesh>
      {/* Subtle sky-blue & teal guide runners toward Portal and Support */}
      <mesh position={[0, 0.013, -0.35]}>
        <boxGeometry args={[0.045, 0.01, 7.6]} />
        <meshStandardMaterial color="#14b8a6" emissive="#14b8a6" emissiveIntensity={0.62} />
      </mesh>
      <mesh position={[-1.4, 0.013, -1.95]} rotation={[0, 0.25, 0]}>
        <boxGeometry args={[2.2, 0.01, 0.04]} />
        <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.62} />
      </mesh>
      {/* Brass runner border framing the main hospitality hall */}
      {[-3.95, 3.95].map((x) => (
        <mesh key={x} position={[x, 0.012, -0.2]}>
          <boxGeometry args={[0.04, 0.01, 8.4]} />
          <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.24} />
        </mesh>
      ))}

      {/* Side Oiled-Walnut Wainscot Knee Walls, Cream Sills & Panoramic Glass */}
      {[-5.35, 5.35].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.39, 0]}>
            <boxGeometry args={[0.18, 0.78, 10.4]} />
            <meshStandardMaterial map={walnut.map} roughnessMap={walnut.roughnessMap} roughness={0.54} />
          </mesh>
          <mesh position={[0, 0.8, 0]}>
            <boxGeometry args={[0.28, 0.06, 10.4]} />
            <meshStandardMaterial color="#f5efe2" roughness={0.34} />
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
      <AtriumColumns />

      {/* Overhead Sculptural Brushed-Brass Oval Canopy Ring & Milk-Glass Globe Pendants */}
      <group ref={canopyRingRef} position={[0, 4.35, -0.5]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1.25, 0.85, 1]}>
          <torusGeometry args={[2.1, 0.095, 12, 56]} />
          <meshStandardMaterial color="#e0bd65" metalness={0.84} roughness={0.22} />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 6) * Math.PI * 2;
          const px = Math.cos(a) * 2.6;
          const pz = Math.sin(a) * 1.78;
          return (
            <group key={i} position={[px, -0.22, pz]}>
              <mesh position={[0, 0.14, 0]}>
                <cylinderGeometry args={[0.012, 0.012, 0.28, 6]} />
                <meshStandardMaterial color="#e0bd65" metalness={0.84} roughness={0.22} />
              </mesh>
              <mesh>
                <sphereGeometry args={[0.11, 14, 12]} />
                <meshStandardMaterial
                  color="#fff7e2"
                  emissive="#ffdfa0"
                  emissiveIntensity={1.25}
                  roughness={0.2}
                />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Rear Hospitality Cream-Plaster Bulkhead (z = -4.65) with Fluted Walnut Pilasters */}
      <mesh position={[0, 1.75, -4.65]}>
        <boxGeometry args={[11.6, 3.5, 0.22]} />
        <meshStandardMaterial map={plaster.map} roughness={0.72} color="#e7dcc8" />
      </mesh>
      <mesh position={[0, 0.34, -4.53]}>
        <boxGeometry args={[11.6, 0.68, 0.06]} />
        <meshStandardMaterial map={walnut.map} roughnessMap={walnut.roughnessMap} roughness={0.56} />
      </mesh>
      <mesh position={[0, 3.52, -4.54]}>
        <boxGeometry args={[11.6, 0.1, 0.28]} />
        <meshStandardMaterial color="#e0bd65" metalness={0.84} roughness={0.22} />
      </mesh>
      {[-4.95, -2.02, 2.02, 4.95].map((px) => (
        <mesh key={px} position={[px, 1.76, -4.48]}>
          <boxGeometry args={[0.24, 3.44, 0.14]} />
          <meshStandardMaterial map={walnut.map} roughnessMap={walnut.roughnessMap} roughness={0.52} />
        </mesh>
      ))}
      <mesh position={[0, 4.08, -4.62]}>
        <planeGeometry args={[11.4, 1.1]} />
        <meshPhysicalMaterial color="#fff5e4" transparent opacity={0.12} roughness={0.12} depthWrite={false} />
      </mesh>

      {/* Centered Recessed Parabolic Gateway Wall Relief (strictly flat within z ∈ [-4.52, -4.38]) */}
      <group position={[0, 0, -4.46]}>
        {/* Arch piers */}
        {[-1.12, 1.12].map((x) => (
          <mesh key={x} position={[x, 0.74, 0.02]}>
            <boxGeometry args={[0.09, 1.48, 0.07]} />
            <meshStandardMaterial color="#e0bd65" metalness={0.84} roughness={0.22} />
          </mesh>
        ))}
        {/* Outer brushed-brass parabolic arch */}
        <mesh position={[0, 1.48, 0.02]}>
          <torusGeometry args={[1.12, 0.045, 10, 44, Math.PI]} />
          <meshStandardMaterial color="#e0bd65" metalness={0.84} roughness={0.22} />
        </mesh>
        {/* Middle glowing sky-blue gateway arch */}
        <mesh position={[0, 1.48, 0.01]}>
          <torusGeometry args={[0.9, 0.024, 10, 40, Math.PI]} />
          <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.95} />
        </mesh>
        {/* Inner teal accent arch */}
        <mesh position={[0, 1.48, 0.0]}>
          <torusGeometry args={[0.68, 0.02, 8, 36, Math.PI]} />
          <meshStandardMaterial color="#14b8a6" emissive="#14b8a6" emissiveIntensity={0.85} />
        </mesh>
        {/* Deep navy recessed back panel inside arch */}
        <mesh position={[0, 1.08, -0.04]}>
          <boxGeometry args={[2.16, 2.08, 0.02]} />
          <meshStandardMaterial color="#12273e" roughness={0.55} />
        </mesh>
      </group>

      {/* Overhead Marquee Signage tuned cleanly below desktop & tablet top nav */}
      <BuildingSignage
        text="OPERATIONS CENTER"
        accentColor="#38bdf8"
        active
        position={[0, 2.96, -4.22]}
        width={2.65}
        height={0.46}
        showStanchions={false}
      />

      {/* Two Proud Backlit Museum Bulkhead Exhibits (z = -4.32) */}
      <GalleryLightboxFrame
        imageUrl="/assets/textures/ops/ops-portal-gateway.webp"
        caption="CUSTOMER PORTAL GATEWAY"
        width={1.26}
        height={1.26}
        position={[-3.38, 2.02, -4.32]}
        rotation={[0, 0, 0]}
        accentColor="#38bdf8"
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
          <meshBasicMaterial map={intakeBoardTex} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.65, 0.1]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.018, 0.018, 0.85, 12]} />
          <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.22} />
        </mesh>
      </group>

      {/* Architectural Walnut & Brass Slat Divider — Separates HomeNet Hudson Alcove */}
      <group position={[1.62, 0, -2.45]}>
        {/* Bottom walnut plinth & top brass rail */}
        <mesh position={[0, 0.05, 0]}>
          <boxGeometry args={[0.12, 0.1, 1.62]} />
          <meshStandardMaterial map={walnut.map} roughnessMap={walnut.roughnessMap} roughness={0.54} />
        </mesh>
        <mesh position={[0, 1.54, 0]}>
          <boxGeometry args={[0.12, 0.06, 1.62]} />
          <meshStandardMaterial color="#e0bd65" metalness={0.84} roughness={0.22} />
        </mesh>
        {/* 6 vertical oiled-walnut architectural louver slats */}
        {[-0.65, -0.39, -0.13, 0.13, 0.39, 0.65].map((sz) => (
          <mesh key={sz} position={[0, 0.8, sz]}>
            <boxGeometry args={[0.075, 1.42, 0.11]} />
            <meshStandardMaterial map={walnut.map} roughnessMap={walnut.roughnessMap} roughness={0.5} />
          </mesh>
        ))}
        {/* Brass & walnut alcove header plaque angled slightly toward visitor */}
        <group position={[0.06, 1.68, 0.0]} rotation={[0, 0.25, 0]}>
          <mesh>
            <boxGeometry args={[0.04, 0.2, 1.52]} />
            <meshStandardMaterial color="#3c291b" roughness={0.5} />
          </mesh>
          <mesh position={[-0.025, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[1.48, 0.18]} />
            <meshBasicMaterial map={alcoveHeaderTex} toneMapped={false} />
          </mesh>
          <mesh position={[0.025, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[1.48, 0.18]} />
            <meshBasicMaterial map={alcoveHeaderTex} toneMapped={false} />
          </mesh>
        </group>
      </group>

      {/* 1. Client Portal Concierge Desk */}
      {(() => {
        const obj = getObj('clients-portal');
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
              <meshStandardMaterial map={walnut.map} roughnessMap={walnut.roughnessMap} roughness={0.52} />
            </mesh>
            <mesh position={[0, 0.98, 0]}>
              <boxGeometry args={[1.76, 0.08, 0.66]} />
              <meshStandardMaterial color="#f5efe2" roughness={0.34} />
            </mesh>
            <mesh position={[0, 0.98, 0.335]}>
              <boxGeometry args={[1.78, 0.024, 0.024]} />
              <meshStandardMaterial color="#e0bd65" metalness={0.84} roughness={0.22} />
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
              <meshBasicMaterial map={textures.portal} toneMapped={false} />
            </mesh>
            {/* Glowing sky-blue accent bar */}
            <mesh position={[0, 0.58, 0.29]}>
              <boxGeometry args={[0.96, 0.05, 0.025]} />
              <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={isActive(obj.id) ? 1.85 : 0.85} />
            </mesh>
            {/* Brass concierge bell + folio tray */}
            <mesh position={[0.56, 1.055, 0.18]}>
              <sphereGeometry args={[0.055, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial color="#e0bd65" metalness={0.88} roughness={0.18} />
            </mesh>
            <mesh position={[-0.52, 1.035, 0.18]}>
              <boxGeometry args={[0.3, 0.03, 0.22]} />
              <meshStandardMaterial color="#1b3452" roughness={0.55} />
            </mesh>
          </InteractiveObject>
        );
      })()}

      {/* 2. Support Ticket Centerpiece Reception Desk (5-Stage Diagnostic Intake) */}
      {(() => {
        const obj = getObj('clients-support');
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
            {/* Fluted walnut reception pedestal */}
            <mesh position={[0, 0.46, 0]}>
              <boxGeometry args={[1.92, 0.92, 0.64]} />
              <meshStandardMaterial map={walnut.map} roughnessMap={walnut.roughnessMap} roughness={0.52} />
            </mesh>
            {/* Decorative vertical brass trim flutes across front */}
            {[-0.72, -0.36, 0, 0.36, 0.72].map((fx) => (
              <mesh key={fx} position={[fx, 0.46, 0.326]}>
                <boxGeometry args={[0.025, 0.72, 0.018]} />
                <meshStandardMaterial color="#e0bd65" metalness={0.84} roughness={0.22} />
              </mesh>
            ))}
            <mesh position={[0, 0.94, 0.02]}>
              <boxGeometry args={[2.06, 0.08, 0.74]} />
              <meshStandardMaterial color="#f5efe2" roughness={0.32} />
            </mesh>
            <mesh position={[0, 0.94, 0.395]}>
              <boxGeometry args={[2.08, 0.025, 0.024]} />
              <meshStandardMaterial color="#e0bd65" metalness={0.84} roughness={0.22} />
            </mesh>
            {/* Rear brass monitor struts (strictly behind display) */}
            {[-0.58, 0.58].map((sx) => (
              <mesh key={sx} position={[sx, 1.24, -0.22]}>
                <cylinderGeometry args={[0.026, 0.032, 0.52, 10]} />
                <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.24} />
              </mesh>
            ))}
            <mesh position={[0, 1.54, -0.06]} rotation={[-0.08, 0, 0]}>
              <boxGeometry args={[1.64, 0.94, 0.1]} />
              <meshStandardMaterial color="#102133" roughness={0.34} />
            </mesh>
            <mesh position={[0, 1.54, 0.0]} rotation={[-0.08, 0, 0]}>
              <planeGeometry args={[1.52, 0.84]} />
              <meshBasicMaterial map={textures.support} toneMapped={false} />
            </mesh>
            {/* 5 glowing stage indicator pips across the counter */}
            {['#38bdf8', '#22d3ee', '#14b8a6', '#f5c444', '#f46b45'].map((c, i) => (
              <mesh key={c} position={[-0.52 + i * 0.26, 1.0, 0.24]}>
                <cylinderGeometry args={[0.036, 0.042, 0.04, 14]} />
                <meshStandardMaterial color={c} emissive={c} emissiveIntensity={isActive(obj.id) ? 1.85 : 0.95} />
              </mesh>
            ))}
            {/* Vintage mid-century teal/brass desk telephone prop */}
            <group position={[0.74, 1.02, 0.16]}>
              <mesh>
                <boxGeometry args={[0.16, 0.08, 0.14]} />
                <meshStandardMaterial color="#1d7a8a" roughness={0.38} />
              </mesh>
              <mesh position={[0, 0.065, 0]} rotation={[0, 0.15, Math.PI / 2]}>
                <cylinderGeometry args={[0.022, 0.022, 0.22, 10]} />
                <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.22} />
              </mesh>
            </group>
          </InteractiveObject>
        );
      })()}

      {/* 3. HomeNet Hudson Local IT Alcove Desk (Standalone it.lanzar.me) */}
      {(() => {
        const obj = getObj('clients-it-plans');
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
            <mesh position={[0, 0.46, 0]}>
              <boxGeometry args={[1.58, 0.92, 0.56]} />
              <meshStandardMaterial map={walnut.map} roughnessMap={walnut.roughnessMap} roughness={0.54} />
            </mesh>
            <mesh position={[0, 0.94, 0.02]}>
              <boxGeometry args={[1.7, 0.08, 0.66]} />
              <meshStandardMaterial color="#f5efe2" roughness={0.34} />
            </mesh>
            <mesh position={[0, 0.94, 0.355]}>
              <boxGeometry args={[1.72, 0.024, 0.024]} />
              <meshStandardMaterial color="#f5c444" metalness={0.84} roughness={0.22} />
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
              <meshStandardMaterial color="#1f2530" />
            </mesh>
            <mesh position={[0, 1.48, 0.0]} rotation={[-0.08, 0, 0]}>
              <planeGeometry args={[1.38, 0.8]} />
              <meshBasicMaterial map={textures.itPlans} toneMapped={false} />
            </mesh>
            {/* Warm amber brass desk lamp */}
            <mesh position={[0.56, 1.12, 0.16]}>
              <cylinderGeometry args={[0.015, 0.022, 0.32, 8]} />
              <meshStandardMaterial color="#e0bd65" metalness={0.84} roughness={0.22} />
            </mesh>
            <mesh position={[0.52, 1.28, 0.16]} rotation={[0.28, 0, 0.35]}>
              <coneGeometry args={[0.11, 0.13, 14]} />
              <meshStandardMaterial color="#f5c444" roughness={0.32} emissive="#f5c444" emissiveIntensity={0.25} />
            </mesh>
            {/* Brass ledger tray */}
            <mesh position={[-0.48, 1.0, 0.18]}>
              <boxGeometry args={[0.34, 0.04, 0.22]} />
              <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.24} />
            </mesh>
          </InteractiveObject>
        );
      })()}

      {/* 4. Stella's Stepped Marble & Brass Primary Ambassador Dais */}
      {(() => {
        const obj = getObj('clients-stella');
        if (!obj) return null;
        return (
          <group position={obj.position}>
            <mesh position={[0, 0.055, 0]}>
              <cylinderGeometry args={[0.78, 0.85, 0.11, 36]} />
              <meshStandardMaterial color="#f5efe2" roughness={0.38} metalness={0.08} />
            </mesh>
            <mesh position={[0, 0.112, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.78, 0.02, 10, 44]} />
              <meshStandardMaterial color="#e0bd65" metalness={0.84} roughness={0.22} />
            </mesh>
            <mesh position={[0, 0.114, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.6, 0.014, 8, 36]} />
              <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.0} />
            </mesh>
            <CharacterAnchorSlot
              characterId="stella"
              position={[0, 0.11, 0]}
              rotation={[0, -0.45, 0]}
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

      {/* 5. Cream-Plaster & Walnut Parabolic Airlock Exit */}
      {(() => {
        const obj = getObj('clients-exit');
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
              <meshStandardMaterial map={walnut.map} roughnessMap={walnut.roughnessMap} roughness={0.5} />
            </mesh>
            <mesh position={[0, 1.1, 0.08]}>
              <boxGeometry args={[1.32, 2.04, 0.1]} />
              <meshStandardMaterial color="#f5efe2" roughness={0.36} />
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

      {/* World-Space Hospitality Lounge Seating (strictly clear of all stations & divider) */}
      <MidCenturyArmchair position={[-3.35, 0, 0.55]} rotation={[0, 1.15, 0]} upholstery="#1d7a8a" />
      <MidCenturyCoffeeTable position={[-2.45, 0, 1.05]} includeLamp />
      <AtomicBulletPlanter position={[-4.25, 0, -0.55]} scale={0.95} />

      <MidCenturyArmchair position={[3.55, 0, 1.25]} rotation={[0, -1.15, 0]} upholstery="#d96342" />
      <AtomicBulletPlanter position={[4.25, 0, 0.25]} scale={0.92} />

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
