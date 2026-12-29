/*
    PythosLabInterior.tsx

    Phase 2E-1 bespoke 3D interior: PYTHOS Observatory — Tiered Astronomical Rotunda.

    Design Direction: 1955 Palomar Observatory reimagined for 2075.

    Responsibilities

    - Render stepped midnight-indigo terrazzo rotunda with raised brass-rimmed gallery walkway,
      curved oiled-walnut wainscoting, 12 instanced dome ribs, twin shutter arches flanking an open
      stargazing slit, suspended rotating brass armillary sphere, and Atomic Age sky cyclorama
    - Frame two backlit GalleryLightboxFrame museum murals (The Pythos Oracle & Atomic Cosmology)
    - Preserve all 6 interactive stations driven by src/config/buildings/pythos.ts and live
      Phase 2C Blender Pythos hero .glb character
    - Open on a wide architectural establishing shot before station zoom clicks
    - Dispose all generated CanvasTextures and loaded WebP textures cleanly on unmount
*/

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import gsap from 'gsap';
import * as THREE from 'three';
import { PYTHOS_BUILDING } from '../../config/buildings/pythos';
import { InteractiveObject } from './InteractiveObject';
import { LanzarCharacter, preloadCharacter } from '../characters/LanzarCharacter';
import { BuildingSignage } from '../buildings/BuildingSignage';
import {
  createPlasterTextures,
  createTerrazzoTextures,
  createWalnutTextures
} from './shared/atomicMaterials';
import { GalleryLightboxFrame } from './shared/GalleryLightboxFrame';
import { AtomicBulletPlanter, MidCenturyArmchair } from './shared/AtomicFurniture';

// =====================================
// Constants & Establishing Framing
// =====================================

const ESTABLISHING_CAM = new THREE.Vector3(0.42, 2.38, 5.25);
const ESTABLISHING_TARGET = new THREE.Vector3(0.0, 1.38, -0.85);

// =====================================
// Props
// =====================================

interface PythosLabInteriorProps {
  activeObjectId: string | null;
  hoveredObjectId: string | null;
  reducedMotion: boolean;
  onSelectObject: (id: string) => void;
  onHoverObject: (id: string | null) => void;
  onExitInterior: () => void;
}

// =====================================
// Procedural Screen & Chalkboard Textures
// =====================================

function createTerminalTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 460;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#07111e';
  ctx.fillRect(0, 0, c.width, c.height);

  // Subtle instrument grid
  ctx.strokeStyle = 'rgba(20, 184, 166, 0.16)';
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

  // Header bar
  ctx.fillStyle = '#0e293d';
  ctx.fillRect(0, 0, c.width, 62);
  ctx.fillStyle = '#14b8a6';
  ctx.fillRect(0, 58, c.width, 4);
  ctx.font = '700 30px "Share Tech Mono", monospace';
  ctx.fillStyle = '#fbf7ee';
  ctx.fillText('PYTHOS ORACLE v2.1.0  //  READY', 28, 39);

  // Plotted damped harmonic curve
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 5;
  ctx.beginPath();
  for (let x = 40; x < c.width - 40; x += 4) {
    const t = (x - 40) / (c.width - 80);
    const y = 240 - Math.sin(t * Math.PI * 5) * Math.exp(-t * 1.1) * 110;
    if (x === 40) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Secondary coral parabola
  ctx.strokeStyle = '#f46b45';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 60; x < c.width - 60; x += 6) {
    const u = (x - c.width / 2) / 260;
    const y = 320 - u * u * 120;
    if (x === 60) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Status footer
  ctx.fillStyle = '#14b8a6';
  ctx.font = '700 22px "Share Tech Mono", monospace';
  ctx.fillText('$0 SPEND GUARDRAIL: ACTIVE', 32, 412);
  ctx.fillStyle = '#f5c444';
  ctx.fillText('LAUNCH: pythos.lanzar.me', 415, 412);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createEquationTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 480;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#0c1f2e';
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.strokeStyle = 'rgba(245, 196, 68, 0.55)';
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, c.width - 36, c.height - 36);

  ctx.font = '700 28px "Share Tech Mono", monospace';
  ctx.fillStyle = '#14b8a6';
  ctx.fillText('MATHEMATICS & PHYSICS BOARD', 48, 72);

  ctx.fillStyle = '#fbf7ee';
  ctx.font = '600 44px "Space Grotesk", sans-serif';
  ctx.fillText('e^(iπ) + 1 = 0', 54, 152);
  ctx.fillStyle = '#f5c444';
  ctx.fillText('E = mc²', 460, 152);

  ctx.fillStyle = '#7dd3fc';
  ctx.font = '600 38px "Space Grotesk", sans-serif';
  ctx.fillText('∇ · E = ρ / ε₀', 54, 244);
  ctx.fillStyle = '#fbf7ee';
  ctx.fillText('∫ f(x) dx = F(x) + C', 360, 244);

  ctx.fillStyle = '#ff9878';
  ctx.fillText('F = G·m₁m₂ / r²', 54, 336);
  ctx.fillStyle = '#5eead4';
  ctx.fillText('Δx · Δp ≥ ħ / 2', 410, 336);

  ctx.fillStyle = 'rgba(251, 247, 238, 0.68)';
  ctx.font = '500 22px "Share Tech Mono", monospace';
  ctx.fillText('CLICK TO INSPECT CAPABILITIES', 208, 422);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// =====================================
// Instanced Brass Compass Ticks (Floor)
// =====================================

function CelestialCompassTicks() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = 36;

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const major = i % 3 === 0;
      const r = major ? 4.46 : 4.52;
      dummy.position.set(Math.sin(a) * r, 0.015, Math.cos(a) * r);
      dummy.rotation.set(0, a, 0);
      dummy.scale.set(major ? 1.5 : 0.85, 1, major ? 1.65 : 0.9);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <boxGeometry args={[0.028, 0.008, 0.16]} />
      <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.24} />
    </instancedMesh>
  );
}

// =====================================
// Instanced Observatory Dome Structural Ribs (12)
// =====================================

function ObservatoryDomeRibs() {
  const ribRef = useRef<THREE.InstancedMesh>(null);
  const pilasterRef = useRef<THREE.InstancedMesh>(null);
  const count = 12;

  useEffect(() => {
    const ribs = ribRef.current;
    const pilasters = pilasterRef.current;
    if (!ribs || !pilasters) return;
    const dummy = new THREE.Object3D();

    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.PI / count;
      // Lower walnut structural pilasters against curved wall
      dummy.position.set(Math.sin(a) * 5.96, 1.85, Math.cos(a) * 5.96);
      dummy.rotation.set(0, a, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      pilasters.setMatrixAt(i, dummy.matrix);

      // Sloped steel-and-cream dome ribs converging toward oculus ring
      dummy.position.set(Math.sin(a) * 4.25, 4.46, Math.cos(a) * 4.25);
      dummy.rotation.set(0, a, 0);
      dummy.rotateX(Math.PI / 2 - 0.56);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      ribs.setMatrixAt(i, dummy.matrix);
    }
    ribs.instanceMatrix.needsUpdate = true;
    pilasters.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <>
      <instancedMesh ref={pilasterRef} args={[undefined, undefined, count]}>
        <boxGeometry args={[0.16, 3.65, 0.16]} />
        <meshStandardMaterial color="#f0e7d6" roughness={0.44} metalness={0.14} />
      </instancedMesh>
      <instancedMesh ref={ribRef} args={[undefined, undefined, count]}>
        <boxGeometry args={[0.13, 3.9, 0.14]} />
        <meshStandardMaterial color="#e8decb" roughness={0.42} metalness={0.2} />
      </instancedMesh>
    </>
  );
}

// =====================================
// Suspended Brass Armillary Sphere Centerpiece
// =====================================

function SuspendedArmillary({ reducedMotion }: { reducedMotion: boolean }) {
  const outerRef = useRef<THREE.Mesh>(null);
  const midRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    if (outerRef.current) outerRef.current.rotation.y += dt * 0.22;
    if (midRef.current) {
      midRef.current.rotation.x += dt * 0.28;
      midRef.current.rotation.z += dt * 0.14;
    }
    if (innerRef.current) innerRef.current.rotation.y -= dt * 0.35;
  });

  return (
    <group position={[0, 4.28, -0.45]}>
      {/* Vertical suspension rod to oculus bridge */}
      <mesh position={[0, 0.85, 0]}>
        <cylinderGeometry args={[0.018, 0.018, 1.35, 10]} />
        <meshStandardMaterial color="#d8b25c" metalness={0.82} roughness={0.22} />
      </mesh>
      <mesh ref={outerRef} rotation={[0.25, 0.4, 0]}>
        <torusGeometry args={[0.62, 0.022, 10, 48]} />
        <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.22} />
      </mesh>
      <mesh ref={midRef} rotation={[0.85, 0, 0.45]}>
        <torusGeometry args={[0.48, 0.018, 10, 40]} />
        <meshStandardMaterial color="#5eead4" emissive="#14b8a6" emissiveIntensity={0.75} metalness={0.5} roughness={0.26} />
      </mesh>
      <mesh ref={innerRef} rotation={[Math.PI / 2, 0.35, 0]}>
        <torusGeometry args={[0.32, 0.016, 8, 32]} />
        <meshStandardMaterial color="#f5c444" metalness={0.85} roughness={0.2} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.11, 18, 16]} />
        <meshStandardMaterial color="#fff3cf" emissive="#f5c444" emissiveIntensity={1.6} roughness={0.2} />
      </mesh>
    </group>
  );
}

// =====================================
// Upgraded 3-Ring Brass Orrery (Physics Station)
// =====================================

function BrassOrrery({ reducedMotion }: { reducedMotion: boolean }) {
  const ring1Ref = useRef<THREE.Group>(null);
  const ring2Ref = useRef<THREE.Group>(null);
  const ring3Ref = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    if (ring1Ref.current) ring1Ref.current.rotation.y += dt * 0.85;
    if (ring2Ref.current) ring2Ref.current.rotation.y -= dt * 0.52;
    if (ring3Ref.current) ring3Ref.current.rotation.y += dt * 0.3;
  });

  return (
    <group position={[0, 1.06, 0]}>
      {/* Outer stationary brass meridian ring */}
      <mesh rotation={[0, 0.35, 0]}>
        <torusGeometry args={[0.56, 0.012, 8, 44]} />
        <meshStandardMaterial color="#d8b25c" metalness={0.82} roughness={0.24} />
      </mesh>
      {/* Glowing solar core */}
      <mesh>
        <sphereGeometry args={[0.115, 18, 16]} />
        <meshStandardMaterial color="#fde68a" emissive="#f5c444" emissiveIntensity={1.85} roughness={0.2} />
      </mesh>
      {/* Inner orbit + teal planet */}
      <group ref={ring1Ref} rotation={[0.25, 0, 0.15]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.29, 0.01, 8, 32]} />
          <meshStandardMaterial color="#e0bd65" metalness={0.78} roughness={0.24} />
        </mesh>
        <mesh position={[0.29, 0, 0]}>
          <sphereGeometry args={[0.048, 12, 12]} />
          <meshStandardMaterial color="#14b8a6" emissive="#14b8a6" emissiveIntensity={0.48} roughness={0.35} />
        </mesh>
      </group>
      {/* Mid orbit + sapphire moon */}
      <group ref={ring2Ref} rotation={[-0.22, 0.5, -0.18]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.45, 0.01, 8, 38]} />
          <meshStandardMaterial color="#38bdf8" metalness={0.55} roughness={0.28} />
        </mesh>
        <group position={[-0.45, 0, 0]}>
          <mesh>
            <sphereGeometry args={[0.064, 14, 14]} />
            <meshStandardMaterial color="#f46b45" roughness={0.36} />
          </mesh>
          <mesh rotation={[Math.PI / 2.6, 0.3, 0]}>
            <torusGeometry args={[0.105, 0.008, 6, 22]} />
            <meshStandardMaterial color="#f5c444" metalness={0.8} roughness={0.22} />
          </mesh>
        </group>
      </group>
      {/* Outer delicate astrolabe arc */}
      <group ref={ring3Ref} rotation={[0.16, -0.35, -0.1]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.53, 0.007, 6, 40]} />
          <meshStandardMaterial color="#5eead4" emissive="#14b8a6" emissiveIntensity={0.4} />
        </mesh>
      </group>
    </group>
  );
}

// =====================================
// Main Interior Component (Default Export for React.lazy)
// =====================================

export default function PythosLabInterior({
  activeObjectId,
  hoveredObjectId,
  reducedMotion,
  onSelectObject,
  onHoverObject,
  onExitInterior
}: PythosLabInteriorProps) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const isInitialMountRef = useRef(true);
  const [skyTex, setSkyTex] = useState<THREE.Texture | null>(null);

  const objects = PYTHOS_BUILDING.interior!.objects;
  const getObj = (id: string) => objects.find((o) => o.id === id)!;

  // Shared procedural PBR texture sets
  const terrazzo = useMemo(() => createTerrazzoTextures(7, 7, '#0f1f31'), []);
  const walnut = useMemo(() => createWalnutTextures(4, 2), []);
  const plaster = useMemo(() => createPlasterTextures(4, 2), []);

  const terminalTex = useMemo(() => createTerminalTexture(), []);
  const equationTex = useMemo(() => createEquationTexture(), []);

  useEffect(() => {
    preloadCharacter('pythos', 'hero');
  }, []);

  // Load curved astronomical sky cyclorama WebP non-blockingly
  useEffect(() => {
    let active = true;
    let loaded: THREE.Texture | null = null;
    const loader = new THREE.TextureLoader();

    loader.load('/assets/textures/pythos/pythos-observatory-sky.webp', (tex) => {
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

  useEffect(() => {
    return () => {
      terrazzo.dispose();
      walnut.dispose();
      plaster.dispose();
      terminalTex.dispose();
      equationTex.dispose();
    };
  }, [terrazzo, walnut, plaster, terminalTex, equationTex]);

  // Deterministic starfield floating beyond the open dome slit
  const domeStars = useMemo(() => {
    const arr = new Float32Array(280 * 3);
    let s = 42077;
    const rand = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
    for (let i = 0; i < 280; i++) {
      const r = 12.5 + rand() * 8.5;
      const theta = rand() * Math.PI * 2;
      const phi = rand() * Math.PI * 0.42;
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = 2.8 + r * Math.cos(phi);
      arr[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    return arr;
  }, []);

  // Wide establishing arrival shot on /pythos/; smooth GSAP glide on station selection or deep links
  useEffect(() => {
    let rafId = 0;

    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      if (!activeObjectId || activeObjectId === 'pythos-character') {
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

    const startGlide = () => {
      const controls = controlsRef.current;
      if (!controls) {
        rafId = window.requestAnimationFrame(startGlide);
        return;
      }
      tweenRef.current?.kill();

      const targetPos = ESTABLISHING_TARGET.clone();
      const camPos = ESTABLISHING_CAM.clone();

      if (activeObjectId) {
        const obj = objects.find((o) => o.id === activeObjectId);
        if (obj) {
          targetPos.set(
            obj.position[0],
            obj.id === 'pythos-character' ? 0.96 : Math.max(obj.position[1], 1.12),
            obj.position[2]
          );
          camPos.set(
            obj.position[0] + obj.cameraOffset[0],
            Math.max(obj.position[1] + obj.cameraOffset[1], 1.48),
            obj.position[2] + obj.cameraOffset[2]
          );
          const horizLen = Math.hypot(camPos.x, camPos.z);
          if (horizLen > 5.15) {
            camPos.x = (camPos.x / horizLen) * 5.15;
            camPos.z = (camPos.z / horizLen) * 5.15;
          }
        }
      }

      const startCam = camera.position.clone();
      const startTarget = controls.target.clone();
      const proxy = { p: 0 };

      tweenRef.current = gsap.to(proxy, {
        p: 1,
        duration: reducedMotion ? 0.01 : 0.85,
        ease: 'power3.inOut',
        onUpdate: () => {
          camera.position.lerpVectors(startCam, camPos, proxy.p);
          controls.target.lerpVectors(startTarget, targetPos, proxy.p);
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

  const isObjActive = (id: string) => activeObjectId === id || hoveredObjectId === id;

  const pythosObj = getObj('pythos-character');
  const termObj = getObj('main-terminal');
  const eqObj = getObj('equation-display');
  const physObj = getObj('physics-station');
  const deskObj = getObj('research-desk');
  const exitObj = getObj('exit-door');

  return (
    <>
      <color attach="background" args={['#060d18']} />
      <fog attach="fog" args={['#060d18', 13, 28]} />

      {/* Lightweight procedural PMREM reflections (zero external HDRI fetches) */}
      <Environment resolution={64}>
        <Lightformer form="ring" intensity={1.1} position={[0, 8, 0]} rotation={[Math.PI / 2, 0, 0]} scale={10} color="#7dd3fc" />
        <Lightformer form="rect" intensity={1.25} position={[0, 4, -7]} scale={[12, 2.5, 1]} color="#f5c444" />
        <Lightformer form="rect" intensity={0.9} position={[6, 3, 5]} rotation={[0, -Math.PI / 2, 0]} scale={[8, 4, 1]} color="#fff1d6" />
        <Lightformer form="rect" intensity={0.75} position={[-6, 3, -3]} rotation={[0, Math.PI / 2, 0]} scale={[8, 3, 1]} color="#5eead4" />
      </Environment>

      {/* Balanced warm-vs-cool observatory lighting */}
      <ambientLight intensity={0.38} color="#dce7f7" />
      <hemisphereLight args={['#8dd5f8', '#1b2538', 0.62]} />
      <directionalLight position={[4.5, 7.2, 5.2]} intensity={1.25} color="#fff0d4" />
      <directionalLight position={[-5.0, 4.2, -3.5]} intensity={0.55} color="#67e8f9" />
      <pointLight position={[0, 4.4, -0.4]} color="#ffe8b6" intensity={1.45} distance={15} decay={2} />

      {/* Curved Atomic Age astronomical skyline cyclorama */}
      <mesh position={[0, 3.2, 0]}>
        <cylinderGeometry args={[15.5, 15.5, 12.5, 48, 1, true]} />
        {skyTex ? (
          <meshBasicMaterial key="pythos-sky-loaded" map={skyTex} side={THREE.BackSide} toneMapped={false} />
        ) : (
          <meshBasicMaterial key="pythos-sky-loading" color="#0a1628" side={THREE.BackSide} />
        )}
      </mesh>

      {/* Starry canopy above the open observatory dome slit */}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[domeStars, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#f8fafc" size={0.14} transparent opacity={0.9} />
      </points>

      {/* Stepped Midnight-Indigo Terrazzo Main Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <circleGeometry args={[6.15, 56]} />
        <meshStandardMaterial
          map={terrazzo.map}
          bumpMap={terrazzo.bumpMap}
          bumpScale={0.014}
          roughness={0.44}
          metalness={0.12}
        />
      </mesh>

      {/* Raised Outer Gallery Walkway with walnut riser & brushed-brass bullnose trim */}
      <mesh position={[0, 0.07, 0]}>
        <cylinderGeometry args={[6.15, 6.15, 0.14, 56, 1, true]} />
        <meshStandardMaterial color="#4e3222" roughness={0.52} side={THREE.BackSide} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.14, 0]}>
        <ringGeometry args={[4.72, 6.15, 56]} />
        <meshStandardMaterial
          map={terrazzo.map}
          roughness={0.48}
          metalness={0.12}
          color="#a4b8cb"
        />
      </mesh>
      <mesh position={[0, 0.138, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[4.73, 0.025, 10, 64]} />
        <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.22} />
      </mesh>

      {/* Inlaid brushed-brass orbital floor rings + 36 instanced compass ticks */}
      {[1.65, 3.35, 4.4].map((r) => (
        <mesh key={r} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
          <ringGeometry args={[r - 0.022, r + 0.022, 64]} />
          <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.24} />
        </mesh>
      ))}
      <CelestialCompassTicks />

      {/* Lower curved oiled-walnut wainscoting & upper cream plaster dado */}
      <mesh position={[0, 0.525, 0]}>
        <cylinderGeometry args={[6.06, 6.06, 1.05, 56, 1, true]} />
        <meshStandardMaterial
          map={walnut.map}
          roughnessMap={walnut.roughnessMap}
          roughness={0.62}
          side={THREE.BackSide}
        />
      </mesh>
      <mesh position={[0, 1.235, 0]}>
        <cylinderGeometry args={[6.05, 6.05, 0.37, 56, 1, true]} />
        <meshStandardMaterial
          map={plaster.map}
          color="#efe7d6"
          roughness={0.78}
          side={THREE.BackSide}
        />
      </mesh>
      {/* Brass wainscoting chair rail & teal indirect cove strip */}
      <mesh position={[0, 1.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[6.03, 0.028, 8, 64]} />
        <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.24} />
      </mesh>
      <mesh position={[0, 1.44, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[6.01, 0.036, 8, 64]} />
        <meshStandardMaterial color="#14b8a6" emissive="#14b8a6" emissiveIntensity={1.25} />
      </mesh>

      {/* Panoramic curved observatory glass band */}
      <mesh position={[0, 2.5, 0]}>
        <cylinderGeometry args={[6.08, 6.08, 2.12, 56, 1, true]} />
        <meshPhysicalMaterial
          color="#7dd3fc"
          transparent
          opacity={0.1}
          roughness={0.12}
          metalness={0.1}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>
      {/* Upper structural cornice & brushed-brass oculus ring */}
      <mesh position={[0, 3.58, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[6.04, 0.085, 10, 64]} />
        <meshStandardMaterial color="#efe7d6" roughness={0.44} metalness={0.16} />
      </mesh>
      <mesh position={[0, 5.55, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.1, 0.11, 12, 56]} />
        <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.22} />
      </mesh>

      {/* 12 instanced pilasters & dome ribs + subtle geodesic outer shell */}
      <ObservatoryDomeRibs />
      <mesh position={[0, 0.4, 0]}>
        <icosahedronGeometry args={[6.24, 2]} />
        <meshBasicMaterial color="#e0bd65" wireframe transparent opacity={0.16} />
      </mesh>

      {/* Twin heavy observatory dome shutter arches flanking open north-south slit */}
      {[-1.08, 1.08].map((x) => (
        <group key={x} position={[x, 3.52, -0.25]} rotation={[0, Math.PI / 2, 0]}>
          <mesh>
            <torusGeometry args={[5.82, 0.14, 10, 40, Math.PI]} />
            <meshStandardMaterial color="#efe7d6" roughness={0.42} metalness={0.18} />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <torusGeometry args={[5.68, 0.032, 8, 40, Math.PI]} />
            <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.22} />
          </mesh>
        </group>
      ))}

      {/* Suspended Rotating Brass Armillary Sphere */}
      <SuspendedArmillary reducedMotion={reducedMotion} />

      {/* Overhead signage tuned cleanly below desktop & tablet top nav bars */}
      <BuildingSignage
        text="PYTHOS OBSERVATORY"
        accentColor="#14b8a6"
        active
        position={[0, 2.68, -4.35]}
        width={2.55}
        height={0.46}
        showStanchions={false}
      />

      {/* Two Backlit Museum Murals Flanking the Rear Observatory Vista */}
      <GalleryLightboxFrame
        imageUrl="/assets/textures/pythos/pythos-oracle-emblem.webp"
        caption="THE PYTHOS ORACLE"
        width={1.32}
        height={1.32}
        position={[-4.45, 2.15, -3.25]}
        rotation={[0, 0.88, 0]}
        accentColor="#14b8a6"
      />
      <GalleryLightboxFrame
        imageUrl="/assets/textures/pythos/pythos-celestial-horizon.webp"
        caption="ATOMIC COSMOLOGY"
        width={1.75}
        height={0.98}
        position={[4.35, 2.15, -3.35]}
        rotation={[0, -0.84, 0]}
        accentColor="#f5c444"
      />

      {/* 1. Pythos Character on Stepped Cream-Stone & Brass Oracle Dais */}
      <InteractiveObject
        id={pythosObj.id}
        position={pythosObj.position}
        accentColor={pythosObj.accentColor}
        active={isObjActive(pythosObj.id)}
        hitRadius={0.95}
        hitCenterY={0.95}
        reducedMotion={reducedMotion}
        onSelect={onSelectObject}
        onHover={onHoverObject}
      >
        {/* Stepped Oracle Dais */}
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.92, 0.99, 0.12, 36]} />
          <meshStandardMaterial color="#efe7d6" roughness={0.4} metalness={0.08} />
        </mesh>
        <mesh position={[0, 0.122, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.92, 0.022, 10, 44]} />
          <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.124, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.72, 0.014, 8, 36]} />
          <meshStandardMaterial color="#14b8a6" emissive="#14b8a6" emissiveIntensity={1.15} />
        </mesh>
        <LanzarCharacter
          characterId="pythos"
          tier="hero"
          mode={isObjActive(pythosObj.id) ? 'talk' : 'greet'}
          reducedMotion={reducedMotion}
          scale={1.38}
          position={[0, 0.12, 0]}
          rotation={[0, 0.52, 0]}
        />
      </InteractiveObject>

      {/* 2. Sculpted 1950s Walnut-and-Cream Scientific Mainframe Console */}
      <InteractiveObject
        id={termObj.id}
        position={termObj.position}
        accentColor={termObj.accentColor}
        active={isObjActive(termObj.id)}
        hitRadius={1.3}
        hitCenterY={1.15}
        reducedMotion={reducedMotion}
        onSelect={onSelectObject}
        onHover={onHoverObject}
      >
        {/* Recessed dark plinth kickplate */}
        <mesh position={[0, 0.06, 0]}>
          <boxGeometry args={[2.12, 0.12, 0.78]} />
          <meshStandardMaterial color="#101f31" roughness={0.55} metalness={0.35} />
        </mesh>
        {/* Oiled walnut cabinet body */}
        <mesh position={[0, 0.52, -0.02]}>
          <boxGeometry args={[2.22, 0.82, 0.86]} />
          <meshStandardMaterial
            map={walnut.map}
            roughnessMap={walnut.roughnessMap}
            roughness={0.55}
            metalness={0.08}
          />
        </mesh>
        {/* Brushed brass vent louvers across lower cabinet front */}
        {[-0.65, -0.35, -0.05, 0.25, 0.55].map((x) => (
          <mesh key={x} position={[x, 0.42, 0.415]}>
            <boxGeometry args={[0.18, 0.022, 0.02]} />
            <meshStandardMaterial color="#e0bd65" metalness={0.8} roughness={0.25} />
          </mesh>
        ))}
        {/* Cream angled apron countertop */}
        <mesh position={[0, 0.96, 0.06]} rotation={[0.12, 0, 0]}>
          <boxGeometry args={[2.32, 0.09, 1.0]} />
          <meshStandardMaterial color="#f2eadb" roughness={0.38} metalness={0.12} />
        </mesh>
        {/* Brass trim rail */}
        <mesh position={[0, 0.94, 0.56]}>
          <boxGeometry args={[2.34, 0.026, 0.028]} />
          <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.22} />
        </mesh>
        {/* Illuminated analog control switches */}
        {[-0.7, -0.42, -0.14, 0.14, 0.42].map((x, idx) => (
          <mesh key={x} position={[x, 1.03, 0.36]}>
            <cylinderGeometry args={[0.052, 0.058, 0.036, 14]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#f46b45' : '#f5c444'}
              emissive={idx % 2 === 0 ? '#f46b45' : '#f5c444'}
              emissiveIntensity={isObjActive(termObj.id) ? 2.1 : 0.95}
            />
          </mesh>
        ))}
        {/* Mini brass-rimmed oscilloscope bezel */}
        <group position={[0.8, 1.04, 0.32]} rotation={[-0.35, 0, 0]}>
          <mesh>
            <cylinderGeometry args={[0.11, 0.11, 0.05, 18]} />
            <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.026, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.088, 18]} />
            <meshBasicMaterial color="#14b8a6" />
          </mesh>
        </group>
        {/* Twin brushed-brass display support struts */}
        {[-0.72, 0.72].map((x) => (
          <mesh key={x} position={[x, 1.24, -0.18]} rotation={[0.12, 0, 0]}>
            <cylinderGeometry args={[0.032, 0.042, 0.56, 10]} />
            <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.24} />
          </mesh>
        ))}
        {/* Beveled widescreen Oracle display */}
        <group position={[0, 1.66, -0.18]} rotation={[0.12, 0, 0]}>
          <mesh>
            <boxGeometry args={[2.12, 1.28, 0.14]} />
            <meshStandardMaterial color="#13253a" metalness={0.48} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0, 0.072]}>
            <boxGeometry args={[2.0, 1.18, 0.014]} />
            <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.24} />
          </mesh>
          <mesh position={[0, 0, 0.082]}>
            <planeGeometry args={[1.92, 1.12]} />
            <meshBasicMaterial map={terminalTex} toneMapped={false} />
          </mesh>
        </group>
      </InteractiveObject>

      {/* 3. Oiled-Walnut & Brass Observatory Formula Board */}
      <InteractiveObject
        id={eqObj.id}
        position={eqObj.position}
        accentColor={eqObj.accentColor}
        active={isObjActive(eqObj.id)}
        hitRadius={1.2}
        hitCenterY={0.12}
        showFloorRing={false}
        reducedMotion={reducedMotion}
        onSelect={onSelectObject}
        onHover={onHoverObject}
      >
        <group rotation={[0, 0.72, 0]}>
          {/* Walnut outer frame & brass inner fillet */}
          <mesh>
            <boxGeometry args={[2.12, 1.36, 0.1]} />
            <meshStandardMaterial
              map={walnut.map}
              roughnessMap={walnut.roughnessMap}
              roughness={0.56}
            />
          </mesh>
          <mesh position={[0, 0, 0.024]}>
            <boxGeometry args={[2.0, 1.24, 0.068]} />
            <meshStandardMaterial color="#e0bd65" metalness={0.8} roughness={0.24} />
          </mesh>
          <mesh position={[0, 0, 0.062]}>
            <planeGeometry args={[1.9, 1.16]} />
            <meshBasicMaterial map={equationTex} toneMapped={false} />
          </mesh>
          {/* Chalk ledge & brass chalk sticks */}
          <mesh position={[0, -0.66, 0.11]}>
            <boxGeometry args={[1.88, 0.05, 0.14]} />
            <meshStandardMaterial color="#5c3b28" roughness={0.5} />
          </mesh>
          {[-0.35, -0.1, 0.25].map((cx) => (
            <mesh key={cx} position={[cx, -0.625, 0.12]} rotation={[0, 0.18, Math.PI / 2]}>
              <cylinderGeometry args={[0.011, 0.011, 0.14, 8]} />
              <meshStandardMaterial color={cx > 0 ? '#f5c444' : '#f8f4ea'} roughness={0.85} />
            </mesh>
          ))}
          {/* Overhead brass gallery picture-light bar */}
          <mesh position={[0, 0.78, 0.14]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.02, 0.02, 0.92, 12]} />
            <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.76, 0.14]} rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.84, 0.02]} />
            <meshBasicMaterial color="#fff3cf" />
          </mesh>
          {/* Twin tapered brass stanchions */}
          {[-0.82, 0.82].map((sx) => (
            <mesh key={sx} position={[sx, -1.0, 0]}>
              <cylinderGeometry args={[0.036, 0.048, 0.76, 10]} />
              <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.24} />
            </mesh>
          ))}
        </group>
      </InteractiveObject>

      {/* 4. Physics Station: Sunken Orrery Bay + Balustrade + Walnut-Tripod Refractor Telescope */}
      <InteractiveObject
        id={physObj.id}
        position={physObj.position}
        accentColor={physObj.accentColor}
        active={isObjActive(physObj.id)}
        hitRadius={1.25}
        hitCenterY={1.0}
        reducedMotion={reducedMotion}
        onSelect={onSelectObject}
        onHover={onHoverObject}
      >
        {/* Recessed dark-slate orrery well floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.018, 0]}>
          <circleGeometry args={[1.18, 36]} />
          <meshStandardMaterial color="#091522" roughness={0.5} metalness={0.22} />
        </mesh>
        <mesh position={[0, 0.022, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.18, 0.03, 10, 44]} />
          <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.22} />
        </mesh>

        {/* Curved walnut-and-brass balustrade encircling back/sides (open toward room center) */}
        <group rotation={[0, -0.58, 0]}>
          <mesh position={[0, 0.74, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.18, 0.032, 10, 36, Math.PI * 1.45]} />
            <meshStandardMaterial color="#68412b" roughness={0.44} />
          </mesh>
          {Array.from({ length: 11 }).map((_, idx) => {
            const ang = (idx / 10) * Math.PI * 1.45;
            return (
              <mesh
                key={idx}
                position={[Math.cos(ang) * 1.18, 0.37, Math.sin(ang) * 1.18]}
              >
                <cylinderGeometry args={[0.018, 0.022, 0.72, 8]} />
                <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.24} />
              </mesh>
            );
          })}
        </group>

        {/* Stepped walnut & brass astrolabe plinth */}
        <mesh position={[0, 0.36, 0]}>
          <cylinderGeometry args={[0.42, 0.52, 0.72, 24]} />
          <meshStandardMaterial
            map={walnut.map}
            roughnessMap={walnut.roughnessMap}
            roughness={0.5}
          />
        </mesh>
        <mesh position={[0, 0.73, 0]}>
          <cylinderGeometry args={[0.48, 0.45, 0.06, 24]} />
          <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.764, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.46, 0.014, 8, 32]} />
          <meshStandardMaterial
            color="#14b8a6"
            emissive="#14b8a6"
            emissiveIntensity={isObjActive(physObj.id) ? 1.8 : 0.9}
          />
        </mesh>
        <BrassOrrery reducedMotion={reducedMotion} />

        {/* Detailed Walnut-Tripod Brass Refractor Telescope */}
        <group position={[0.78, 0, -0.25]} rotation={[0, -0.42, 0]}>
          {[0, 1, 2].map((i) => {
            const a = (i / 3) * Math.PI * 2 + 0.4;
            return (
              <mesh
                key={i}
                position={[Math.cos(a) * 0.22, 0.58, Math.sin(a) * 0.22]}
                rotation={[Math.sin(a) * -0.22, 0, Math.cos(a) * 0.22]}
              >
                <cylinderGeometry args={[0.022, 0.016, 1.24, 8]} />
                <meshStandardMaterial color="#5c3b28" roughness={0.52} />
              </mesh>
            );
          })}
          {/* Brass equatorial mount collar */}
          <mesh position={[0, 1.18, 0]}>
            <cylinderGeometry args={[0.082, 0.095, 0.14, 16]} />
            <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.22} />
          </mesh>
          {/* Ivory main optical tube */}
          <mesh position={[0.08, 1.38, 0]} rotation={[0, 0, -0.78]}>
            <cylinderGeometry args={[0.076, 0.112, 1.48, 18]} />
            <meshStandardMaterial color="#f5efe2" metalness={0.28} roughness={0.26} />
          </mesh>
          {/* Brass dew shield & eyepiece */}
          <mesh position={[0.59, 1.89, 0]} rotation={[0, 0, -0.78]}>
            <cylinderGeometry args={[0.122, 0.118, 0.16, 18]} />
            <meshStandardMaterial color="#e0bd65" metalness={0.84} roughness={0.2} />
          </mesh>
          <mesh position={[-0.45, 0.85, 0]} rotation={[0, 0, -0.78]}>
            <cylinderGeometry args={[0.045, 0.032, 0.22, 12]} />
            <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.22} />
          </mesh>
          {/* Finder scope */}
          <mesh position={[0.14, 1.54, 0.08]} rotation={[0, 0, -0.78]}>
            <cylinderGeometry args={[0.022, 0.022, 0.56, 10]} />
            <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.24} />
          </mesh>
        </group>
      </InteractiveObject>

      {/* 5. Research Desk: Mid-Century Astronomy Study Nook */}
      <InteractiveObject
        id={deskObj.id}
        position={deskObj.position}
        accentColor={deskObj.accentColor}
        active={isObjActive(deskObj.id)}
        hitRadius={1.15}
        hitCenterY={0.8}
        reducedMotion={reducedMotion}
        onSelect={onSelectObject}
        onHover={onHoverObject}
      >
        <group rotation={[0, -0.58, 0]}>
          {/* Oiled-walnut tabletop with brass edge inlay */}
          <mesh position={[0, 0.72, 0]}>
            <boxGeometry args={[1.68, 0.09, 0.94]} />
            <meshStandardMaterial
              map={walnut.map}
              roughnessMap={walnut.roughnessMap}
              roughness={0.48}
            />
          </mesh>
          <mesh position={[0, 0.72, 0.474]}>
            <boxGeometry args={[1.69, 0.02, 0.012]} />
            <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.22} />
          </mesh>
          {[
            [-0.7, -0.34],
            [0.7, -0.34],
            [-0.7, 0.34],
            [0.7, 0.34]
          ].map(([x, z], i) => (
            <mesh key={i} position={[x, 0.35, z]}>
              <cylinderGeometry args={[0.032, 0.02, 0.7, 10]} />
              <meshStandardMaterial color="#e0bd65" metalness={0.8} roughness={0.24} />
            </mesh>
          ))}
          {/* Blueprint scroll */}
          <mesh position={[-0.24, 0.775, 0.04]} rotation={[-Math.PI / 2, 0, 0.14]}>
            <planeGeometry args={[0.72, 0.48]} />
            <meshStandardMaterial color="#0d4f7a" emissive="#38bdf8" emissiveIntensity={0.25} />
          </mesh>
          {/* Stacked hardcover math volumes */}
          <mesh position={[-0.64, 0.8, -0.18]} rotation={[0, 0.2, 0]}>
            <boxGeometry args={[0.28, 0.06, 0.36]} />
            <meshStandardMaterial color="#1d4d6e" roughness={0.72} />
          </mesh>
          <mesh position={[-0.62, 0.855, -0.16]} rotation={[0, -0.1, 0]}>
            <boxGeometry args={[0.24, 0.05, 0.32]} />
            <meshStandardMaterial color="#c95b3b" roughness={0.7} />
          </mesh>
          {/* Glowing research tablet */}
          <mesh position={[0.42, 0.79, -0.02]} rotation={[-Math.PI / 2.2, 0, -0.25]}>
            <boxGeometry args={[0.38, 0.26, 0.03]} />
            <meshStandardMaterial
              color="#5eead4"
              emissive="#14b8a6"
              emissiveIntensity={isObjActive(deskObj.id) ? 1.8 : 0.85}
            />
          </mesh>
          {/* Articulated coral banker lamp */}
          <mesh position={[0.58, 0.96, -0.26]}>
            <cylinderGeometry args={[0.015, 0.02, 0.4, 8]} />
            <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.22} />
          </mesh>
          <mesh position={[0.5, 1.15, -0.22]} rotation={[0.35, 0, 0.4]}>
            <coneGeometry args={[0.14, 0.16, 12]} />
            <meshStandardMaterial color="#f46b45" roughness={0.34} />
          </mesh>
          <pointLight position={[0.45, 1.04, -0.15]} color="#fde68a" intensity={1.15} distance={3.0} decay={2} />

          {/* Paired mid-century armchair & bullet planter in study nook */}
          <MidCenturyArmchair
            position={[-0.12, 0, 0.92]}
            rotation={[0, Math.PI - 0.18, 0]}
            upholstery="#1e6f78"
          />
          <AtomicBulletPlanter position={[1.22, 0, -0.35]} scale={0.95} />
        </group>
      </InteractiveObject>

      {/* 6. Sculpted Googie Observatory Airlock Portal */}
      <InteractiveObject
        id={exitObj.id}
        position={exitObj.position}
        accentColor={exitObj.accentColor}
        active={isObjActive(exitObj.id)}
        hitRadius={1.2}
        hitCenterY={1.15}
        reducedMotion={reducedMotion}
        onSelect={() => onExitInterior()}
        onHover={onHoverObject}
      >
        <group rotation={[0, 2.38, 0]}>
          {/* Cream curved arch surround */}
          <mesh position={[0, 1.15, 0]}>
            <boxGeometry args={[1.56, 2.34, 0.24]} />
            <meshStandardMaterial color="#13253a" metalness={0.44} roughness={0.34} />
          </mesh>
          <mesh position={[0, 1.15, 0.08]}>
            <boxGeometry args={[1.38, 2.16, 0.12]} />
            <meshStandardMaterial color="#efe7d6" roughness={0.42} metalness={0.14} />
          </mesh>
          {/* Brass inner frame */}
          <mesh position={[0, 1.12, 0.13]}>
            <boxGeometry args={[1.22, 2.02, 0.04]} />
            <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.22} />
          </mesh>
          {/* Warm amber-coral portal glass */}
          <mesh position={[0, 1.12, 0.155]}>
            <planeGeometry args={[1.1, 1.92]} />
            <meshStandardMaterial
              color="#ffb49a"
              emissive="#f46b45"
              emissiveIntensity={isObjActive(exitObj.id) ? 1.65 : 0.72}
              roughness={0.22}
            />
          </mesh>
          <BuildingSignage
            text="EXIT"
            accentColor="#f46b45"
            active={isObjActive(exitObj.id)}
            position={[0, 2.52, 0.12]}
            width={0.96}
            height={0.3}
            showStanchions={false}
          />
        </group>
      </InteractiveObject>

      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        minDistance={2.1}
        maxDistance={5.4}
        minPolarAngle={Math.PI * 0.16}
        maxPolarAngle={Math.PI * 0.49}
        onStart={() => tweenRef.current?.kill()}
      />
    </>
  );
}
