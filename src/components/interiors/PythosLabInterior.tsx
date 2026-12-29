/*
    PythosLabInterior.tsx

    Lazy-loaded 3D Mathematics & Physics Laboratory inside PYTHOS Observatory.

    Responsibilities

    - Render geodesic dome ceiling, starfield backdrop, inlaid orbital floor, and signage
    - Render all 6 interactive stations driven by src/config/buildings/pythos.ts
    - Smoothly glide the interior camera to inspect any clicked station
    - Dispose generated CanvasTextures cleanly on unmount
*/

import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import gsap from 'gsap';
import * as THREE from 'three';
import { PYTHOS_BUILDING } from '../../config/buildings/pythos';
import { InteractiveObject } from './InteractiveObject';
import { LanzarCharacter, preloadCharacter } from '../characters/LanzarCharacter';
import { BuildingSignage } from '../buildings/BuildingSignage';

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

  // Subtle grid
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

  // Top header bar
  ctx.fillStyle = '#0e293d';
  ctx.fillRect(0, 0, c.width, 62);
  ctx.fillStyle = '#14b8a6';
  ctx.fillRect(0, 58, c.width, 4);
  ctx.font = '700 30px "Share Tech Mono", monospace';
  ctx.fillStyle = '#fbf7ee';
  ctx.fillText('PYTHOS ORACLE v2.1.0  //  READY', 28, 39);

  // Plotted sine / damped harmonic curve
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

  // Bottom status pills
  ctx.fillStyle = '#14b8a6';
  ctx.font = '700 22px "Share Tech Mono", monospace';
  ctx.fillText('$0 SPEND GUARDRAIL: ACTIVE', 32, 412);
  ctx.fillStyle = '#f5c444';
  ctx.fillText('LAUNCH: pythos.lanzar.me', 415, 412);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createEquationTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 480;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#091829';
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.strokeStyle = 'rgba(245, 196, 68, 0.55)';
  ctx.lineWidth = 8;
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

  ctx.fillStyle = 'rgba(251, 247, 238, 0.65)';
  ctx.font = '500 22px "Share Tech Mono", monospace';
  ctx.fillText('CLICK TO INSPECT CAPABILITIES', 208, 422);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// =====================================
// Animated Brass Orrery (Physics Station)
// =====================================

function BrassOrrery({ reducedMotion }: { reducedMotion: boolean }) {
  const ring1Ref = useRef<THREE.Group>(null);
  const ring2Ref = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    if (ring1Ref.current) ring1Ref.current.rotation.y += dt * 0.8;
    if (ring2Ref.current) ring2Ref.current.rotation.y -= dt * 0.55;
  });

  return (
    <group position={[0, 1.08, 0]}>
      {/* Sun core */}
      <mesh>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshStandardMaterial
          color="#fde047"
          emissive="#f5c444"
          emissiveIntensity={2.0}
        />
      </mesh>
      {/* Inner orbit ring + teal planet */}
      <group ref={ring1Ref} rotation={[0.25, 0, 0.15]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.3, 0.01, 8, 32]} />
          <meshStandardMaterial color="#f5c444" metalness={0.75} roughness={0.25} />
        </mesh>
        <mesh position={[0.3, 0, 0]}>
          <sphereGeometry args={[0.052, 12, 12]} />
          <meshStandardMaterial color="#14b8a6" emissive="#14b8a6" emissiveIntensity={0.45} />
        </mesh>
      </group>
      {/* Outer orbit ring + coral planet */}
      <group ref={ring2Ref} rotation={[-0.22, 0.5, -0.18]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.48, 0.01, 8, 36]} />
          <meshStandardMaterial color="#38bdf8" metalness={0.5} roughness={0.3} />
        </mesh>
        <mesh position={[-0.48, 0, 0]}>
          <sphereGeometry args={[0.068, 12, 12]} />
          <meshStandardMaterial color="#f46b45" roughness={0.38} />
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

  const objects = PYTHOS_BUILDING.interior!.objects;
  const getObj = (id: string) => objects.find((o) => o.id === id)!;

  const terminalTex = useMemo(() => createTerminalTexture(), []);
  const equationTex = useMemo(() => createEquationTexture(), []);

  useEffect(() => {
    preloadCharacter('pythos', 'hero');
  }, []);

  useEffect(() => {
    return () => {
      terminalTex.dispose();
      equationTex.dispose();
    };
  }, [terminalTex, equationTex]);

  // Subtle starfield visible outside the translucent geodesic dome ceiling
  const domeStars = useMemo(() => {
    const arr = new Float32Array(260 * 3);
    let s = 42077;
    const rand = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
    for (let i = 0; i < 260; i++) {
      const r = 10 + rand() * 8;
      const theta = rand() * Math.PI * 2;
      const phi = rand() * Math.PI * 0.48;
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = 1 + r * Math.cos(phi);
      arr[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    return arr;
  }, []);

  // Smooth interior camera glides toward active station (rAF guard ensures controls mount on deep links)
  useEffect(() => {
    let rafId = 0;

    const startGlide = () => {
      const controls = controlsRef.current;
      if (!controls) {
        rafId = window.requestAnimationFrame(startGlide);
        return;
      }
      tweenRef.current?.kill();

      // Wide default landing view showing Pythos, Terminal, Equation Board, and Orrery together
      const targetPos = new THREE.Vector3(0, 1.35, -0.8);
      const camPos = new THREE.Vector3(0.5, 2.35, 5.2);

      if (activeObjectId) {
        const obj = objects.find((o) => o.id === activeObjectId);
        if (obj) {
          targetPos.set(obj.position[0], Math.max(obj.position[1], 1.15), obj.position[2]);
          camPos.set(
            obj.position[0] + obj.cameraOffset[0],
            Math.max(obj.position[1] + obj.cameraOffset[1], 1.55),
            obj.position[2] + obj.cameraOffset[2]
          );
          // Clamp camera safely inside the geodesic dome walls
          const horizLen = Math.hypot(camPos.x, camPos.z);
          if (horizLen > 5.05) {
            camPos.x = (camPos.x / horizLen) * 5.05;
            camPos.z = (camPos.z / horizLen) * 5.05;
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
      <color attach="background" args={['#07101c']} />
      <fog attach="fog" args={['#07101c', 11, 24]} />

      {/* Warm-vs-cool observatory lighting */}
      <ambientLight intensity={0.42} color="#dbeafe" />
      <hemisphereLight args={['#7dd3fc', '#1a273b', 0.65]} />
      <directionalLight position={[4, 7, 5]} intensity={1.35} color="#fff1d6" />
      <pointLight position={[0, 4.2, 0]} color="#5eead4" intensity={1.8} distance={14} decay={2} />

      {/* Starry sky outside the geodesic dome */}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[domeStars, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#f8fafc" size={0.14} transparent opacity={0.85} />
      </points>

      {/* Circular Atomic Age Laboratory Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <circleGeometry args={[6.1, 48]} />
        <meshStandardMaterial color="#102133" roughness={0.62} metalness={0.18} />
      </mesh>
      {/* Inlaid cream outer walkway & gold orbital floor rings */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]}>
        <ringGeometry args={[4.8, 6.05, 48]} />
        <meshStandardMaterial color="#182f49" roughness={0.58} />
      </mesh>
      {[1.65, 3.35, 4.78].map((r) => (
        <mesh key={r} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
          <ringGeometry args={[r - 0.03, r + 0.03, 56]} />
          <meshStandardMaterial
            color="#f5c444"
            emissive="#f5c444"
            emissiveIntensity={0.45}
            roughness={0.35}
          />
        </mesh>
      ))}

      {/* Low curved perimeter wall ring with glowing teal cove strip */}
      <mesh position={[0, 0.68, 0]}>
        <cylinderGeometry args={[6.05, 6.05, 1.36, 48, 1, true]} />
        <meshStandardMaterial color="#e8dec8" roughness={0.72} side={THREE.BackSide} />
      </mesh>
      <mesh position={[0, 1.32, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[6.0, 0.045, 8, 56]} />
        <meshStandardMaterial color="#14b8a6" emissive="#14b8a6" emissiveIntensity={1.25} />
      </mesh>

      {/* Geodesic observatory dome ceiling */}
      <mesh position={[0, 0.4, 0]}>
        <icosahedronGeometry args={[6.18, 2]} />
        <meshBasicMaterial color="#f5c444" wireframe transparent opacity={0.28} />
      </mesh>
      <mesh position={[0, 0.4, 0]}>
        <sphereGeometry args={[6.14, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
        <meshStandardMaterial
          color="#0b2236"
          transparent
          opacity={0.34}
          side={THREE.BackSide}
          roughness={0.2}
        />
      </mesh>

      {/* Overhead physical signage */}
      <BuildingSignage
        text="PYTHOS LABORATORY"
        accentColor="#14b8a6"
        active
        position={[0, 3.05, -4.15]}
        width={2.6}
        height={0.62}
        showStanchions={false}
      />

      {/* 1. Pythos Character */}
      <InteractiveObject
        id={pythosObj.id}
        position={pythosObj.position}
        accentColor={pythosObj.accentColor}
        active={isObjActive(pythosObj.id)}
        hitRadius={0.85}
        hitCenterY={0.85}
        reducedMotion={reducedMotion}
        onSelect={onSelectObject}
        onHover={onHoverObject}
      >
        <LanzarCharacter
          characterId="pythos"
          tier="hero"
          mode={isObjActive(pythosObj.id) ? 'talk' : 'greet'}
          reducedMotion={reducedMotion}
          scale={1.38}
          rotation={[0, 0.55, 0]}
        />
      </InteractiveObject>

      {/* 2. Main Computer Terminal */}
      <InteractiveObject
        id={termObj.id}
        position={termObj.position}
        accentColor={termObj.accentColor}
        active={isObjActive(termObj.id)}
        hitRadius={1.25}
        hitCenterY={1.1}
        reducedMotion={reducedMotion}
        onSelect={onSelectObject}
        onHover={onHoverObject}
      >
        {/* Curved console pedestal */}
        <mesh position={[0, 0.48, 0]}>
          <boxGeometry args={[2.1, 0.96, 0.88]} />
          <meshStandardMaterial color="#fbf7ee" roughness={0.5} metalness={0.18} />
        </mesh>
        <mesh position={[0, 0.98, 0.04]}>
          <boxGeometry args={[2.24, 0.08, 0.98]} />
          <meshStandardMaterial color="#162c44" roughness={0.4} metalness={0.35} />
        </mesh>
        {/* Glowing console buttons strip */}
        {[-0.65, -0.35, -0.05, 0.25, 0.55].map((x, idx) => (
          <mesh key={x} position={[x, 1.035, 0.34]}>
            <cylinderGeometry args={[0.055, 0.06, 0.04, 12]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#f46b45' : '#f5c444'}
              emissive={idx % 2 === 0 ? '#f46b45' : '#f5c444'}
              emissiveIntensity={isObjActive(termObj.id) ? 2.2 : 1.0}
            />
          </mesh>
        ))}
        {/* Wide main Oracle display screen */}
        <group position={[0, 1.62, -0.18]} rotation={[0.14, 0, 0]}>
          <mesh>
            <boxGeometry args={[2.06, 1.24, 0.14]} />
            <meshStandardMaterial color="#102133" metalness={0.5} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0, 0.075]}>
            <planeGeometry args={[1.9, 1.1]} />
            <meshStandardMaterial
              map={terminalTex}
              emissiveMap={terminalTex}
              emissive="#ffffff"
              emissiveIntensity={isObjActive(termObj.id) ? 1.5 : 1.05}
            />
          </mesh>
        </group>
      </InteractiveObject>

      {/* 3. Equation Display Board */}
      <InteractiveObject
        id={eqObj.id}
        position={eqObj.position}
        accentColor={eqObj.accentColor}
        active={isObjActive(eqObj.id)}
        hitRadius={1.15}
        hitCenterY={0.15}
        showFloorRing={false}
        reducedMotion={reducedMotion}
        onSelect={onSelectObject}
        onHover={onHoverObject}
      >
        <group rotation={[0, 0.72, 0]}>
          <mesh>
            <boxGeometry args={[2.02, 1.26, 0.08]} />
            <meshStandardMaterial color="#162c44" metalness={0.55} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0, 0.045]}>
            <planeGeometry args={[1.9, 1.16]} />
            <meshStandardMaterial
              map={equationTex}
              emissiveMap={equationTex}
              emissive="#ffffff"
              emissiveIntensity={isObjActive(eqObj.id) ? 1.45 : 0.95}
            />
          </mesh>
          {/* Twin floor stanchions */}
          <mesh position={[-0.78, -0.98, 0]}>
            <cylinderGeometry args={[0.035, 0.045, 0.74, 8]} />
            <meshStandardMaterial color="#f5c444" metalness={0.6} roughness={0.28} />
          </mesh>
          <mesh position={[0.78, -0.98, 0]}>
            <cylinderGeometry args={[0.035, 0.045, 0.74, 8]} />
            <meshStandardMaterial color="#f5c444" metalness={0.6} roughness={0.28} />
          </mesh>
        </group>
      </InteractiveObject>

      {/* 4. Physics Observatory Station (Orrery + Brass Refractor Telescope) */}
      <InteractiveObject
        id={physObj.id}
        position={physObj.position}
        accentColor={physObj.accentColor}
        active={isObjActive(physObj.id)}
        hitRadius={1.15}
        hitCenterY={1.0}
        reducedMotion={reducedMotion}
        onSelect={onSelectObject}
        onHover={onHoverObject}
      >
        {/* Glowing plinth */}
        <mesh position={[0, 0.36, 0]}>
          <cylinderGeometry args={[0.48, 0.56, 0.72, 20]} />
          <meshStandardMaterial color="#fbf7ee" roughness={0.52} />
        </mesh>
        <mesh position={[0, 0.74, 0]}>
          <cylinderGeometry args={[0.52, 0.5, 0.06, 20]} />
          <meshStandardMaterial
            color="#14b8a6"
            emissive="#14b8a6"
            emissiveIntensity={isObjActive(physObj.id) ? 1.5 : 0.65}
          />
        </mesh>
        <BrassOrrery reducedMotion={reducedMotion} />

        {/* Brass refractor telescope beside the orrery */}
        <group position={[0.85, 0, -0.35]} rotation={[0, -0.45, 0]}>
          <mesh position={[0, 0.58, 0]} rotation={[0.14, 0, 0.14]}>
            <cylinderGeometry args={[0.03, 0.045, 1.2, 8]} />
            <meshStandardMaterial color="#162c44" metalness={0.6} />
          </mesh>
          <mesh position={[0.08, 1.32, 0]} rotation={[0, 0, -0.78]}>
            <cylinderGeometry args={[0.078, 0.11, 1.45, 16]} />
            <meshStandardMaterial color="#fbf7ee" metalness={0.35} roughness={0.28} />
          </mesh>
          <mesh position={[0.58, 1.82, 0]} rotation={[0, 0, -0.78]}>
            <cylinderGeometry args={[0.118, 0.118, 0.12, 16]} />
            <meshStandardMaterial color="#f5c444" metalness={0.75} roughness={0.22} />
          </mesh>
        </group>
      </InteractiveObject>

      {/* 5. Research Desk & Blueprints */}
      <InteractiveObject
        id={deskObj.id}
        position={deskObj.position}
        accentColor={deskObj.accentColor}
        active={isObjActive(deskObj.id)}
        hitRadius={1.08}
        hitCenterY={0.78}
        reducedMotion={reducedMotion}
        onSelect={onSelectObject}
        onHover={onHoverObject}
      >
        <group rotation={[0, -0.6, 0]}>
          <mesh position={[0, 0.72, 0]}>
            <boxGeometry args={[1.65, 0.09, 0.92]} />
            <meshStandardMaterial color="#8c5e3c" roughness={0.58} />
          </mesh>
          {[
            [-0.7, -0.34],
            [0.7, -0.34],
            [-0.7, 0.34],
            [0.7, 0.34]
          ].map(([x, z], i) => (
            <mesh key={i} position={[x, 0.35, z]}>
              <cylinderGeometry args={[0.032, 0.022, 0.7, 8]} />
              <meshStandardMaterial color="#f5c444" metalness={0.65} roughness={0.28} />
            </mesh>
          ))}
          {/* Blueprint scroll sheet */}
          <mesh position={[-0.22, 0.775, 0.04]} rotation={[-Math.PI / 2, 0, 0.14]}>
            <planeGeometry args={[0.72, 0.48]} />
            <meshStandardMaterial color="#0d4f7a" emissive="#38bdf8" emissiveIntensity={0.28} />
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
          {/* Warm mid-century desk lamp */}
          <mesh position={[0.58, 0.96, -0.26]}>
            <cylinderGeometry args={[0.015, 0.02, 0.4, 8]} />
            <meshStandardMaterial color="#f5c444" metalness={0.7} />
          </mesh>
          <mesh position={[0.5, 1.15, -0.22]} rotation={[0.35, 0, 0.4]}>
            <coneGeometry args={[0.14, 0.16, 12]} />
            <meshStandardMaterial color="#f46b45" roughness={0.35} />
          </mesh>
          <pointLight position={[0.45, 1.04, -0.15]} color="#fde68a" intensity={1.4} distance={2.8} decay={2} />
        </group>
      </InteractiveObject>

      {/* 6. Observatory Airlock Exit */}
      <InteractiveObject
        id={exitObj.id}
        position={exitObj.position}
        accentColor={exitObj.accentColor}
        active={isObjActive(exitObj.id)}
        hitRadius={1.15}
        hitCenterY={1.15}
        reducedMotion={reducedMotion}
        onSelect={() => onExitInterior()}
        onHover={onHoverObject}
      >
        <group rotation={[0, 2.35, 0]}>
          <mesh position={[0, 1.15, 0]}>
            <boxGeometry args={[1.45, 2.3, 0.22]} />
            <meshStandardMaterial color="#162c44" metalness={0.5} roughness={0.35} />
          </mesh>
          <mesh position={[0, 1.08, 0.12]}>
            <planeGeometry args={[1.12, 1.96]} />
            <meshStandardMaterial
              color="#ffb49a"
              emissive="#f46b45"
              emissiveIntensity={isObjActive(exitObj.id) ? 1.8 : 0.72}
            />
          </mesh>
          <BuildingSignage
            text="EXIT"
            accentColor="#f46b45"
            active={isObjActive(exitObj.id)}
            position={[0, 2.48, 0.08]}
            width={0.95}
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
        minDistance={2.2}
        maxDistance={5.4}
        minPolarAngle={Math.PI * 0.18}
        maxPolarAngle={Math.PI * 0.49}
        onStart={() => tweenRef.current?.kill()}
      />
    </>
  );
}
