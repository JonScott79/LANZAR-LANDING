/*
    HqTowerInterior.tsx

    Phase 2B Benchmark — Googie Sky-Lobby & Observation Mezzanine inside LANZAR HQ.

    Responsibilities

    - Render an expansive elliptical mid-century terrazzo lobby surrounded by an
      Atomic Age city skyline cyclorama (replacing the empty black star void)
    - Build architectural depth: curved oiled-walnut acoustic slat gallery wall
      (InstancedMesh), 3 backlit museum murals from curated LANZAR artwork, raised
      Observation Mezzanine with glass balustrade & Googie boomerang fins,
      coffered saucer dome, and 12-arm Atomic Starburst Chandelier
    - Populate hospitality furnishings (sculpted lounge chairs, coffee table,
      milk-glass globe lamp, and ceramic bullet planters)
    - Preserve all 6 interactive stations driven by src/config/buildings/hq.ts
      and Mina's CharacterAnchorSlot (conceptReady=false)
    - Open on a wide architectural establishing shot before station zoom clicks
    - Dispose all generated CanvasTextures and loaded WebP textures cleanly on unmount
*/

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import gsap from 'gsap';
import * as THREE from 'three';
import { HQ_BUILDING } from '../../config/buildings/hq';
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
// Props & Constants
// =====================================

interface HqTowerInteriorProps {
  activeObjectId: string | null;
  hoveredObjectId: string | null;
  reducedMotion: boolean;
  onSelectObject: (id: string) => void;
  onHoverObject: (id: string | null) => void;
  onExitInterior: () => void;
}

const ESTABLISHING_CAM = new THREE.Vector3(0.35, 2.25, 5.85);
const ESTABLISHING_TARGET = new THREE.Vector3(0, 1.45, -1.4);

// =====================================
// Procedural Screen CanvasTextures
// =====================================

function createMinimalConsoleTexture(label: string, accent: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 460;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#091525';
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.strokeStyle = 'rgba(245, 196, 68, 0.14)';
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

  // Crisp double accent border
  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, c.width - 36, c.height - 36);
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 2;
  ctx.strokeRect(32, 32, c.width - 64, c.height - 64);
  ctx.globalAlpha = 1;

  // Centered display title + glowing accent rule
  ctx.font = '700 84px "Share Tech Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fbf7ee';
  ctx.fillText(label, c.width / 2, c.height / 2 - 14);

  const ruleW = Math.min(c.width - 180, Math.max(220, label.length * 46));
  ctx.save();
  ctx.shadowColor = accent;
  ctx.shadowBlur = 18;
  ctx.fillStyle = accent;
  ctx.fillRect((c.width - ruleW) / 2, c.height / 2 + 52, ruleW, 6);
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createScreenTexture(
  title: string,
  subtitle: string,
  lines: string[],
  accent: string
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 460;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#091525';
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.strokeStyle = 'rgba(245, 196, 68, 0.14)';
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

  ctx.fillStyle = '#102640';
  ctx.fillRect(0, 0, c.width, 74);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 70, c.width, 5);

  ctx.font = '700 32px "Share Tech Mono", monospace';
  ctx.fillStyle = '#fbf7ee';
  ctx.fillText(title, 30, 47);

  ctx.font = '700 22px "Share Tech Mono", monospace';
  ctx.fillStyle = accent;
  ctx.fillText(subtitle, 30, 126);

  ctx.font = '500 26px "Space Grotesk", sans-serif';
  ctx.fillStyle = '#eae4d8';
  lines.forEach((line, i) => {
    ctx.fillText(line, 34, 186 + i * 52);
  });

  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  ctx.strokeRect(14, 14, c.width - 28, c.height - 28);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// =====================================
// Instanced Walnut Acoustic Slats (1 Draw Call)
// =====================================

function AcousticSlatWall({
  walnutMap,
  walnutRoughness
}: {
  walnutMap: THREE.CanvasTexture;
  walnutRoughness: THREE.CanvasTexture;
}) {
  const slatCount = 24;
  const meshRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();

    for (let i = 0; i < slatCount; i++) {
      // Strictly frame the LEFT Story Gallery wing — keep center-rear & right windows wide open to the skyline!
      const t = i / (slatCount - 1);
      const ang = THREE.MathUtils.lerp(-1.52, -0.58, t);
      const rx = 5.42;
      const rz = 4.48;
      const x = Math.sin(ang) * rx;
      const z = -Math.cos(ang) * rz;

      dummy.position.set(x, 1.9, z);
      dummy.rotation.set(0, -ang, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, slatCount]}>
      <boxGeometry args={[0.078, 3.68, 0.14]} />
      <meshStandardMaterial
        map={walnutMap}
        roughnessMap={walnutRoughness}
        roughness={0.58}
        metalness={0.06}
      />
    </instancedMesh>
  );
}

// =====================================
// Instanced Radial Ceiling Ribs (1 Draw Call)
// =====================================

function CeilingRibs() {
  const ribCount = 12;
  const meshRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();

    for (let i = 0; i < ribCount; i++) {
      const a = (i / ribCount) * Math.PI * 2;
      const r = 3.8;
      dummy.position.set(Math.sin(a) * r, 4.48, Math.cos(a) * r * 0.85);
      dummy.rotation.set(0, a, 0);
      dummy.rotateX(Math.PI / 2 - 0.12);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, ribCount]}>
      <boxGeometry args={[0.14, 3.1, 0.12]} />
      <meshStandardMaterial color="#f2eadb" roughness={0.44} metalness={0.14} />
    </instancedMesh>
  );
}

// =====================================
// Component
// =====================================

export default function HqTowerInterior({
  activeObjectId,
  hoveredObjectId,
  reducedMotion,
  onSelectObject,
  onHoverObject,
  onExitInterior
}: HqTowerInteriorProps) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const chandelierRef = useRef<THREE.Group>(null);
  const reelLeftRef = useRef<THREE.Mesh>(null);
  const reelRightRef = useRef<THREE.Mesh>(null);
  const vuBarRef = useRef<THREE.Mesh>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const isInitialMountRef = useRef(true);
  const [skyTex, setSkyTex] = useState<THREE.Texture | null>(null);

  const objects = HQ_BUILDING.interior?.objects ?? [];

  useEffect(() => {
    preloadCharacter('mina', 'hero');
  }, []);

  // Shared procedural PBR material sets
  const terrazzo = useMemo(() => createTerrazzoTextures(6, 5, '#1d3043'), []);
  const walnut = useMemo(() => createWalnutTextures(2, 2), []);
  const plaster = useMemo(() => createPlasterTextures(4, 2), []);

  useEffect(() => {
    return () => {
      terrazzo.dispose();
      walnut.dispose();
      plaster.dispose();
    };
  }, [terrazzo, walnut, plaster]);

  // Load exterior Atomic City skyline cyclorama WebP non-blockingly
  useEffect(() => {
    let active = true;
    let loaded: THREE.Texture | null = null;
    const loader = new THREE.TextureLoader();

    loader.load('/assets/textures/hq/hq-skyline-panorama.webp', (tex) => {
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

  // Station screen CanvasTextures
  const textures = useMemo(() => {
    return {
      story: createMinimalConsoleTexture('STORY', '#f5c444'),
      blog: createMinimalConsoleTexture('FIELD NOTES', '#38bdf8'),
      contact: createScreenTexture(
        'CONTACT DESK',
        'HUMAN IN THE LOOP // HUDSON, MA',
        [
          'Email:  jon@lanzar.me',
          'Phone:  (508) 571-8819',
          'Book:   Free Consultation',
          'News:   The LANZAR Dispatch'
        ],
        '#f46b45'
      ),
      compliance: createScreenTexture(
        'PRIVACY & TERMS',
        'HOW LANZAR HANDLES DATA',
        [
          'Privacy Policy',
          'Terms of Service',
          'Data & Account Requests',
          'Contact:  jon@lanzar.me'
        ],
        '#14b8a6'
      )
    };
  }, []);

  useEffect(() => {
    return () => {
      textures.story.dispose();
      textures.blog.dispose();
      textures.contact.dispose();
      textures.compliance.dispose();
    };
  }, [textures]);

  const starPositions = useMemo(() => {
    const arr = new Float32Array(200 * 3);
    for (let i = 0; i < 200; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.28 + 0.05;
      const r = 13.5 + Math.random() * 6;
      arr[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
      arr[i * 3 + 1] = 4.2 + Math.cos(phi) * r * 0.55;
      arr[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r;
    }
    return arr;
  }, []);

  // Establishing shot on /hq/ arrival; smooth glide on subsequent station selection or non-default deep links
  useEffect(() => {
    let rafId = 0;

    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      if (!activeObjectId || activeObjectId === 'story-archive') {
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

      const target = new THREE.Vector3(obj.position[0], obj.position[1] + 1.02, obj.position[2]);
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

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    if (chandelierRef.current) {
      chandelierRef.current.rotation.y += dt * 0.16;
    }
    if (reelLeftRef.current) reelLeftRef.current.rotation.y -= dt * 1.35;
    if (reelRightRef.current) reelRightRef.current.rotation.y -= dt * 1.35;
    if (vuBarRef.current) {
      vuBarRef.current.scale.x = 0.65 + Math.abs(Math.sin(state.clock.elapsedTime * 5.2)) * 0.55;
    }
  });

  const isActive = (id: string) => activeObjectId === id || hoveredObjectId === id;
  const getObj = (id: string) => objects.find((o) => o.id === id);

  return (
    <>
      <color attach="background" args={['#091729']} />
      <fog attach="fog" args={['#0c1e34', 11.5, 24]} />

      {/* Lightweight procedural studio reflections for brass, glass & terrazzo */}
      <Environment resolution={128} frames={1}>
        <Lightformer
          form="ring"
          intensity={1.6}
          color="#ffe6b0"
          position={[0, 6, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={10}
        />
        <Lightformer
          form="rect"
          intensity={1.1}
          color="#7dd3fc"
          position={[8, 2, -4]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[10, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.9}
          color="#f4a27b"
          position={[-8, 2, 2]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[8, 4, 1]}
        />
      </Environment>

      {/* Warm Googie hospitality lighting + twilight sky fill */}
      <ambientLight intensity={0.44} color="#fdebd0" />
      <hemisphereLight args={['#8bd4f7', '#2b1e16', 0.68]} />
      <pointLight position={[0, 3.65, 0.2]} intensity={4.0} distance={16} decay={1.5} color="#ffecc4" />
      <pointLight position={[-3.3, 2.35, -1.5]} intensity={1.8} distance={7.5} decay={2} color="#ffd99a" />
      <pointLight position={[3.1, 2.1, -0.5]} intensity={1.4} distance={7.0} decay={2} color="#ffbe92" />
      <directionalLight position={[-5, 5.5, 6]} intensity={1.25} color="#fff1d6" />
      <directionalLight position={[5, 2.5, -6]} intensity={0.95} color="#60b8f0" />

      {/* Exterior Atomic Age City Skyline Cyclorama (key guarantees instant shader compile on WebP load) */}
      <mesh position={[0, 1.55, 0]} rotation={[0, -0.58, 0]}>
        <cylinderGeometry args={[12.8, 12.8, 8.6, 56, 1, true]} />
        {skyTex ? (
          <meshBasicMaterial
            key="sky-loaded"
            map={skyTex}
            color="#e6eefc"
            side={THREE.BackSide}
            fog={false}
            toneMapped={false}
          />
        ) : (
          <meshBasicMaterial key="sky-loading" color="#0f233b" side={THREE.BackSide} fog={false} />
        )}
      </mesh>
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={200}
            array={starPositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial color="#fbf7ee" size={0.09} sizeAttenuation />
      </points>

      {/* === ELLIPTICAL TERRAZZO SKY-LOBBY FLOOR === */}
      <group scale={[1.18, 1, 0.96]}>
        <mesh position={[0, -0.07, 0]}>
          <cylinderGeometry args={[5.55, 5.8, 0.14, 56]} />
          <meshStandardMaterial
            map={terrazzo.map}
            bumpMap={terrazzo.bumpMap}
            bumpScale={0.015}
            roughness={0.34}
            metalness={0.18}
          />
        </mesh>
        {/* Outer coral & brass lobby border */}
        <mesh position={[0, 0.01, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[5.15, 0.06, 8, 64]} />
          <meshStandardMaterial color="#d96342" roughness={0.38} />
        </mesh>
        <mesh position={[0, 0.012, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[4.15, 0.03, 8, 64]} />
          <meshStandardMaterial color="#e0bd65" metalness={0.78} roughness={0.24} />
        </mesh>
        {/* Perimeter low plaster & walnut kneewall */}
        <mesh position={[0, 0.42, 0]}>
          <cylinderGeometry args={[5.48, 5.48, 0.84, 56, 1, true]} />
          <meshStandardMaterial
            map={plaster.map}
            color="#e7dec9"
            roughness={0.7}
            side={THREE.BackSide}
          />
        </mesh>
        {/* Brushed brass sill coping */}
        <mesh position={[0, 0.85, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[5.45, 0.075, 10, 64]} />
          <meshStandardMaterial color="#d8b25c" metalness={0.76} roughness={0.25} />
        </mesh>
        {/* Floor-to-ceiling tinted panoramic glass ring */}
        <mesh position={[0, 2.48, 0]}>
          <cylinderGeometry args={[5.44, 5.44, 3.25, 56, 1, true]} />
          <meshStandardMaterial
            color="#7dd3fc"
            transparent
            opacity={0.07}
            roughness={0.08}
            metalness={0.45}
            side={THREE.BackSide}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Recessed Welcome Foyer Medallion at lobby center */}
      <group position={[0, 0.008, 0.65]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.65, 48]} />
          <meshStandardMaterial color="#12263b" roughness={0.36} metalness={0.25} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.65, 0.036, 8, 48]} />
          <meshStandardMaterial color="#e0bd65" metalness={0.8} roughness={0.22} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.1, 0.02, 8, 48]} />
          <meshStandardMaterial color="#d96342" roughness={0.42} />
        </mesh>
      </group>

      {/* Curved Acoustic Backing Wall strictly behind LEFT Story Gallery wing (exact theta 3.70..4.66; center-rear & right stay 100% open!) */}
      <mesh position={[0, 1.9, 0]} scale={[1.18, 1, 0.96]}>
        <cylinderGeometry args={[4.76, 4.76, 3.75, 24, 1, true, 3.7, 0.96]} />
        <meshStandardMaterial color="#101f30" roughness={0.82} side={THREE.BackSide} />
      </mesh>
      <AcousticSlatWall walnutMap={walnut.map} walnutRoughness={walnut.roughnessMap} />

      {/* 3 Backlit Architectural Story Murals (from curated public/assets/city/) */}
      <GalleryLightboxFrame
        imageUrl="/assets/textures/hq/hq-mural-sky-horizon.webp"
        caption="The Vision — Optimistic Horizons"
        width={1.65}
        height={0.93}
        position={[-5.18, 2.08, -0.38]}
        rotation={[0, 1.38, 0]}
        accentColor="#38bdf8"
      />
      <GalleryLightboxFrame
        imageUrl="/assets/textures/hq/hq-mural-hq-building.webp"
        caption="LANZAR Headquarters — Observation Deck"
        width={1.82}
        height={1.02}
        position={[-4.24, 2.1, -2.35]}
        rotation={[0, 0.94, 0]}
        accentColor="#f5c444"
      />
      {/* Right freestanding walnut exhibition pylon framing the Boulevard mural */}
      <group position={[4.55, 0, -2.45]} rotation={[0, -0.94, 0]}>
        <mesh position={[0, 1.15, -0.06]}>
          <boxGeometry args={[2.18, 2.3, 0.14]} />
          <meshStandardMaterial
            map={walnut.map}
            roughnessMap={walnut.roughnessMap}
            roughness={0.54}
          />
        </mesh>
        <mesh position={[0, 0.08, -0.06]}>
          <boxGeometry args={[2.28, 0.16, 0.24]} />
          <meshStandardMaterial color="#d8b25c" metalness={0.78} roughness={0.25} />
        </mesh>
        <GalleryLightboxFrame
          imageUrl="/assets/textures/hq/hq-mural-city-boulevard.webp"
          caption="The Future They Imagined"
          width={1.86}
          height={1.05}
          position={[0, 1.72, 0.03]}
          rotation={[0, 0, 0]}
          accentColor="#f46b45"
        />
      </group>

      {/* === RAISED REAR OBSERVATION MEZZANINE (y = 2.45) === */}
      <group>
        {/* Cantilevered curved slab */}
        <mesh position={[0, 2.38, -3.95]}>
          <boxGeometry args={[6.0, 0.24, 1.65]} />
          <meshStandardMaterial map={plaster.map} color="#efe7d6" roughness={0.48} />
        </mesh>
        {/* Warm walnut soffit under-panel */}
        <mesh position={[0, 2.24, -3.92]}>
          <boxGeometry args={[5.85, 0.06, 1.52]} />
          <meshStandardMaterial
            map={walnut.map}
            roughnessMap={walnut.roughnessMap}
            roughness={0.55}
          />
        </mesh>
        {/* Warm golden under-mezzanine LED cove strip */}
        <mesh position={[0, 2.23, -3.22]}>
          <boxGeometry args={[5.6, 0.045, 0.06]} />
          <meshStandardMaterial
            color="#fef08a"
            emissive="#f5c444"
            emissiveIntensity={1.65}
          />
        </mesh>
        {/* Mezzanine glass balustrade & brushed brass handrail */}
        <mesh position={[0, 2.86, -3.16]}>
          <boxGeometry args={[5.9, 0.68, 0.05]} />
          <meshStandardMaterial
            color="#7dd3fc"
            transparent
            opacity={0.22}
            roughness={0.1}
            metalness={0.4}
          />
        </mesh>
        <mesh position={[0, 3.22, -3.16]}>
          <boxGeometry args={[6.0, 0.065, 0.095]} />
          <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.22} />
        </mesh>

        {/* Twin Googie Boomerang Support Fins */}
        {[-2.45, 2.45].map((x) => (
          <group key={x} position={[x, 1.18, -3.55]}>
            <mesh rotation={[0.16, 0, x < 0 ? 0.14 : -0.14]}>
              <boxGeometry args={[0.24, 2.45, 0.48]} />
              <meshStandardMaterial color="#efe7d6" roughness={0.42} metalness={0.12} />
            </mesh>
            <mesh position={[0, 0, 0.24]} rotation={[0.16, 0, x < 0 ? 0.14 : -0.14]}>
              <boxGeometry args={[0.06, 2.25, 0.05]} />
              <meshStandardMaterial color="#d96342" roughness={0.38} />
            </mesh>
          </group>
        ))}

        {/* Flanking glowing architectural brass stair-accent columns */}
        {[-3.08, 3.08].map((x) => (
          <mesh key={x} position={[x, 1.25, -4.25]}>
            <cylinderGeometry args={[0.11, 0.11, 2.5, 16]} />
            <meshStandardMaterial color="#d8b25c" metalness={0.78} roughness={0.24} />
          </mesh>
        ))}

        {/* Dimensional Atomic Rocket Heritage Emblem on upper rear heritage wall */}
        <group position={[0, 3.38, -4.35]}>
          <mesh rotation={[0, 0, 0]}>
            <torusGeometry args={[0.42, 0.025, 10, 42]} />
            <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.2} />
          </mesh>
          <mesh rotation={[0.55, 0.5, -0.5]}>
            <torusGeometry args={[0.36, 0.018, 8, 36]} />
            <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.6} />
          </mesh>
          <mesh rotation={[0, 0, -0.35]}>
            <coneGeometry args={[0.11, 0.46, 12]} />
            <meshStandardMaterial color="#f46b45" metalness={0.3} roughness={0.32} />
          </mesh>
          <mesh position={[0, -0.02, 0.05]}>
            <sphereGeometry args={[0.075, 12, 12]} />
            <meshStandardMaterial
              color="#fff4d6"
              emissive="#f5c444"
              emissiveIntensity={1.5}
            />
          </mesh>
        </group>

        {/* Illuminated fascia marquee — positioned cleanly below HUD breadcrumb bar */}
        <BuildingSignage
          text="LANZAR HEADQUARTERS"
          accentColor="#f5c444"
          active
          position={[0, 2.48, -3.1]}
          width={2.45}
          height={0.42}
          showStanchions={false}
        />
      </group>

      {/* Outward-Canted Googie Curtain-Wall Mullions (right & front panoramic bays) */}
      {[1.18, 1.72, 2.26, 2.8, 3.34, 3.88, 4.42].map((angle, i) => (
        <group key={i} rotation={[0, angle, 0]}>
          <mesh position={[6.15, 2.28, 0]} rotation={[0, 0, 0.16]}>
            <boxGeometry args={[0.15, 3.5, 0.2]} />
            <meshStandardMaterial color="#efe7d6" roughness={0.42} metalness={0.14} />
          </mesh>
          <mesh position={[6.05, 1.65, 0]} rotation={[0, 0, 0.16]}>
            <boxGeometry args={[0.045, 1.55, 0.06]} />
            <meshStandardMaterial color="#d96342" roughness={0.4} />
          </mesh>
        </group>
      ))}

      {/* === COFFERED SAUCER CEILING DOME & 12-ARM ATOMIC STARBURST CHANDELIER === */}
      <CeilingRibs />
      <group scale={[1.18, 1, 0.96]}>
        <mesh position={[0, 4.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[5.1, 0.14, 10, 56]} />
          <meshStandardMaterial color="#162c44" roughness={0.42} metalness={0.35} />
        </mesh>
        <mesh position={[0, 4.38, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.95, 0.075, 10, 48]} />
          <meshStandardMaterial
            color="#fef08a"
            emissive="#f5c444"
            emissiveIntensity={1.25}
          />
        </mesh>
      </group>
      <mesh position={[0, 4.55, 0]}>
        <cylinderGeometry args={[2.1, 3.35, 0.34, 36]} />
        <meshStandardMaterial color="#10243a" roughness={0.46} metalness={0.3} />
      </mesh>
      <group ref={chandelierRef} position={[0, 3.72, 0.1]}>
        <mesh position={[0, 0.55, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.85, 8]} />
          <meshStandardMaterial color="#d8b25c" metalness={0.82} roughness={0.22} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.22, 18, 18]} />
          <meshStandardMaterial
            color="#fff6d6"
            emissive="#f5c444"
            emissiveIntensity={1.85}
            roughness={0.18}
          />
        </mesh>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => {
          const a = (i / 12) * Math.PI * 2;
          const len = i % 2 === 0 ? 0.92 : 0.62;
          const tilt = i % 2 === 0 ? Math.PI / 2 : Math.PI / 2.45;
          return (
            <group key={i} rotation={[0, a, tilt]}>
              <mesh position={[0, len / 2, 0]}>
                <cylinderGeometry args={[0.011, 0.02, len, 8]} />
                <meshStandardMaterial color="#e0bd65" metalness={0.84} roughness={0.2} />
              </mesh>
              <mesh position={[0, len + 0.02, 0]}>
                <sphereGeometry args={[i % 2 === 0 ? 0.056 : 0.042, 10, 10]} />
                <meshStandardMaterial
                  color="#fff3d1"
                  emissive={i % 2 === 0 ? '#f46b45' : '#f5c444'}
                  emissiveIntensity={1.9}
                />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* === HOSPITALITY LOUNGE & BOTANICAL PLANTERS === */}
      <MidCenturyArmchair position={[4.15, 0, -0.35]} rotation={[0, -1.95, 0]} upholstery="#d96342" />
      <MidCenturyArmchair position={[3.9, 0, 0.78]} rotation={[0, -2.55, 0]} upholstery="#1d8f8e" />
      <MidCenturyCoffeeTable position={[3.22, 0, 0.18]} includeLamp />

      <AtomicBulletPlanter position={[-4.55, 0, -0.2]} scale={1.08} />
      <AtomicBulletPlanter position={[4.65, 0, -1.85]} scale={1.0} />
      <AtomicBulletPlanter position={[-2.25, 0, 3.05]} scale={0.95} />

      {/* === 6 BESPOKE INTERACTIVE STATIONS === */}

      {/* 1. Story Archive Console (walnut & brass archival credenza under murals) */}
      {(() => {
        const obj = getObj('story-archive');
        if (!obj) return null;
        return (
          <InteractiveObject
            id={obj.id}
            position={obj.position}
            rotation={[0, 0.62, 0]}
            active={isActive(obj.id)}
            accentColor={obj.accentColor}
            hitRadius={0.92}
            hitCenterY={0.95}
            reducedMotion={reducedMotion}
            onSelect={() => onSelectObject(obj.id)}
            onHover={(h) => onHoverObject(h ? obj.id : null)}
          >
            <mesh position={[0, 0.44, 0]}>
              <boxGeometry args={[1.65, 0.88, 0.66]} />
              <meshStandardMaterial
                map={walnut.map}
                roughnessMap={walnut.roughnessMap}
                roughness={0.5}
              />
            </mesh>
            <mesh position={[0, 0.91, 0]}>
              <boxGeometry args={[1.76, 0.08, 0.76]} />
              <meshStandardMaterial color="#f5f0e6" roughness={0.34} />
            </mesh>
            {/* Brass archival drawer fronts */}
            {[-0.54, -0.18, 0.18, 0.54].map((x) => (
              <group key={x} position={[x, 0.46, 0.34]}>
                <mesh>
                  <boxGeometry args={[0.28, 0.24, 0.04]} />
                  <meshStandardMaterial color="#162c44" roughness={0.42} metalness={0.3} />
                </mesh>
                <mesh position={[0, 0, 0.028]}>
                  <boxGeometry args={[0.16, 0.032, 0.02]} />
                  <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.22} />
                </mesh>
              </group>
            ))}
            <mesh position={[0, 1.38, -0.08]} rotation={[-0.1, 0, 0]}>
              <boxGeometry args={[1.44, 0.88, 0.1]} />
              <meshStandardMaterial color="#0e2236" roughness={0.34} metalness={0.4} />
            </mesh>
            <mesh position={[0, 1.38, -0.022]} rotation={[-0.1, 0, 0]}>
              <planeGeometry args={[1.32, 0.76]} />
              <meshBasicMaterial map={textures.story} />
            </mesh>
          </InteractiveObject>
        );
      })()}

      {/* 2. Grand Reception & Field Notes Broadcast Desk */}
      {(() => {
        const obj = getObj('mission-log');
        if (!obj) return null;
        return (
          <InteractiveObject
            id={obj.id}
            position={obj.position}
            rotation={[0, 0, 0]}
            active={isActive(obj.id)}
            accentColor={obj.accentColor}
            hitRadius={1.15}
            hitCenterY={0.95}
            reducedMotion={reducedMotion}
            onSelect={() => onSelectObject(obj.id)}
            onHover={(h) => onHoverObject(h ? obj.id : null)}
          >
            {/* Sculpted walnut reception desk base with brass toe-kick */}
            <mesh position={[0, 0.08, 0]}>
              <boxGeometry args={[2.35, 0.16, 0.88]} />
              <meshStandardMaterial color="#d8b25c" metalness={0.8} roughness={0.24} />
            </mesh>
            <mesh position={[0, 0.5, 0]}>
              <boxGeometry args={[2.46, 0.72, 0.92]} />
              <meshStandardMaterial
                map={walnut.map}
                roughnessMap={walnut.roughnessMap}
                roughness={0.5}
              />
            </mesh>
            {/* Cream marble cantilevered countertop */}
            <mesh position={[0, 0.9, 0.05]}>
              <boxGeometry args={[2.68, 0.09, 1.06]} />
              <meshStandardMaterial color="#f5f0e6" roughness={0.28} metalness={0.12} />
            </mesh>
            {/* Glowing front VU meter strip */}
            <mesh position={[0, 0.58, 0.47]}>
              <boxGeometry args={[1.4, 0.08, 0.025]} />
              <meshStandardMaterial color="#0b1826" roughness={0.4} />
            </mesh>
            <mesh ref={vuBarRef} position={[0, 0.58, 0.486]}>
              <boxGeometry args={[0.85, 0.04, 0.015]} />
              <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.6} />
            </mesh>
            {/* Main transmission screen */}
            <mesh position={[0, 1.44, -0.2]}>
              <boxGeometry args={[1.68, 0.98, 0.1]} />
              <meshStandardMaterial color="#0e2236" roughness={0.32} metalness={0.42} />
            </mesh>
            <mesh position={[0, 1.44, -0.145]}>
              <planeGeometry args={[1.56, 0.86]} />
              <meshBasicMaterial map={textures.blog} />
            </mesh>
            {/* Dual spinning reel-to-reel tape decks mounted cleanly facing viewer */}
            <group position={[-0.68, 1.1, 0.25]}>
              <mesh position={[0, -0.05, -0.05]}>
                <boxGeometry args={[0.72, 0.24, 0.14]} />
                <meshStandardMaterial color="#1c2f42" metalness={0.55} roughness={0.34} />
              </mesh>
              <group position={[-0.19, 0.04, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
                <mesh ref={reelLeftRef}>
                  <cylinderGeometry args={[0.14, 0.14, 0.045, 18]} />
                  <meshStandardMaterial color="#38bdf8" metalness={0.62} roughness={0.24} />
                </mesh>
              </group>
              <group position={[0.19, 0.04, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
                <mesh ref={reelRightRef}>
                  <cylinderGeometry args={[0.14, 0.14, 0.045, 18]} />
                  <meshStandardMaterial color="#f5c444" metalness={0.65} roughness={0.24} />
                </mesh>
              </group>
              {/* Hub spindles */}
              {[-0.19, 0.19].map((rx) => (
                <mesh key={rx} position={[rx, 0.04, 0.068]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.036, 0.036, 0.02, 12]} />
                  <meshStandardMaterial color="#e6dcc8" metalness={0.7} roughness={0.25} />
                </mesh>
              ))}
            </group>
            {/* Articulated brass broadcast mic */}
            <mesh position={[0.78, 1.1, 0.22]}>
              <cylinderGeometry args={[0.016, 0.022, 0.34, 8]} />
              <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.2} />
            </mesh>
            <mesh position={[0.78, 1.3, 0.22]}>
              <sphereGeometry args={[0.06, 12, 12]} />
              <meshStandardMaterial color="#f46b45" emissive="#f46b45" emissiveIntensity={0.8} />
            </mesh>
          </InteractiveObject>
        );
      })()}

      {/* 3. Transmission & Contact Desk */}
      {(() => {
        const obj = getObj('transmission-desk');
        if (!obj) return null;
        return (
          <InteractiveObject
            id={obj.id}
            position={obj.position}
            rotation={[0, -0.68, 0]}
            active={isActive(obj.id)}
            accentColor={obj.accentColor}
            hitRadius={0.92}
            hitCenterY={0.95}
            reducedMotion={reducedMotion}
            onSelect={() => onSelectObject(obj.id)}
            onHover={(h) => onHoverObject(h ? obj.id : null)}
          >
            <mesh position={[0, 0.44, 0]}>
              <boxGeometry args={[1.48, 0.88, 0.64]} />
              <meshStandardMaterial color="#162c44" roughness={0.4} metalness={0.28} />
            </mesh>
            <mesh position={[0, 0.9, 0]}>
              <boxGeometry args={[1.58, 0.075, 0.72]} />
              <meshStandardMaterial color="#d96342" roughness={0.34} />
            </mesh>
            <mesh position={[0, 1.38, -0.08]} rotation={[-0.09, 0, 0]}>
              <boxGeometry args={[1.38, 0.84, 0.1]} />
              <meshStandardMaterial color="#0e2236" metalness={0.4} roughness={0.32} />
            </mesh>
            <mesh position={[0, 1.38, -0.025]} rotation={[-0.09, 0, 0]}>
              <planeGeometry args={[1.26, 0.72]} />
              <meshBasicMaterial map={textures.contact} />
            </mesh>
            {/* Glowing beacon handset */}
            <mesh position={[0.48, 1.02, 0.18]}>
              <cylinderGeometry args={[0.042, 0.06, 0.16, 12]} />
              <meshStandardMaterial
                color="#fef08a"
                emissive="#f46b45"
                emissiveIntensity={1.65}
              />
            </mesh>
          </InteractiveObject>
        );
      })()}

      {/* 4. Compliance Terminal (frosted glass & brass plinth) */}
      {(() => {
        const obj = getObj('compliance-terminal');
        if (!obj) return null;
        return (
          <InteractiveObject
            id={obj.id}
            position={obj.position}
            rotation={[0, -2.18, 0]}
            active={isActive(obj.id)}
            accentColor={obj.accentColor}
            hitRadius={0.82}
            hitCenterY={0.95}
            reducedMotion={reducedMotion}
            onSelect={() => onSelectObject(obj.id)}
            onHover={(h) => onHoverObject(h ? obj.id : null)}
          >
            <mesh position={[0, 0.56, 0]}>
              <boxGeometry args={[1.06, 1.12, 0.46]} />
              <meshStandardMaterial color="#f5f0e6" roughness={0.36} metalness={0.14} />
            </mesh>
            <mesh position={[0, 0.56, 0.24]}>
              <boxGeometry args={[0.88, 0.9, 0.02]} />
              <meshStandardMaterial color="#d8b25c" metalness={0.76} roughness={0.28} />
            </mesh>
            <mesh position={[0, 1.51, 0]}>
              <boxGeometry args={[1.18, 0.78, 0.12]} />
              <meshStandardMaterial color="#0e2236" roughness={0.32} metalness={0.42} />
            </mesh>
            <mesh position={[0, 1.51, 0.066]}>
              <planeGeometry args={[1.06, 0.66]} />
              <meshBasicMaterial map={textures.compliance} />
            </mesh>
          </InteractiveObject>
        );
      })()}

      {/* 5. Mina's Stepped Ambassador Welcome Dais — CharacterAnchorSlot (conceptReady=false) */}
      {(() => {
        const obj = getObj('mina-podium');
        if (!obj) return null;
        return (
          <group position={obj.position}>
            <mesh position={[0, 0.055, 0]}>
              <cylinderGeometry args={[0.88, 0.95, 0.11, 32]} />
              <meshStandardMaterial color="#efe7d6" roughness={0.42} />
            </mesh>
            <mesh position={[0, 0.112, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.88, 0.02, 8, 40]} />
              <meshStandardMaterial color="#e0bd65" metalness={0.8} roughness={0.22} />
            </mesh>
            <CharacterAnchorSlot
              characterId="mina"
              position={[0, 0.11, 0]}
              rotation={[0, 0.55, 0]}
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

      {/* 6. Sculpted Brass & Glass Googie Sky-Lift Airlock Exit */}
      {(() => {
        const obj = getObj('hq-exit');
        if (!obj) return null;
        return (
          <InteractiveObject
            id={obj.id}
            position={obj.position}
            rotation={[0, 2.18, 0]}
            active={isActive(obj.id)}
            accentColor={obj.accentColor}
            hitRadius={0.9}
            hitCenterY={1.0}
            reducedMotion={reducedMotion}
            onSelect={onExitInterior}
            onHover={(h) => onHoverObject(h ? obj.id : null)}
          >
            <mesh position={[0, 1.05, 0]}>
              <boxGeometry args={[1.48, 2.1, 0.34]} />
              <meshStandardMaterial color="#162c44" roughness={0.38} metalness={0.42} />
            </mesh>
            <mesh position={[0, 1.0, 0.175]}>
              <boxGeometry args={[0.98, 1.72, 0.04]} />
              <meshStandardMaterial
                color="#f46b45"
                emissive="#f46b45"
                emissiveIntensity={isActive(obj.id) ? 1.85 : 0.72}
                roughness={0.26}
              />
            </mesh>
            {/* Brass elevator door mullion */}
            <mesh position={[0, 1.0, 0.2]}>
              <boxGeometry args={[0.04, 1.72, 0.03]} />
              <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.22} />
            </mesh>
            {/* Floor indicator transom header */}
            <mesh position={[0, 1.98, 0.2]}>
              <boxGeometry args={[1.22, 0.14, 0.1]} />
              <meshStandardMaterial
                color="#f5c444"
                emissive="#f5c444"
                emissiveIntensity={1.25}
              />
            </mesh>
          </InteractiveObject>
        );
      })()}

      <OrbitControls
        ref={controlsRef}
        target={[0, 1.45, -1.4]}
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        minDistance={2.2}
        maxDistance={6.9}
        minPolarAngle={Math.PI * 0.16}
        maxPolarAngle={Math.PI * 0.52}
        onStart={() => tweenRef.current?.kill()}
      />
    </>
  );
}
