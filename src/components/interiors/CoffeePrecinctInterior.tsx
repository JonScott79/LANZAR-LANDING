/*
    CoffeePrecinctInterior.tsx

    Bespoke 3D Atomic Age interior for Stir My Coffee™: Coffee Police Precinct.

    Design Direction: Warm 1955 mid-century police dispatch precinct & espresso bar
    — dark espresso-walnut wainscoting, warm cream terrazzo floor with inlaid brass
    precinct compass ring, brushed gold Coffee Bean Police Shield wall crest, subtle
    animated amber/blue patrol beacon accents, three interactive glowing dispatch
    consoles (Patrol Map, Coffeenomics, Patrol Rankings), and Coffee Cop on duty
    at the front precinct dais.
*/

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import gsap from 'gsap';
import * as THREE from 'three';
import { COFFEE_BUILDING } from '../../config/buildings/coffee';
import { InteractiveObject } from './InteractiveObject';
import { BuildingSignage } from '../buildings/BuildingSignage';
import { CharacterAnchorSlot } from '../buildings/CharacterAnchorSlot';
import { preloadCharacter } from '../characters/LanzarCharacter';
import {
  createPlasterTextures,
  createTerrazzoTextures,
  createWalnutTextures
} from './shared/atomicMaterials';

// =====================================
// Constants & Establishing Framing
// =====================================

const ESTABLISHING_CAM = new THREE.Vector3(0.32, 2.24, 5.25);
const ESTABLISHING_TARGET = new THREE.Vector3(0.0, 1.25, -1.25);

// =====================================
// Props
// =====================================

interface CoffeePrecinctInteriorProps {
  activeObjectId: string | null;
  hoveredObjectId: string | null;
  reducedMotion: boolean;
  onSelectObject: (id: string) => void;
  onHoverObject: (id: string | null) => void;
  onExitInterior: () => void;
}

// =====================================
// Procedural Dispatch Console Textures
// =====================================

function createPrecinctScreenTexture(
  title: string,
  subtitle: string,
  lines: string[],
  accent: string
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 460;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#140f0b';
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

  ctx.fillStyle = '#261910';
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
  ctx.fillStyle = '#f8efe2';
  lines.forEach((line, i) => {
    ctx.fillText(line, 32, 184 + i * 54);
  });

  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  ctx.strokeRect(14, 14, c.width - 28, c.height - 28);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createShieldCrestTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#182436';
  ctx.fillRect(0, 0, 512, 512);

  // Outer brass ring
  ctx.strokeStyle = '#f4bc36';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(256, 256, 224, 0, Math.PI * 2);
  ctx.stroke();

  // Shield silhouette
  ctx.fillStyle = '#f4bc36';
  ctx.beginPath();
  ctx.moveTo(256, 92);
  ctx.lineTo(366, 134);
  ctx.lineTo(352, 272);
  ctx.lineTo(256, 386);
  ctx.lineTo(160, 272);
  ctx.lineTo(146, 134);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#3b2112';
  ctx.beginPath();
  ctx.moveTo(256, 118);
  ctx.lineTo(344, 152);
  ctx.lineTo(332, 266);
  ctx.lineTo(256, 358);
  ctx.lineTo(180, 266);
  ctx.lineTo(168, 152);
  ctx.closePath();
  ctx.fill();

  // Coffee bean icon
  ctx.save();
  ctx.translate(256, 228);
  ctx.rotate(-0.32);
  ctx.fillStyle = '#f4bc36';
  ctx.beginPath();
  ctx.ellipse(0, 0, 44, 62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3b2112';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(4, -52);
  ctx.bezierCurveTo(-16, -16, 16, 18, -4, 52);
  ctx.stroke();
  ctx.restore();

  ctx.font = '700 38px "Share Tech Mono", monospace';
  ctx.fillStyle = '#fbf7ee';
  ctx.textAlign = 'center';
  ctx.fillText('COFFEE PD', 256, 434);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// =====================================
// Component
// =====================================

export default function CoffeePrecinctInterior({
  activeObjectId,
  hoveredObjectId,
  reducedMotion,
  onSelectObject,
  onHoverObject,
  onExitInterior
}: CoffeePrecinctInteriorProps) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const flyTweenRef = useRef<gsap.core.Tween | null>(null);
  const amberRef = useRef<THREE.MeshStandardMaterial>(null);
  const blueRef = useRef<THREE.MeshStandardMaterial>(null);
  const [coffeeCopMode, setCoffeeCopMode] = useState<'idle' | 'greet' | 'talk'>('idle');

  const objects = COFFEE_BUILDING.interior?.objects ?? [];
  const getObj = (id: string) => objects.find((o) => o.id === id);
  const isActive = (id: string) => activeObjectId === id || hoveredObjectId === id;

  const terrazzo = useMemo(() => createTerrazzoTextures(4, 4, '#2b211c'), []);
  const plaster = useMemo(() => createPlasterTextures(3, 2), []);
  const walnut = useMemo(() => createWalnutTextures(2, 2), []);

  const textures = useMemo(() => {
    return {
      patrolMap: createPrecinctScreenTexture(
        'PATROL MAP DISPATCH',
        'STIRMYCOFFEE.COM/MAP // LIVE',
        [
          '19,000+ Coffee Shop Locations',
          'Speed & Order Accuracy Ratings',
          'Location Never Stored or Shared',
          'Join the Penguin Patrol Free'
        ],
        '#f59e0b'
      ),
      coffeenomics: createPrecinctScreenTexture(
        'COFFEENOMICS VAULT',
        'PATROL RECORDS & ANALYTICS',
        [
          'Track Bad vs. Great Cup Patterns',
          'Independent MA-Built Platform',
          'Only Data Collected: Your Vote',
          'Accountability One Cup at a Time'
        ],
        '#38bdf8'
      ),
      rankings: createPrecinctScreenTexture(
        'PATROL RANKINGS',
        'COFFEE SCOUTS & RECOGNITION',
        [
          'Top Nationwide Coffee Scouts',
          'Personal My Record Tracking',
          'Android / Capacitor Mobile App',
          'QCC Student of the Month (2026)'
        ],
        '#f46b45'
      ),
      crest: createShieldCrestTexture()
    };
  }, []);

  useEffect(() => {
    preloadCharacter('coffee-cop', 'hero');
  }, []);

  useEffect(() => {
    return () => {
      terrazzo.dispose();
      plaster.dispose();
      walnut.dispose();
      Object.values(textures).forEach((t) => t.dispose());
    };
  }, [terrazzo, plaster, walnut, textures]);

  // Smooth camera focus when switching stations
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    flyTweenRef.current?.kill();

    const targetObj = objects.find((o) => o.id === activeObjectId);
    const targetY =
      targetObj?.id === 'coffee-records'
        ? 1.32
        : Math.max(0.95, (targetObj?.position[1] ?? 0) + 0.92);
    const endTarget = targetObj
      ? new THREE.Vector3(targetObj.position[0], targetY, targetObj.position[2])
      : ESTABLISHING_TARGET.clone();
    const endPos = targetObj
      ? endTarget.clone().add(new THREE.Vector3(...targetObj.cameraOffset))
      : ESTABLISHING_CAM.clone();

    if (activeObjectId === 'coffee-cop-podium') {
      setCoffeeCopMode('talk');
    } else if (hoveredObjectId === 'coffee-cop-podium') {
      setCoffeeCopMode('greet');
    } else {
      setCoffeeCopMode('idle');
    }

    const startPos = camera.position.clone();
    const startTarget = controls.target.clone();
    const proxy = { t: 0 };
    flyTweenRef.current = gsap.to(proxy, {
      t: 1,
      duration: reducedMotion ? 0.01 : 0.78,
      ease: 'power3.inOut',
      onUpdate: () => {
        camera.position.lerpVectors(startPos, endPos, proxy.t);
        controls.target.lerpVectors(startTarget, endTarget, proxy.t);
        controls.update();
      }
    });
  }, [activeObjectId, hoveredObjectId, camera, objects, reducedMotion]);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    const pulseA = 0.55 + 0.45 * Math.sin(t * 4.4);
    const pulseB = 0.55 + 0.45 * Math.sin(t * 4.4 + Math.PI);
    if (amberRef.current) amberRef.current.emissiveIntensity = 0.6 + pulseA * 1.4;
    if (blueRef.current) blueRef.current.emissiveIntensity = 0.6 + pulseB * 1.4;
  });

  return (
    <>
      <color attach="background" args={['#141923']} />
      <fog attach="fog" args={['#141923', 11, 24]} />

      <Environment resolution={128} frames={1}>
        <Lightformer intensity={1.8} color="#fff1d6" position={[0, 6, 3]} scale={[12, 4, 1]} rotation={[Math.PI / 2, 0, 0]} />
        <Lightformer intensity={1.1} color="#f59e0b" position={[-6, 3, 2]} scale={[5, 3, 1]} rotation={[0, Math.PI / 2, 0]} />
        <Lightformer intensity={1.0} color="#38bdf8" position={[6, 3, 2]} scale={[5, 3, 1]} rotation={[0, -Math.PI / 2, 0]} />
      </Environment>

      <ambientLight intensity={0.48} color="#f5e6d3" />
      <hemisphereLight args={['#ffe8c2', '#261b16', 0.62]} />
      <directionalLight position={[4.5, 6.2, 5.0]} intensity={1.9} color="#fff3dc" />
      <directionalLight position={[-4.5, 3.2, 2.5]} intensity={0.9} color="#7dd3fc" />

      {/* Floor — Espresso Terrazzo with Brass Precinct Compass Ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <circleGeometry args={[7.4, 56]} />
        <meshStandardMaterial map={terrazzo.map} bumpMap={terrazzo.bumpMap} bumpScale={0.012} roughness={0.46} metalness={0.08} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.012, -0.35]}>
        <torusGeometry args={[2.35, 0.032, 10, 64]} />
        <meshStandardMaterial color="#f4bc36" metalness={0.82} roughness={0.22} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.012, -0.35]}>
        <torusGeometry args={[1.65, 0.02, 8, 56]} />
        <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.45} />
      </mesh>

      {/* Curved Back Precinct Wall (Warm Cream Plaster + Walnut Wainscoting) */}
      <mesh position={[0, 1.85, -3.55]}>
        <boxGeometry args={[9.4, 3.7, 0.24]} />
        <meshStandardMaterial map={plaster.map} roughness={0.84} />
      </mesh>
      <mesh position={[0, 0.56, -3.40]}>
        <boxGeometry args={[9.2, 1.12, 0.08]} />
        <meshStandardMaterial map={walnut.map} roughnessMap={walnut.roughnessMap} roughness={0.54} />
      </mesh>
      {/* Navy-cobalt precinct stripe band */}
      <mesh position={[0, 1.16, -3.38]}>
        <boxGeometry args={[9.2, 0.14, 0.09]} />
        <meshStandardMaterial color="#182b46" roughness={0.42} />
      </mesh>
      <mesh position={[0, 1.24, -3.37]}>
        <boxGeometry args={[9.2, 0.03, 0.095]} />
        <meshStandardMaterial color="#f4bc36" metalness={0.8} roughness={0.24} />
      </mesh>

      {/* Side Precinct Walls */}
      <mesh position={[-4.65, 1.85, -0.45]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[6.4, 3.7, 0.24]} />
        <meshStandardMaterial map={plaster.map} roughness={0.84} />
      </mesh>
      <mesh position={[4.65, 1.85, -0.45]} rotation={[0, -Math.PI / 2, 0]}>
        <boxGeometry args={[6.4, 3.7, 0.24]} />
        <meshStandardMaterial map={plaster.map} roughness={0.84} />
      </mesh>

      {/* Coffee Police Shield Crest & Overhead Marquee */}
      <mesh position={[0, 2.68, -3.39]}>
        <circleGeometry args={[0.44, 48]} />
        <meshBasicMaterial map={textures.crest} toneMapped={false} />
      </mesh>
      <BuildingSignage
        text="COFFEE POLICE PRECINCT"
        accentColor="#f59e0b"
        active
        position={[0, 3.36, -3.28]}
        width={2.65}
        height={0.4}
        showStanchions={false}
      />

      {/* Overhead Patrol Beacon Light Bar (Amber & Blue Alternating Pulse) */}
      <group position={[0, 3.58, -1.6]}>
        <mesh>
          <boxGeometry args={[1.9, 0.1, 0.24]} />
          <meshStandardMaterial color="#182b46" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[-0.58, -0.02, 0]}>
          <boxGeometry args={[0.62, 0.1, 0.22]} />
          <meshStandardMaterial ref={amberRef} color="#f59e0b" emissive="#f59e0b" emissiveIntensity={1.2} />
        </mesh>
        <mesh position={[0.58, -0.02, 0]}>
          <boxGeometry args={[0.62, 0.1, 0.22]} />
          <meshStandardMaterial ref={blueRef} color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.2} />
        </mesh>
      </group>

      {/* 1. Patrol Map Dispatch Board */}
      {(() => {
        const obj = getObj('coffee-dispatch');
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
            <mesh position={[0, 0.46, 0]}>
              <boxGeometry args={[1.64, 0.92, 0.56]} />
              <meshStandardMaterial map={walnut.map} roughnessMap={walnut.roughnessMap} roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.94, 0.02]}>
              <boxGeometry args={[1.74, 0.08, 0.66]} />
              <meshStandardMaterial color="#f5efe2" roughness={0.34} />
            </mesh>
            <mesh position={[0, 1.48, -0.06]} rotation={[-0.08, 0, 0]}>
              <boxGeometry args={[1.56, 0.92, 0.1]} />
              <meshStandardMaterial color="#182b46" />
            </mesh>
            <mesh position={[0, 1.48, 0.0]} rotation={[-0.08, 0, 0]}>
              <planeGeometry args={[1.44, 0.82]} />
              <meshBasicMaterial map={textures.patrolMap} toneMapped={false} />
            </mesh>
          </InteractiveObject>
        );
      })()}

      {/* 2. Coffeenomics Records Vault */}
      {(() => {
        const obj = getObj('coffee-records');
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
            <mesh position={[0, 0.46, 0]}>
              <boxGeometry args={[1.74, 0.92, 0.58]} />
              <meshStandardMaterial color="#182b46" roughness={0.4} metalness={0.22} />
            </mesh>
            <mesh position={[0, 0.94, 0.02]}>
              <boxGeometry args={[1.84, 0.08, 0.68]} />
              <meshStandardMaterial color="#e8decb" roughness={0.34} />
            </mesh>
            <mesh position={[0, 1.48, -0.06]} rotation={[-0.06, 0, 0]}>
              <boxGeometry args={[1.64, 0.94, 0.1]} />
              <meshStandardMaterial color="#2b1b12" />
            </mesh>
            <mesh position={[0, 1.48, 0.0]} rotation={[-0.06, 0, 0]}>
              <planeGeometry args={[1.52, 0.84]} />
              <meshBasicMaterial map={textures.coffeenomics} toneMapped={false} />
            </mesh>
          </InteractiveObject>
        );
      })()}

      {/* 3. Patrol Rankings & My Record Station */}
      {(() => {
        const obj = getObj('coffee-rankings');
        if (!obj) return null;
        return (
          <InteractiveObject
            id={obj.id}
            position={obj.position}
            rotation={[0, -0.38, 0]}
            active={isActive(obj.id)}
            accentColor={obj.accentColor}
            reducedMotion={reducedMotion}
            onSelect={() => onSelectObject(obj.id)}
            onHover={(h) => onHoverObject(h ? obj.id : null)}
          >
            <mesh position={[0, 0.46, 0]}>
              <boxGeometry args={[1.64, 0.92, 0.56]} />
              <meshStandardMaterial color="#c45638" roughness={0.42} metalness={0.1} />
            </mesh>
            <mesh position={[0, 0.94, 0.02]}>
              <boxGeometry args={[1.74, 0.08, 0.66]} />
              <meshStandardMaterial color="#f5efe2" roughness={0.34} />
            </mesh>
            <mesh position={[0, 1.48, -0.06]} rotation={[-0.08, 0, 0]}>
              <boxGeometry args={[1.56, 0.92, 0.1]} />
              <meshStandardMaterial color="#182b46" />
            </mesh>
            <mesh position={[0, 1.48, 0.0]} rotation={[-0.08, 0, 0]}>
              <planeGeometry args={[1.44, 0.82]} />
              <meshBasicMaterial map={textures.rankings} toneMapped={false} />
            </mesh>
          </InteractiveObject>
        );
      })()}

      {/* 4. Coffee Cop's Precinct Liaison Dais (Hero 3D GLB!) */}
      {(() => {
        const obj = getObj('coffee-cop-podium');
        if (!obj) return null;
        return (
          <group position={obj.position}>
            <mesh position={[0, 0.055, 0]}>
              <cylinderGeometry args={[0.88, 0.96, 0.11, 36]} />
              <meshStandardMaterial color="#e8decb" roughness={0.4} metalness={0.12} />
            </mesh>
            <mesh position={[0, 0.112, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.88, 0.022, 10, 44]} />
              <meshStandardMaterial color="#f4bc36" metalness={0.82} roughness={0.22} />
            </mesh>
            <CharacterAnchorSlot
              characterId="coffee-cop"
              mode={coffeeCopMode}
              accentColor={obj.accentColor}
              position={[0, 0.11, 0]}
              rotation={[0, 0.48, 0]}
              reducedMotion={reducedMotion}
              conceptReady={Boolean(obj.characterConceptReady)}
              onClick={() => onSelectObject(obj.id)}
              onHover={(h) => onHoverObject(h ? obj.id : null)}
            />
          </group>
        );
      })()}

      {/* 5. Precinct Doorway Exit */}
      {(() => {
        const obj = getObj('coffee-exit');
        if (!obj) return null;
        return (
          <InteractiveObject
            id={obj.id}
            position={obj.position}
            rotation={[0, -0.68, 0]}
            active={isActive(obj.id)}
            accentColor={obj.accentColor}
            reducedMotion={reducedMotion}
            onSelect={onExitInterior}
            onHover={(h) => onHoverObject(h ? obj.id : null)}
          >
            <mesh position={[0, 1.12, 0]}>
              <boxGeometry args={[1.18, 2.24, 0.18]} />
              <meshStandardMaterial color="#182b46" roughness={0.38} metalness={0.28} />
            </mesh>
            <mesh position={[0, 1.08, 0.1]}>
              <boxGeometry args={[0.92, 1.98, 0.04]} />
              <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={isActive(obj.id) ? 0.9 : 0.35} />
            </mesh>
          </InteractiveObject>
        );
      })()}

      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        minDistance={1.9}
        maxDistance={7.6}
        maxPolarAngle={Math.PI * 0.49}
        minPolarAngle={Math.PI * 0.16}
        target={[ESTABLISHING_TARGET.x, ESTABLISHING_TARGET.y, ESTABLISHING_TARGET.z]}
      />
    </>
  );
}
