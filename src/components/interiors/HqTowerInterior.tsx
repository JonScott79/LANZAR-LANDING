/*
    HqTowerInterior.tsx

    Lazy-loaded bespoke 3D Googie Space Tower Observation Deck inside LANZAR HQ.

    Responsibilities

    - Render circular mid-century Observation Deck, curved panoramic glass viewport,
      ribbed Googie ceiling dome, suspended golden starburst chandelier, and terrazzo floor
    - Render all 6 interactive stations driven by src/config/buildings/hq.ts
    - Mount Mina's CharacterAnchorSlot (conceptReady=false, zero placeholder figurine)
    - Smoothly glide the interior camera to inspect any selected station
    - Dispose generated CanvasTextures cleanly on unmount
*/

import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import gsap from 'gsap';
import * as THREE from 'three';
import { HQ_BUILDING } from '../../config/buildings/hq';
import { InteractiveObject } from './InteractiveObject';
import { BuildingSignage } from '../buildings/BuildingSignage';
import { CharacterAnchorSlot } from '../buildings/CharacterAnchorSlot';

// =====================================
// Props
// =====================================

interface HqTowerInteriorProps {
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

  ctx.fillStyle = '#07111e';
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.strokeStyle = 'rgba(245, 196, 68, 0.16)';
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

  ctx.fillStyle = '#0e2238';
  ctx.fillRect(0, 0, c.width, 72);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 68, c.width, 5);

  ctx.font = '700 32px "Share Tech Mono", monospace';
  ctx.fillStyle = '#fbf7ee';
  ctx.fillText(title, 30, 46);

  ctx.font = '700 22px "Share Tech Mono", monospace';
  ctx.fillStyle = accent;
  ctx.fillText(subtitle, 30, 124);

  ctx.font = '500 26px "Space Grotesk", sans-serif';
  ctx.fillStyle = '#e2e8f0';
  lines.forEach((line, i) => {
    ctx.fillText(line, 34, 184 + i * 52);
  });

  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  ctx.strokeRect(14, 14, c.width - 28, c.height - 28);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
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
  const tweenRef = useRef<gsap.core.Tween | null>(null);

  const objects = HQ_BUILDING.interior?.objects ?? [];

  const textures = useMemo(() => {
    return {
      story: createScreenTexture(
        'STORY ARCHIVE',
        'THE FUTURE THEY IMAGINED // 01–10',
        [
          '01  The Future They Imagined',
          '02  We Build Tomorrow',
          '03  Technology Should Help People',
          '04–10  Full 10-Chapter Archive'
        ],
        '#f5c444'
      ),
      blog: createScreenTexture(
        'MISSION LOG // SYS.01',
        'FIELD NOTES • TRANSMISSIONS 001–007',
        [
          '001  The Future We Imagined',
          '002  Building In Public',
          '005  Catting the Code',
          '007  Free Is Harder Than It Sounds'
        ],
        '#38bdf8'
      ),
      contact: createScreenTexture(
        'DIRECT DISPATCH',
        'HUMAN IN THE LOOP // HUDSON, MA',
        [
          'Email:  jon@lanzar.me',
          'Phone:  (508) 571-8819',
          'Book:   Consultation Briefing',
          'Alert:  The LANZAR Dispatch'
        ],
        '#f46b45'
      ),
      compliance: createScreenTexture(
        'COMPLIANCE TERMINAL',
        'DRAFT POLICY — PENDING REVIEW',
        [
          '/privacy   Privacy Policy (Draft)',
          '/terms     Terms of Service (Draft)',
          'Status:    Founder & Legal Review',
          'Contact:   jon@lanzar.me'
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
    const arr = new Float32Array(180 * 3);
    for (let i = 0; i < 180; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.45 + 0.1;
      const r = 10 + Math.random() * 8;
      arr[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
      arr[i * 3 + 1] = Math.cos(phi) * r * 0.7 + 0.5;
      arr[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r;
    }
    return arr;
  }, []);

  // Smooth camera glide when switching stations (rAF guard ensures controls are ready on deep links)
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

      const target = new THREE.Vector3(obj.position[0], obj.position[1] + 0.85, obj.position[2]);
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
    if (chandelierRef.current) {
      chandelierRef.current.rotation.y += dt * 0.22;
    }
    if (reelLeftRef.current) reelLeftRef.current.rotation.z -= dt * 1.4;
    if (reelRightRef.current) reelRightRef.current.rotation.z -= dt * 1.4;
  });

  const isActive = (id: string) => activeObjectId === id || hoveredObjectId === id;

  const getObj = (id: string) => objects.find((o) => o.id === id);

  return (
    <>
      <color attach="background" args={['#07101c']} />

      {/* Warm mid-century key + cool panoramic twilight fill */}
      <ambientLight intensity={0.48} color="#fde6c4" />
      <hemisphereLight args={['#7dd3fc', '#241c17', 0.55]} />
      <pointLight position={[0, 3.3, 0]} intensity={3.2} distance={14} decay={1.6} color="#ffebb8" />
      <directionalLight position={[-4, 4, 5]} intensity={1.1} color="#fff2d6" />
      <directionalLight position={[4, 2, -5]} intensity={0.85} color="#38bdf8" />

      {/* Outer starry skyline visible through panoramic Googie glass */}
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={180}
            array={starPositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial color="#fbf7ee" size={0.09} sizeAttenuation />
      </points>

      {/* Mid-century slate-navy terrazzo floor with inlaid cream, gold & coral orbital rings */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <cylinderGeometry args={[4.45, 4.65, 0.12, 48]} />
        <meshStandardMaterial color="#182b3f" roughness={0.52} metalness={0.14} />
      </mesh>
      <mesh position={[0, 0.012, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.1, 0.05, 8, 64]} />
        <meshStandardMaterial color="#e6dcc8" roughness={0.42} metalness={0.15} />
      </mesh>
      <mesh position={[0, 0.015, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.95, 0.028, 8, 64]} />
        <meshStandardMaterial color="#f5c444" metalness={0.62} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.015, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.95, 0.055, 8, 64]} />
        <meshStandardMaterial color="#f46b45" roughness={0.42} />
      </mesh>

      {/* Low perimeter mid-century parapet wall & panoramic glass ring */}
      <mesh position={[0, 0.42, 0]}>
        <cylinderGeometry args={[4.38, 4.38, 0.84, 48, 1, true]} />
        <meshStandardMaterial color="#102133" roughness={0.5} metalness={0.25} side={THREE.BackSide} />
      </mesh>
      <mesh position={[0, 0.86, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[4.36, 0.08, 10, 56]} />
        <meshStandardMaterial color="#f5c444" metalness={0.55} roughness={0.3} />
      </mesh>
      <mesh position={[0, 2.05, 0]}>
        <cylinderGeometry args={[4.36, 4.36, 2.38, 48, 1, true]} />
        <meshStandardMaterial
          color="#38bdf8"
          transparent
          opacity={0.09}
          roughness={0.1}
          metalness={0.35}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* Sweeping Googie curved structural ribs framing the panoramic view */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const angle = (i / 8) * Math.PI * 2;
        return (
          <group key={i} rotation={[0, angle, 0]}>
            <mesh position={[4.12, 2.15, 0]} rotation={[0, 0, 0.24]}>
              <boxGeometry args={[0.14, 2.95, 0.22]} />
              <meshStandardMaterial color="#fbf7ee" roughness={0.42} metalness={0.18} />
            </mesh>
            <mesh position={[2.8, 3.65, 0]} rotation={[0, 0, 1.05]}>
              <boxGeometry args={[0.12, 2.95, 0.18]} />
              <meshStandardMaterial color="#fbf7ee" roughness={0.42} metalness={0.18} />
            </mesh>
            <mesh position={[4.02, 1.4, 0]} rotation={[0, 0, 0.24]}>
              <boxGeometry args={[0.04, 1.25, 0.06]} />
              <meshStandardMaterial color="#f46b45" roughness={0.45} />
            </mesh>
          </group>
        );
      })}

      {/* Saucer ceiling cap + suspended golden Atomic starburst chandelier */}
      <mesh position={[0, 4.25, 0]}>
        <cylinderGeometry args={[1.65, 2.9, 0.26, 32]} />
        <meshStandardMaterial color="#162c44" roughness={0.45} metalness={0.3} />
      </mesh>
      <group ref={chandelierRef} position={[0, 3.45, 0]}>
        <mesh>
          <sphereGeometry args={[0.2, 16, 16]} />
          <meshStandardMaterial
            color="#fef08a"
            emissive="#f5c444"
            emissiveIntensity={2.0}
            roughness={0.2}
          />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 6) * Math.PI * 2;
          return (
            <group key={i} rotation={[0, a, Math.PI / 2]}>
              <mesh position={[0, 0.42, 0]}>
                <cylinderGeometry args={[0.012, 0.02, 0.78, 8]} />
                <meshStandardMaterial color="#f5c444" metalness={0.7} roughness={0.25} />
              </mesh>
              <mesh position={[0, 0.82, 0]}>
                <sphereGeometry args={[0.055, 10, 10]} />
                <meshStandardMaterial
                  color="#fff3d1"
                  emissive="#f46b45"
                  emissiveIntensity={1.9}
                />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Physical illuminated marquee overhead */}
      <BuildingSignage
        text="LANZAR HEADQUARTERS"
        accentColor="#f5c444"
        active
        position={[0, 2.85, -3.55]}
        width={2.6}
        height={0.5}
      />

      {/* 1. Story Archive Console */}
      {(() => {
        const obj = getObj('story-archive');
        if (!obj) return null;
        return (
          <InteractiveObject
            id={obj.id}
            position={obj.position}
            rotation={[0, 0.58, 0]}
            active={isActive(obj.id)}
            accentColor={obj.accentColor}
            reducedMotion={reducedMotion}
            onSelect={() => onSelectObject(obj.id)}
            onHover={(h) => onHoverObject(h ? obj.id : null)}
          >
            <mesh position={[0, 0.46, 0]}>
              <boxGeometry args={[1.38, 0.92, 0.62]} />
              <meshStandardMaterial color="#162c44" roughness={0.45} metalness={0.3} />
            </mesh>
            <mesh position={[0, 0.95, 0]}>
              <boxGeometry args={[1.48, 0.08, 0.72]} />
              <meshStandardMaterial color="#fbf7ee" roughness={0.4} />
            </mesh>
            <mesh position={[0, 1.38, -0.08]} rotation={[-0.12, 0, 0]}>
              <boxGeometry args={[1.36, 0.84, 0.1]} />
              <meshStandardMaterial color="#102133" roughness={0.38} metalness={0.35} />
            </mesh>
            <mesh position={[0, 1.38, -0.025]} rotation={[-0.12, 0, 0]}>
              <planeGeometry args={[1.24, 0.72]} />
              <meshBasicMaterial map={textures.story} />
            </mesh>
            {/* Archive cassette shelf pods */}
            {[-0.45, -0.15, 0.15, 0.45].map((x) => (
              <mesh key={x} position={[x, 0.55, 0.32]}>
                <boxGeometry args={[0.22, 0.16, 0.06]} />
                <meshStandardMaterial color="#f5c444" metalness={0.45} roughness={0.3} />
              </mesh>
            ))}
          </InteractiveObject>
        );
      })()}

      {/* 2. Mission Log Broadcast Desk */}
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
            reducedMotion={reducedMotion}
            onSelect={() => onSelectObject(obj.id)}
            onHover={(h) => onHoverObject(h ? obj.id : null)}
          >
            {/* Curved broadcast console desk */}
            <mesh position={[0, 0.44, 0]}>
              <boxGeometry args={[1.95, 0.88, 0.74]} />
              <meshStandardMaterial color="#fbf7ee" roughness={0.45} />
            </mesh>
            <mesh position={[0, 0.88, 0]}>
              <boxGeometry args={[2.06, 0.07, 0.82]} />
              <meshStandardMaterial color="#162c44" metalness={0.4} roughness={0.32} />
            </mesh>
            {/* Main transmission screen */}
            <mesh position={[0, 1.36, -0.16]}>
              <boxGeometry args={[1.55, 0.92, 0.1]} />
              <meshStandardMaterial color="#102133" roughness={0.35} />
            </mesh>
            <mesh position={[0, 1.36, -0.105]}>
              <planeGeometry args={[1.42, 0.8]} />
              <meshBasicMaterial map={textures.blog} />
            </mesh>
            {/* Spinning reel-to-reel tape deck */}
            <mesh ref={reelLeftRef} position={[-0.66, 0.98, 0.24]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.14, 0.14, 0.05, 16]} />
              <meshStandardMaterial color="#38bdf8" metalness={0.5} roughness={0.3} />
            </mesh>
            <mesh ref={reelRightRef} position={[-0.3, 0.98, 0.24]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.14, 0.14, 0.05, 16]} />
              <meshStandardMaterial color="#f5c444" metalness={0.5} roughness={0.3} />
            </mesh>
            {/* Brass broadcast microphone */}
            <mesh position={[0.62, 1.05, 0.2]}>
              <cylinderGeometry args={[0.015, 0.02, 0.28, 8]} />
              <meshStandardMaterial color="#f5c444" metalness={0.7} roughness={0.22} />
            </mesh>
            <mesh position={[0.62, 1.21, 0.2]}>
              <sphereGeometry args={[0.055, 12, 12]} />
              <meshStandardMaterial color="#f46b45" emissive="#f46b45" emissiveIntensity={0.6} />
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
            rotation={[0, -0.62, 0]}
            active={isActive(obj.id)}
            accentColor={obj.accentColor}
            reducedMotion={reducedMotion}
            onSelect={() => onSelectObject(obj.id)}
            onHover={(h) => onHoverObject(h ? obj.id : null)}
          >
            <mesh position={[0, 0.44, 0]}>
              <boxGeometry args={[1.32, 0.88, 0.6]} />
              <meshStandardMaterial color="#162c44" roughness={0.44} />
            </mesh>
            <mesh position={[0, 0.9, 0]}>
              <boxGeometry args={[1.42, 0.07, 0.68]} />
              <meshStandardMaterial color="#f46b45" roughness={0.38} />
            </mesh>
            <mesh position={[0, 1.34, -0.08]} rotation={[-0.1, 0, 0]}>
              <boxGeometry args={[1.28, 0.8, 0.09]} />
              <meshStandardMaterial color="#102133" />
            </mesh>
            <mesh position={[0, 1.34, -0.03]} rotation={[-0.1, 0, 0]}>
              <planeGeometry args={[1.18, 0.68]} />
              <meshBasicMaterial map={textures.contact} />
            </mesh>
            {/* Beacon handset */}
            <mesh position={[0.42, 1.0, 0.16]}>
              <cylinderGeometry args={[0.04, 0.055, 0.14, 12]} />
              <meshStandardMaterial
                color="#fef08a"
                emissive="#f46b45"
                emissiveIntensity={1.6}
              />
            </mesh>
          </InteractiveObject>
        );
      })()}

      {/* 4. Compliance Terminal */}
      {(() => {
        const obj = getObj('compliance-terminal');
        if (!obj) return null;
        return (
          <InteractiveObject
            id={obj.id}
            position={obj.position}
            rotation={[0, -2.15, 0]}
            active={isActive(obj.id)}
            accentColor={obj.accentColor}
            reducedMotion={reducedMotion}
            onSelect={() => onSelectObject(obj.id)}
            onHover={(h) => onHoverObject(h ? obj.id : null)}
          >
            <mesh position={[0, 0.56, 0]}>
              <boxGeometry args={[0.96, 1.12, 0.44]} />
              <meshStandardMaterial color="#fbf7ee" roughness={0.44} />
            </mesh>
            <mesh position={[0, 1.34, 0]}>
              <boxGeometry args={[1.08, 0.72, 0.12]} />
              <meshStandardMaterial color="#102133" roughness={0.35} />
            </mesh>
            <mesh position={[0, 1.34, 0.066]}>
              <planeGeometry args={[0.96, 0.6]} />
              <meshBasicMaterial map={textures.compliance} />
            </mesh>
          </InteractiveObject>
        );
      })()}

      {/* 5. Mina's Ambassador Podium — CharacterAnchorSlot (conceptReady=false) */}
      {(() => {
        const obj = getObj('mina-podium');
        if (!obj) return null;
        return (
          <CharacterAnchorSlot
            characterId="mina"
            position={obj.position}
            rotation={[0, 0.45, 0]}
            mode={isActive(obj.id) ? 'greet' : 'idle'}
            reducedMotion={reducedMotion}
            conceptReady={false}
            accentColor={obj.accentColor}
            onClick={() => onSelectObject(obj.id)}
            onHover={(h) => onHoverObject(h ? obj.id : null)}
          />
        );
      })()}

      {/* 6. Sky-Lift Airlock Exit */}
      {(() => {
        const obj = getObj('hq-exit');
        if (!obj) return null;
        return (
          <InteractiveObject
            id={obj.id}
            position={obj.position}
            rotation={[0, 2.25, 0]}
            active={isActive(obj.id)}
            accentColor={obj.accentColor}
            reducedMotion={reducedMotion}
            onSelect={onExitInterior}
            onHover={(h) => onHoverObject(h ? obj.id : null)}
          >
            <mesh position={[0, 0.96, 0]}>
              <boxGeometry args={[1.22, 1.92, 0.28]} />
              <meshStandardMaterial color="#162c44" roughness={0.42} metalness={0.35} />
            </mesh>
            <mesh position={[0, 0.92, 0.145]}>
              <boxGeometry args={[0.88, 1.62, 0.04]} />
              <meshStandardMaterial
                color="#f46b45"
                emissive="#f46b45"
                emissiveIntensity={isActive(obj.id) ? 1.8 : 0.7}
                roughness={0.28}
              />
            </mesh>
            <mesh position={[0, 1.86, 0.16]}>
              <boxGeometry args={[1.05, 0.1, 0.08]} />
              <meshStandardMaterial
                color="#f5c444"
                emissive="#f5c444"
                emissiveIntensity={1.2}
              />
            </mesh>
          </InteractiveObject>
        );
      })()}

      <OrbitControls
        ref={controlsRef}
        target={[0, 0.95, -0.55]}
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        minDistance={2.0}
        maxDistance={3.85}
        minPolarAngle={Math.PI * 0.2}
        maxPolarAngle={Math.PI * 0.56}
        onStart={() => tweenRef.current?.kill()}
      />
    </>
  );
}
