/*
    WebStudioInterior.tsx

    Phase 2E-2 bespoke 3D interior: LANZAR Web Studio — Open-Plan Butterfly-Roof Creative Loft.

    Design Direction: Sunlit 1955 California mid-century design studio overlooking an Atomic Age waterfront.

    Responsibilities

    - Render open-plan rectangular terrazzo loft with raised oiled-walnut showcase deck,
      acoustic vertical walnut slat wall, soaring butterfly roof with 10 instanced glue-lam
      rafters, central golden clerestory skylight, saucer pendant lamps, and panoramic
      sunlit waterfront cyclorama
    - Frame 3 backlit GalleryLightboxFrame exhibition plates (Mission Architecture,
      Custom Engineering, and Concept Blueprints)
    - Preserve all 8 interactive studio stations driven by src/config/buildings/web-studio.ts
      and live Phase 2D Blender Penny .glb character
    - Open on a wide architectural establishing shot before station zoom clicks
    - Dispose all generated CanvasTextures and loaded WebP textures cleanly on unmount
*/

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import gsap from 'gsap';
import * as THREE from 'three';
import { WEB_STUDIO_BUILDING } from '../../config/buildings/web-studio';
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

const ESTABLISHING_CAM = new THREE.Vector3(0.35, 2.28, 5.15);
const ESTABLISHING_TARGET = new THREE.Vector3(0.0, 1.38, -1.25);

// =====================================
// Props
// =====================================

interface WebStudioInteriorProps {
  activeObjectId: string | null;
  hoveredObjectId: string | null;
  reducedMotion: boolean;
  onSelectObject: (id: string) => void;
  onHoverObject: (id: string | null) => void;
  onExitInterior: () => void;
}

// =====================================
// Procedural Screen CanvasTextures
// =====================================

function createStudioScreenTexture(
  title: string,
  subtitle: string,
  lines: string[],
  accent: string
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 460;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#091423';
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

  ctx.fillStyle = '#10243a';
  ctx.fillRect(0, 0, c.width, 74);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 70, c.width, 5);

  ctx.font = '700 32px "Share Tech Mono", monospace';
  ctx.fillStyle = '#fbf7ee';
  ctx.fillText(title, 30, 47);

  ctx.font = '700 21px "Share Tech Mono", monospace';
  ctx.fillStyle = accent;
  ctx.fillText(subtitle, 30, 124);

  ctx.font = '500 25px "Space Grotesk", sans-serif';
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

// =====================================
// Instanced Architectural Helpers
// =====================================

function RearWalnutSlats({
  map,
  roughnessMap
}: {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = 36;

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const x = -5.12 + (i / (count - 1)) * 10.24;
      dummy.position.set(x, 1.44, -4.56);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <boxGeometry args={[0.11, 2.88, 0.08]} />
      <meshStandardMaterial map={map} roughnessMap={roughnessMap} roughness={0.58} metalness={0.05} />
    </instancedMesh>
  );
}

function SideStudioMullions() {
  const frameRef = useRef<THREE.InstancedMesh>(null);
  const coralRef = useRef<THREE.InstancedMesh>(null);
  const zStops = useMemo(() => [-3.9, -2.1, -0.3, 1.5, 3.3], []);

  useEffect(() => {
    const frames = frameRef.current;
    const corals = coralRef.current;
    if (!frames || !corals) return;
    const dummy = new THREE.Object3D();
    let idx = 0;
    for (const side of [-1, 1]) {
      for (const z of zStops) {
        dummy.position.set(side * 5.42, 2.25, z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        frames.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(side * 5.34, 1.75, z);
        dummy.updateMatrix();
        corals.setMatrixAt(idx, dummy.matrix);
        idx++;
      }
    }
    frames.instanceMatrix.needsUpdate = true;
    corals.instanceMatrix.needsUpdate = true;
  }, [zStops]);

  return (
    <>
      <instancedMesh ref={frameRef} args={[undefined, undefined, zStops.length * 2]}>
        <boxGeometry args={[0.12, 4.5, 0.14]} />
        <meshStandardMaterial color="#f5ede0" roughness={0.42} metalness={0.14} />
      </instancedMesh>
      <instancedMesh ref={coralRef} args={[undefined, undefined, zStops.length * 2]}>
        <boxGeometry args={[0.04, 1.9, 0.06]} />
        <meshStandardMaterial color="#f46b45" roughness={0.4} />
      </instancedMesh>
    </>
  );
}

function ButterflyRafters({
  map,
  roughnessMap
}: {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const zStops = useMemo(() => [-3.8, -1.9, 0.0, 1.9, 3.8], []);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    let idx = 0;
    for (const z of zStops) {
      // Left butterfly wing rafter
      dummy.position.set(-2.72, 4.52, z);
      dummy.rotation.set(0, 0, -0.22);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx++, dummy.matrix);

      // Right butterfly wing rafter
      dummy.position.set(2.72, 4.52, z);
      dummy.rotation.set(0, 0, 0.22);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx++, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [zStops]);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, zStops.length * 2]}>
      <boxGeometry args={[5.45, 0.18, 0.16]} />
      <meshStandardMaterial map={map} roughnessMap={roughnessMap} roughness={0.55} />
    </instancedMesh>
  );
}

// =====================================
// Component
// =====================================

export default function WebStudioInterior({
  activeObjectId,
  hoveredObjectId,
  reducedMotion,
  onSelectObject,
  onHoverObject,
  onExitInterior
}: WebStudioInteriorProps) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const modelRocketRef = useRef<THREE.Group>(null);
  const pendantPulseRef = useRef<THREE.Mesh>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const isInitialMountRef = useRef(true);
  const [skyTex, setSkyTex] = useState<THREE.Texture | null>(null);

  const objects = WEB_STUDIO_BUILDING.interior?.objects ?? [];

  // Shared procedural PBR texture sets
  const terrazzo = useMemo(() => createTerrazzoTextures(6, 5, '#1d2d3d'), []);
  const walnut = useMemo(() => createWalnutTextures(3, 2), []);
  const plaster = useMemo(() => createPlasterTextures(4, 2), []);

  // Load sunlit Atomic Age waterfront cyclorama WebP non-blockingly
  useEffect(() => {
    let active = true;
    let loaded: THREE.Texture | null = null;
    const loader = new THREE.TextureLoader();

    loader.load('/assets/textures/web-studio/web-waterfront-panorama.webp', (tex) => {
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
      capabilities: createStudioScreenTexture(
        'MISSION CAPABILITIES',
        '5 VERIFIED SERVICES // NO TEMPLATES',
        [
          '• Custom Websites ($500–$1,200+)',
          '• Web Applications ($5,000+)',
          '• Brand Identity (Custom Quote)',
          '• Hosting, Support & Technical SEO'
        ],
        '#f46b45'
      ),
      portfolio: createStudioScreenTexture(
        'ACTIVE MISSIONS',
        'BUILD IN PUBLIC // 5 VERIFIED PROJECTS',
        [
          'FLAGSHIP  lanzar.me',
          'ACT. DEV  threadline.lanzar.me',
          'BUILDING  predict.wpi.edu',
          'LIVE      stirmycoffee.com • it.lanzar.me'
        ],
        '#38bdf8'
      ),
      pricing: createStudioScreenTexture(
        'MISSION PRICING',
        'STARTING POINTS // WRITTEN QUOTES',
        [
          'Landing Page              $500',
          'Business Website        $1,200',
          'Custom Solutions        $5,000',
          'Brand Identity     Custom Quote'
        ],
        '#f5c444'
      ),
      brief: createStudioScreenTexture(
        'ESCAPE THE SAAS TRAP',
        'SERVICE BRIEF & PROJECT BUILDER',
        [
          '01  Architecture & User Journey',
          '02  Custom Brand-First UI Design',
          '03  Clean React / Static Engineering',
          '04  CWV, Accessibility & Technical SEO'
        ],
        '#14b8a6'
      ),
      meetJon: createStudioScreenTexture(
        'MEET JON SCOTT',
        'FOUNDER // HUDSON, MASSACHUSETTS',
        [
          'Veteran web designer & builder',
          'Tech • Business • Psychology • Design',
          'Zero outsourcing • Direct founder work',
          'Every pixel has a clear purpose'
        ],
        '#f5c444'
      ),
      consult: createStudioScreenTexture(
        'READY FOR LAUNCH',
        'FREE MISSION BRIEFING // CALENDLY',
        [
          'Book:  web-design-consultation',
          'Email: jon@lanzar.me',
          'Phone: (508) 571-8819',
          'Veteran Owned • No Obligation'
        ],
        '#f46b45'
      )
    };
  }, []);

  useEffect(() => {
    preloadCharacter('penny', 'hero');
  }, []);

  useEffect(() => {
    return () => {
      terrazzo.dispose();
      walnut.dispose();
      plaster.dispose();
      Object.values(textures).forEach((tex) => tex.dispose());
    };
  }, [terrazzo, walnut, plaster, textures]);

  // Wide establishing arrival shot on /web/; smooth glide on station click or deep links
  useEffect(() => {
    let rafId = 0;

    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      if (!activeObjectId || activeObjectId === 'capabilities-wall') {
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
        obj.id === 'penny-podium' ? 0.94 : 1.02,
        obj.position[2]
      );
      const endPos = new THREE.Vector3(
        THREE.MathUtils.clamp(obj.position[0] + obj.cameraOffset[0], -4.75, 4.75),
        obj.position[1] + obj.cameraOffset[1],
        THREE.MathUtils.clamp(obj.position[2] + obj.cameraOffset[2], -4.15, 4.35)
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
    if (modelRocketRef.current) {
      modelRocketRef.current.rotation.y += dt * 0.55;
      modelRocketRef.current.position.y = 1.18 + Math.sin(state.clock.elapsedTime * 2.1) * 0.04;
    }
    if (pendantPulseRef.current) {
      const mat = pendantPulseRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 1.25 + Math.sin(state.clock.elapsedTime * 1.6) * 0.2;
    }
  });

  const isActive = (id: string) => activeObjectId === id || hoveredObjectId === id;
  const getObj = (id: string) => objects.find((o) => o.id === id);

  return (
    <>
      <color attach="background" args={['#14324a']} />
      <fog attach="fog" args={['#1b3d57', 15, 34]} />

      {/* Procedural California daylight PMREM reflections (zero external HDRI fetches) */}
      <Environment resolution={64}>
        <Lightformer form="rect" intensity={1.35} position={[0, 7, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[3, 10, 1]} color="#fff1d4" />
        <Lightformer form="rect" intensity={0.95} position={[7, 3, 2]} rotation={[0, -Math.PI / 2, 0]} scale={[12, 5, 1]} color="#bfe8ff" />
        <Lightformer form="rect" intensity={0.95} position={[-7, 3, 2]} rotation={[0, Math.PI / 2, 0]} scale={[12, 5, 1]} color="#ffecc8" />
        <Lightformer form="rect" intensity={0.65} position={[0, -3, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[14, 14, 1]} color="#6b4b32" />
      </Environment>

      {/* Warm sunlit studio key + cool coastal skylight fill */}
      <ambientLight intensity={0.52} color="#fff4e2" />
      <hemisphereLight args={['#d4f0ff', '#2a3646', 0.78]} />
      <directionalLight position={[-4.5, 7.5, 5.5]} intensity={1.35} color="#fff3da" />
      <directionalLight position={[5.2, 4.0, -3.5]} intensity={0.62} color="#93e2ff" />
      <pointLight position={[0, 3.6, -0.4]} intensity={1.65} distance={16} decay={1.6} color="#fff1d4" />

      {/* Sunlit Atomic Age Waterfront Panorama Cyclorama */}
      <mesh position={[0, 3.1, 0]}>
        <cylinderGeometry args={[16.5, 16.5, 11.5, 48, 1, true]} />
        {skyTex ? (
          <meshBasicMaterial key="web-sky-loaded" map={skyTex} side={THREE.BackSide} toneMapped={false} />
        ) : (
          <meshBasicMaterial key="web-sky-loading" color="#1e4b6b" side={THREE.BackSide} />
        )}
      </mesh>

      {/* Open-Plan Rectangular Terrazzo Studio Floor (11.2 × 9.6u) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[11.2, 9.6]} />
        <meshStandardMaterial
          map={terrazzo.map}
          bumpMap={terrazzo.bumpMap}
          bumpScale={0.012}
          roughness={0.46}
          metalness={0.1}
        />
      </mesh>
      {/* Fine brushed-brass architectural draft crosshairs */}
      <mesh position={[0, 0.008, 0.35]}>
        <boxGeometry args={[9.4, 0.006, 0.025]} />
        <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.24} />
      </mesh>
      <mesh position={[0, 0.008, 0.35]}>
        <boxGeometry args={[0.025, 0.006, 7.6]} />
        <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.24} />
      </mesh>

      {/* Raised Oiled-Walnut Creative Showcase Deck (elevates rear 3 stations) */}
      <mesh position={[0, 0.04, -2.75]}>
        <boxGeometry args={[9.2, 0.08, 2.95]} />
        <meshStandardMaterial
          map={walnut.map}
          roughnessMap={walnut.roughnessMap}
          roughness={0.5}
          metalness={0.06}
        />
      </mesh>
      <mesh position={[0, 0.072, -1.27]}>
        <boxGeometry args={[9.22, 0.024, 0.032]} />
        <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.22} />
      </mesh>

      {/* Rear Acoustic Walnut Slat Feature Wall (z = -4.65) */}
      <mesh position={[0, 1.44, -4.65]}>
        <boxGeometry args={[11.2, 2.88, 0.14]} />
        <meshStandardMaterial map={plaster.map} color="#f2eadc" roughness={0.8} />
      </mesh>
      <RearWalnutSlats map={walnut.map} roughnessMap={walnut.roughnessMap} />
      {/* Brass horizontal dado trim & clerestory sill */}
      <mesh position={[0, 2.88, -4.55]}>
        <boxGeometry args={[11.2, 0.08, 0.22]} />
        <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.24} />
      </mesh>
      {/* Rear high clerestory glass band beneath butterfly roof */}
      <mesh position={[0, 3.68, -4.62]}>
        <planeGeometry args={[10.8, 1.5]} />
        <meshPhysicalMaterial color="#d4f0ff" transparent opacity={0.12} roughness={0.1} depthWrite={false} />
      </mesh>

      {/* Panoramic Left & Right Studio Window Walls (x = ±5.45) */}
      {[-5.45, 5.45].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          {/* Low cream-plaster knee wall */}
          <mesh position={[0, 0.36, 0]}>
            <boxGeometry args={[0.16, 0.72, 9.6]} />
            <meshStandardMaterial map={plaster.map} color="#f2eadc" roughness={0.78} />
          </mesh>
          {/* Oiled-walnut window sill ledge */}
          <mesh position={[0, 0.74, 0]}>
            <boxGeometry args={[0.26, 0.06, 9.6]} />
            <meshStandardMaterial map={walnut.map} roughness={0.5} />
          </mesh>
          {/* Clear panoramic window glass */}
          <mesh position={[0, 2.72, 0]}>
            <boxGeometry args={[0.04, 3.9, 9.5]} />
            <meshPhysicalMaterial
              color="#c8ecff"
              transparent
              opacity={0.09}
              roughness={0.1}
              metalness={0.08}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}
      <SideStudioMullions />

      {/* Soaring Asymmetric Butterfly Roof + Central Golden Clerestory Skylight */}
      <group>
        {/* Left butterfly wing + coral outer fascia */}
        <mesh position={[-2.9, 4.65, 0]} rotation={[0, 0, -0.22]}>
          <boxGeometry args={[5.9, 0.16, 10.2]} />
          <meshStandardMaterial color="#f2eadc" roughness={0.48} metalness={0.08} />
        </mesh>
        <mesh position={[-5.56, 5.22, 0]} rotation={[0, 0, -0.22]}>
          <boxGeometry args={[0.24, 0.28, 10.25]} />
          <meshStandardMaterial color="#f46b45" roughness={0.36} />
        </mesh>

        {/* Right butterfly wing + retro teal outer fascia */}
        <mesh position={[2.9, 4.65, 0]} rotation={[0, 0, 0.22]}>
          <boxGeometry args={[5.9, 0.16, 10.2]} />
          <meshStandardMaterial color="#f2eadc" roughness={0.48} metalness={0.08} />
        </mesh>
        <mesh position={[5.56, 5.22, 0]} rotation={[0, 0, 0.22]}>
          <boxGeometry args={[0.24, 0.28, 10.25]} />
          <meshStandardMaterial color="#14b8a6" roughness={0.36} />
        </mesh>

        {/* Central golden clerestory skylight valley beam */}
        <mesh position={[0, 4.02, 0]}>
          <boxGeometry args={[0.52, 0.18, 9.8]} />
          <meshStandardMaterial
            color="#fff3cf"
            emissive="#f5c444"
            emissiveIntensity={1.05}
            roughness={0.28}
          />
        </mesh>
        {/* 10 Instanced oiled-walnut glue-lam rafters */}
        <ButterflyRafters map={walnut.map} roughnessMap={walnut.roughnessMap} />

        {/* Two sculpted cream-enamel & brass saucer pendant lamps (high clear of sightlines) */}
        {[-2.1, 2.1].map((x, idx) => (
          <group key={x} position={[x, 3.32, -0.8]}>
            <mesh position={[0, 0.56, 0]}>
              <cylinderGeometry args={[0.014, 0.014, 1.12, 8]} />
              <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.22} />
            </mesh>
            <mesh>
              <cylinderGeometry args={[0.16, 0.44, 0.13, 24]} />
              <meshStandardMaterial color="#fbf7ee" roughness={0.32} metalness={0.18} />
            </mesh>
            <mesh ref={idx === 0 ? pendantPulseRef : undefined} position={[0, -0.065, 0]}>
              <sphereGeometry args={[0.11, 14, 14]} />
              <meshStandardMaterial color="#fef08a" emissive="#f5c444" emissiveIntensity={1.3} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Overhead Marquee Signage tuned clear of desktop & tablet top nav */}
      <BuildingSignage
        text="LANZAR WEB STUDIO"
        accentColor="#f46b45"
        active
        position={[0, 2.72, -4.32]}
        width={2.55}
        height={0.46}
        showStanchions={false}
      />

      {/* 3 Backlit Museum Exhibition Plates (Zero ATOM text) */}
      <GalleryLightboxFrame
        imageUrl="/assets/textures/web-studio/web-mission-roadmap.webp"
        caption="MISSION ARCHITECTURE"
        width={1.22}
        height={1.22}
        position={[-3.82, 2.02, -4.46]}
        rotation={[0, 0, 0]}
        accentColor="#f5c444"
      />
      <GalleryLightboxFrame
        imageUrl="/assets/textures/web-studio/web-custom-engineering.webp"
        caption="CUSTOM ENGINEERING"
        width={1.22}
        height={1.22}
        position={[3.82, 2.02, -4.46]}
        rotation={[0, 0, 0]}
        accentColor="#14b8a6"
      />
      <GalleryLightboxFrame
        imageUrl="/assets/textures/web-studio/web-concept-blueprint.webp"
        caption="CONCEPT BLUEPRINTS"
        width={1.82}
        height={1.02}
        position={[-5.26, 2.02, -0.6]}
        rotation={[0, Math.PI / 2, 0]}
        accentColor="#f46b45"
      />

      {/* 1. Capabilities Wall (Walnut Credenza + Tactile Swatches on Raised Deck) */}
      {(() => {
        const obj = getObj('capabilities-wall');
        if (!obj) return null;
        return (
          <InteractiveObject
            id={obj.id}
            position={[obj.position[0], 0.08, obj.position[2]]}
            rotation={[0, 0.42, 0]}
            active={isActive(obj.id)}
            accentColor={obj.accentColor}
            reducedMotion={reducedMotion}
            onSelect={() => onSelectObject(obj.id)}
            onHover={(h) => onHoverObject(h ? obj.id : null)}
          >
            <mesh position={[0, 0.5, 0]}>
              <boxGeometry args={[1.68, 1.0, 0.48]} />
              <meshStandardMaterial
                map={walnut.map}
                roughnessMap={walnut.roughnessMap}
                roughness={0.54}
              />
            </mesh>
            <mesh position={[0, 1.02, 0]}>
              <boxGeometry args={[1.78, 0.07, 0.56]} />
              <meshStandardMaterial color="#f46b45" roughness={0.36} />
            </mesh>
            {/* Rear brass display struts (strictly behind screen) */}
            {[-0.55, 0.55].map((sx) => (
              <mesh key={sx} position={[sx, 1.24, -0.22]}>
                <cylinderGeometry args={[0.026, 0.032, 0.46, 10]} />
                <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.24} />
              </mesh>
            ))}
            <mesh position={[0, 1.56, -0.06]} rotation={[-0.08, 0, 0]}>
              <boxGeometry args={[1.66, 0.96, 0.1]} />
              <meshStandardMaterial color="#0f1f30" roughness={0.34} />
            </mesh>
            <mesh position={[0, 1.56, -0.002]} rotation={[-0.08, 0, 0]}>
              <planeGeometry args={[1.52, 0.86]} />
              <meshBasicMaterial map={textures.capabilities} toneMapped={false} />
            </mesh>
            {/* Physical 5-color tactile swatch rail */}
            <mesh position={[0, 0.62, 0.255]}>
              <boxGeometry args={[1.4, 0.025, 0.03]} />
              <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.22} />
            </mesh>
            {[-0.56, -0.28, 0, 0.28, 0.56].map((x, idx) => (
              <mesh key={x} position={[x, 0.62, 0.275]}>
                <boxGeometry args={[0.2, 0.19, 0.04]} />
                <meshStandardMaterial
                  color={['#f46b45', '#38bdf8', '#f5c444', '#14b8a6', '#5eead4'][idx]}
                  emissive={['#f46b45', '#38bdf8', '#f5c444', '#14b8a6', '#14b8a6'][idx]}
                  emissiveIntensity={isActive(obj.id) ? 1.15 : 0.48}
                  roughness={0.32}
                />
              </mesh>
            ))}
          </InteractiveObject>
        );
      })()}

      {/* 2. Active Missions / Portfolio Gallery (Cream Exhibition Pedestal + Rocket Sculpture) */}
      {(() => {
        const obj = getObj('portfolio-gallery');
        if (!obj) return null;
        return (
          <InteractiveObject
            id={obj.id}
            position={[obj.position[0], 0.08, obj.position[2]]}
            rotation={[0, 0, 0]}
            active={isActive(obj.id)}
            accentColor={obj.accentColor}
            reducedMotion={reducedMotion}
            onSelect={() => onSelectObject(obj.id)}
            onHover={(h) => onHoverObject(h ? obj.id : null)}
          >
            <mesh position={[0, 0.44, 0]}>
              <boxGeometry args={[2.08, 0.88, 0.74]} />
              <meshStandardMaterial color="#f5ede0" roughness={0.42} />
            </mesh>
            <mesh position={[0, 0.1, 0]}>
              <boxGeometry args={[2.12, 0.16, 0.78]} />
              <meshStandardMaterial map={walnut.map} roughness={0.55} />
            </mesh>
            <mesh position={[0, 0.9, 0]}>
              <boxGeometry args={[2.2, 0.07, 0.82]} />
              <meshStandardMaterial color="#162c44" metalness={0.38} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.938, 0.415]}>
              <boxGeometry args={[2.2, 0.02, 0.02]} />
              <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.22} />
            </mesh>
            {/* Beveled main showcase monitor */}
            <mesh position={[-0.08, 1.46, -0.18]}>
              <boxGeometry args={[1.72, 1.0, 0.1]} />
              <meshStandardMaterial color="#0f1f30" roughness={0.34} />
            </mesh>
            <mesh position={[-0.08, 1.46, -0.122]}>
              <planeGeometry args={[1.58, 0.88]} />
              <meshBasicMaterial map={textures.portfolio} toneMapped={false} />
            </mesh>
            {/* 3 angled miniature showcase plates along the bench front */}
            {[-0.65, -0.22, 0.22].map((cx, idx) => (
              <mesh key={cx} position={[cx, 0.985, 0.16]} rotation={[-0.55, 0, 0]}>
                <boxGeometry args={[0.3, 0.18, 0.02]} />
                <meshStandardMaterial
                  color={['#38bdf8', '#14b8a6', '#f46b45'][idx]}
                  roughness={0.36}
                  metalness={0.22}
                />
              </mesh>
            ))}
            {/* Rotating miniature Atomic Age rocket sculpture on brass turntable */}
            <mesh position={[0.78, 0.955, 0.18]}>
              <cylinderGeometry args={[0.16, 0.18, 0.04, 20]} />
              <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.22} />
            </mesh>
            <group ref={modelRocketRef} position={[0.78, 1.18, 0.18]}>
              <mesh>
                <cylinderGeometry args={[0.045, 0.068, 0.28, 12]} />
                <meshStandardMaterial color="#fbf7ee" metalness={0.45} roughness={0.28} />
              </mesh>
              <mesh position={[0, 0.18, 0]}>
                <coneGeometry args={[0.045, 0.12, 12]} />
                <meshStandardMaterial color="#f46b45" emissive="#f46b45" emissiveIntensity={0.65} />
              </mesh>
              {[0, 1, 2].map((f) => (
                <mesh
                  key={f}
                  position={[
                    Math.cos((f * Math.PI * 2) / 3) * 0.07,
                    -0.1,
                    Math.sin((f * Math.PI * 2) / 3) * 0.07
                  ]}
                  rotation={[0, -(f * Math.PI * 2) / 3, 0]}
                >
                  <boxGeometry args={[0.06, 0.1, 0.015]} />
                  <meshStandardMaterial color="#f46b45" roughness={0.4} />
                </mesh>
              ))}
            </group>
          </InteractiveObject>
        );
      })()}

      {/* 3. Pricing Console (Walnut & Gold Estimating Desk on Raised Deck) */}
      {(() => {
        const obj = getObj('pricing-console');
        if (!obj) return null;
        return (
          <InteractiveObject
            id={obj.id}
            position={[obj.position[0], 0.08, obj.position[2]]}
            rotation={[0, -0.44, 0]}
            active={isActive(obj.id)}
            accentColor={obj.accentColor}
            reducedMotion={reducedMotion}
            onSelect={() => onSelectObject(obj.id)}
            onHover={(h) => onHoverObject(h ? obj.id : null)}
          >
            <mesh position={[0, 0.44, 0]}>
              <boxGeometry args={[1.56, 0.88, 0.62]} />
              <meshStandardMaterial
                map={walnut.map}
                roughnessMap={walnut.roughnessMap}
                roughness={0.54}
              />
            </mesh>
            <mesh position={[0, 0.9, 0.04]} rotation={[0.08, 0, 0]}>
              <boxGeometry args={[1.66, 0.08, 0.72]} />
              <meshStandardMaterial color="#f5ede0" roughness={0.38} />
            </mesh>
            <mesh position={[0, 0.9, 0.405]}>
              <boxGeometry args={[1.68, 0.025, 0.026]} />
              <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.22} />
            </mesh>
            <mesh position={[0, 1.42, -0.08]} rotation={[-0.1, 0, 0]}>
              <boxGeometry args={[1.48, 0.88, 0.1]} />
              <meshStandardMaterial color="#0f1f30" />
            </mesh>
            <mesh position={[0, 1.42, -0.024]} rotation={[-0.1, 0, 0]}>
              <planeGeometry args={[1.36, 0.78]} />
              <meshBasicMaterial map={textures.pricing} toneMapped={false} />
            </mesh>
            {/* 4 anodized enamel & brass flat-rate selector dials */}
            {[-0.48, -0.16, 0.16, 0.48].map((x, idx) => (
              <group key={x} position={[x, 0.985, 0.22]}>
                <mesh>
                  <cylinderGeometry args={[0.068, 0.074, 0.065, 16]} />
                  <meshStandardMaterial
                    color={['#f46b45', '#f5c444', '#38bdf8', '#14b8a6'][idx]}
                    metalness={0.42}
                    roughness={0.28}
                  />
                </mesh>
                <mesh position={[0, 0.036, 0]}>
                  <cylinderGeometry args={[0.038, 0.038, 0.015, 14]} />
                  <meshStandardMaterial color="#e0bd65" metalness={0.85} roughness={0.2} />
                </mesh>
              </group>
            ))}
          </InteractiveObject>
        );
      })()}

      {/* 4. Service Brief Drafting Table ("Escape the SaaS Trap") */}
      {(() => {
        const obj = getObj('service-brief-desk');
        if (!obj) return null;
        return (
          <InteractiveObject
            id={obj.id}
            position={obj.position}
            rotation={[0, 1.25, 0]}
            active={isActive(obj.id)}
            accentColor={obj.accentColor}
            reducedMotion={reducedMotion}
            onSelect={() => onSelectObject(obj.id)}
            onHover={(h) => onHoverObject(h ? obj.id : null)}
          >
            {/* Sculpted oiled-walnut A-frame legs */}
            {[-0.56, 0.56].map((x) => (
              <group key={x} position={[x, 0.42, 0]}>
                <mesh>
                  <boxGeometry args={[0.09, 0.84, 0.54]} />
                  <meshStandardMaterial map={walnut.map} roughness={0.55} />
                </mesh>
                <mesh position={[0, -0.38, 0]}>
                  <boxGeometry args={[0.11, 0.08, 0.62]} />
                  <meshStandardMaterial color="#e0bd65" metalness={0.8} roughness={0.24} />
                </mesh>
              </group>
            ))}
            <mesh position={[0, 0.9, 0]} rotation={[0.22, 0, 0]}>
              <boxGeometry args={[1.52, 0.08, 0.88]} />
              <meshStandardMaterial color="#f5ede0" roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.96, 0]} rotation={[-Math.PI / 2 + 0.22, 0, 0]}>
              <planeGeometry args={[1.38, 0.74]} />
              <meshBasicMaterial map={textures.brief} toneMapped={false} />
            </mesh>
            {/* Brass parallel ruler bar */}
            <mesh position={[0, 0.955, 0.34]} rotation={[0.22, 0, 0]}>
              <boxGeometry args={[1.46, 0.02, 0.04]} />
              <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.22} />
            </mesh>
            {/* Rolled blueprint cylinders */}
            <mesh position={[-0.52, 0.56, 0.14]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.048, 0.048, 0.52, 12]} />
              <meshStandardMaterial color="#fbf7ee" roughness={0.48} />
            </mesh>
            {/* Soft teal studio lamp globe */}
            <mesh position={[0.48, 1.18, -0.3]}>
              <sphereGeometry args={[0.072, 12, 12]} />
              <meshStandardMaterial color="#5eead4" emissive="#14b8a6" emissiveIntensity={1.4} />
            </mesh>
          </InteractiveObject>
        );
      })()}

      {/* 5. Meet Jon Workbench */}
      {(() => {
        const obj = getObj('meet-jon-bench');
        if (!obj) return null;
        return (
          <InteractiveObject
            id={obj.id}
            position={obj.position}
            rotation={[0, -1.25, 0]}
            active={isActive(obj.id)}
            accentColor={obj.accentColor}
            reducedMotion={reducedMotion}
            onSelect={() => onSelectObject(obj.id)}
            onHover={(h) => onHoverObject(h ? obj.id : null)}
          >
            <mesh position={[0, 0.42, 0]}>
              <boxGeometry args={[1.42, 0.84, 0.64]} />
              <meshStandardMaterial
                map={walnut.map}
                roughnessMap={walnut.roughnessMap}
                roughness={0.55}
              />
            </mesh>
            <mesh position={[0, 0.86, 0]}>
              <boxGeometry args={[1.5, 0.06, 0.7]} />
              <meshStandardMaterial color="#f5ede0" roughness={0.4} />
            </mesh>
            <mesh position={[0, 1.32, -0.08]}>
              <boxGeometry args={[1.28, 0.8, 0.1]} />
              <meshStandardMaterial color="#0f1f30" />
            </mesh>
            <mesh position={[0, 1.32, -0.024]}>
              <planeGeometry args={[1.18, 0.7]} />
              <meshBasicMaterial map={textures.meetJon} toneMapped={false} />
            </mesh>
            {/* Studio coral coffee mug & stacked design notebooks */}
            <mesh position={[0.5, 0.96, 0.16]}>
              <cylinderGeometry args={[0.055, 0.05, 0.12, 12]} />
              <meshStandardMaterial color="#f46b45" roughness={0.38} />
            </mesh>
            <mesh position={[-0.48, 0.915, 0.16]} rotation={[0, 0.14, 0]}>
              <boxGeometry args={[0.26, 0.045, 0.34]} />
              <meshStandardMaterial color="#1d4d6e" roughness={0.7} />
            </mesh>
          </InteractiveObject>
        );
      })()}

      {/* 6. Consultation Terminal + Warm Hospitality Lounge Corner */}
      {(() => {
        const obj = getObj('consultation-terminal');
        if (!obj) return null;
        return (
          <InteractiveObject
            id={obj.id}
            position={obj.position}
            rotation={[0, -2.28, 0]}
            active={isActive(obj.id)}
            accentColor={obj.accentColor}
            reducedMotion={reducedMotion}
            onSelect={() => onSelectObject(obj.id)}
            onHover={(h) => onHoverObject(h ? obj.id : null)}
          >
            <mesh position={[0, 0.5, 0]}>
              <boxGeometry args={[1.14, 1.0, 0.54]} />
              <meshStandardMaterial
                map={walnut.map}
                roughnessMap={walnut.roughnessMap}
                roughness={0.54}
              />
            </mesh>
            <mesh position={[0, 1.01, 0.02]}>
              <boxGeometry args={[1.22, 0.06, 0.6]} />
              <meshStandardMaterial color="#f5ede0" roughness={0.38} />
            </mesh>
            <mesh position={[0, 1.32, -0.04]} rotation={[-0.1, 0, 0]}>
              <boxGeometry args={[1.2, 0.76, 0.1]} />
              <meshStandardMaterial color="#0f1f30" />
            </mesh>
            <mesh position={[0, 1.32, 0.018]} rotation={[-0.1, 0, 0]}>
              <planeGeometry args={[1.08, 0.64]} />
              <meshBasicMaterial map={textures.consult} toneMapped={false} />
            </mesh>
            {/* Glowing coral launch button */}
            <mesh position={[0, 1.07, 0.18]}>
              <cylinderGeometry args={[0.085, 0.095, 0.06, 16]} />
              <meshStandardMaterial
                color="#f46b45"
                emissive="#f46b45"
                emissiveIntensity={isActive(obj.id) ? 2.2 : 1.05}
              />
            </mesh>

            {/* Paired mid-century lounge armchair, coffee table & bullet planter */}
            <MidCenturyArmchair
              position={[-1.18, 0, -0.18]}
              rotation={[0, 0.85, 0]}
              upholstery="#d96342"
            />
            <MidCenturyCoffeeTable position={[-0.95, 0, -1.05]} includeLamp />
            <AtomicBulletPlanter position={[0.92, 0, 0.25]} scale={0.92} />
          </InteractiveObject>
        );
      })()}

      {/* 7. Penny's Stepped Creative Studio Dais — Live 3D CharacterAnchorSlot */}
      {(() => {
        const obj = getObj('penny-podium');
        if (!obj) return null;
        return (
          <group position={obj.position}>
            <mesh position={[0, 0.055, 0]}>
              <cylinderGeometry args={[0.88, 0.95, 0.11, 36]} />
              <meshStandardMaterial color="#f5ede0" roughness={0.4} metalness={0.08} />
            </mesh>
            <mesh position={[0, 0.112, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.88, 0.02, 10, 44]} />
              <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.22} />
            </mesh>
            <mesh position={[0, 0.114, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.68, 0.014, 8, 36]} />
              <meshStandardMaterial color="#f46b45" emissive="#f46b45" emissiveIntensity={1.05} />
            </mesh>
            <CharacterAnchorSlot
              characterId="penny"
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

      {/* 8. Courtyard Glass Portal Exit */}
      {(() => {
        const obj = getObj('studio-exit');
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
              <meshStandardMaterial color="#162c44" roughness={0.38} metalness={0.35} />
            </mesh>
            <mesh position={[0, 1.1, 0.08]}>
              <boxGeometry args={[1.32, 2.04, 0.1]} />
              <meshStandardMaterial color="#f5ede0" roughness={0.4} />
            </mesh>
            <mesh position={[0, 1.06, 0.145]}>
              <planeGeometry args={[1.08, 1.84]} />
              <meshStandardMaterial
                color="#5eead4"
                emissive="#14b8a6"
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
              accentColor="#14b8a6"
              active={isActive(obj.id)}
              position={[0, 2.4, 0.12]}
              width={0.94}
              height={0.28}
              showStanchions={false}
            />
          </InteractiveObject>
        );
      })()}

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
