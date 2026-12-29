/*
    WebStudioInterior.tsx

    Lazy-loaded bespoke 3D Butterfly-Roof Design Studio interior for LANZAR Web Studio.

    Responsibilities

    - Render sweeping mid-century butterfly roof with central skylight clerestory,
      panoramic glass walls, twilight starfield, dark slate blueprint floor, and saucer pendants
    - Render all 8 interactive studio stations driven by src/config/buildings/web-studio.ts
    - Mount Penny's CharacterAnchorSlot (conceptReady=false, zero placeholder figurine)
    - Smoothly glide camera on station selection while keeping it inside the glass walls
    - Dispose generated procedural CanvasTextures cleanly on unmount
*/

import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import gsap from 'gsap';
import * as THREE from 'three';
import { WEB_STUDIO_BUILDING } from '../../config/buildings/web-studio';
import { InteractiveObject } from './InteractiveObject';
import { BuildingSignage } from '../buildings/BuildingSignage';
import { CharacterAnchorSlot } from '../buildings/CharacterAnchorSlot';
import { preloadCharacter } from '../characters/LanzarCharacter';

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

  // Subtle architectural blueprint grid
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
  return tex;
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

  const objects = WEB_STUDIO_BUILDING.interior?.objects ?? [];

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
      Object.values(textures).forEach((tex) => tex.dispose());
    };
  }, [textures]);

  const starPositions = useMemo(() => {
    const arr = new Float32Array(180 * 3);
    for (let i = 0; i < 180; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.45 + 0.08;
      const r = 10.5 + Math.random() * 8;
      arr[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
      arr[i * 3 + 1] = Math.cos(phi) * r * 0.72 + 0.6;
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

      const target = new THREE.Vector3(obj.position[0], obj.position[1] + 0.88, obj.position[2]);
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
    if (modelRocketRef.current) {
      modelRocketRef.current.rotation.y += dt * 0.55;
      modelRocketRef.current.position.y = 1.18 + Math.sin(state.clock.elapsedTime * 2.1) * 0.04;
    }
    if (pendantPulseRef.current) {
      const mat = pendantPulseRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 1.4 + Math.sin(state.clock.elapsedTime * 1.6) * 0.25;
    }
  });

  const isActive = (id: string) => activeObjectId === id || hoveredObjectId === id;
  const getObj = (id: string) => objects.find((o) => o.id === id);

  return (
    <>
      <color attach="background" args={['#08111e']} />

      {/* Warm mid-century studio lighting + cool skylight clerestory fill */}
      <ambientLight intensity={0.48} color="#fdecd4" />
      <hemisphereLight args={['#bae6fd', '#1c2432', 0.6]} />
      <pointLight position={[0, 3.25, -0.4]} intensity={3.1} distance={15} decay={1.5} color="#fff1d6" />
      <directionalLight position={[-4, 4.5, 4]} intensity={1.15} color="#ffefd5" />
      <directionalLight position={[4.5, 2.5, -4]} intensity={0.9} color="#38bdf8" />

      {/* Twilight starfield visible through panoramic glass walls */}
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={180}
            array={starPositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial color="#fbf7ee" size={0.085} sizeAttenuation />
      </points>

      {/* Deep charcoal-navy mid-century blueprint floor with coral, teal & gold inlays */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <cylinderGeometry args={[4.6, 4.8, 0.12, 48]} />
        <meshStandardMaterial color="#162436" roughness={0.55} metalness={0.14} />
      </mesh>
      <mesh position={[0, 0.012, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.95, 0.045, 8, 64]} />
        <meshStandardMaterial color="#e6dcc8" roughness={0.42} metalness={0.18} />
      </mesh>
      <mesh position={[0, 0.014, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.05, 0.032, 8, 64]} />
        <meshStandardMaterial color="#14b8a6" roughness={0.4} metalness={0.25} />
      </mesh>
      <mesh position={[0, 0.015, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[4.1, 0.055, 8, 64]} />
        <meshStandardMaterial color="#f46b45" roughness={0.4} />
      </mesh>
      {/* Subtle architectural floor draft lines */}
      <mesh position={[0, 0.011, 0]}>
        <boxGeometry args={[8.1, 0.008, 0.03]} />
        <meshStandardMaterial color="#f5c444" metalness={0.55} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.011, 0]}>
        <boxGeometry args={[0.03, 0.008, 8.1]} />
        <meshStandardMaterial color="#f5c444" metalness={0.55} roughness={0.3} />
      </mesh>

      {/* Low perimeter mid-century parapet wall + brass cap + panoramic studio glass */}
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[4.5, 4.5, 0.8, 48, 1, true]} />
        <meshStandardMaterial color="#0f1f30" roughness={0.52} metalness={0.2} side={THREE.BackSide} />
      </mesh>
      <mesh position={[0, 0.82, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[4.48, 0.075, 10, 56]} />
        <meshStandardMaterial color="#f5c444" metalness={0.62} roughness={0.28} />
      </mesh>
      <mesh position={[0, 2.02, 0]}>
        <cylinderGeometry args={[4.46, 4.46, 2.4, 48, 1, true]} />
        <meshStandardMaterial
          color="#7dd3fc"
          transparent
          opacity={0.07}
          roughness={0.1}
          metalness={0.3}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* Window mullions placed cleanly away from primary camera sightlines */}
      {[0.38, 1.18, 1.98, 2.75, 3.55, 4.35, 5.1, 5.88].map((angle, i) => (
        <group key={i} rotation={[0, angle, 0]}>
          <mesh position={[4.38, 2.15, 0]}>
            <boxGeometry args={[0.09, 2.8, 0.14]} />
            <meshStandardMaterial color="#fbf7ee" roughness={0.42} metalness={0.16} />
          </mesh>
          <mesh position={[4.31, 1.65, 0]}>
            <boxGeometry args={[0.04, 1.5, 0.06]} />
            <meshStandardMaterial color="#f46b45" roughness={0.42} />
          </mesh>
        </group>
      ))}

      {/* Sweeping BUTTERFLY ROOF canopies sloping upward to outer coral & teal wings */}
      <group position={[0, 3.65, 0]}>
        {/* Left butterfly wing (coral outer trim) */}
        <mesh position={[-2.45, 0.25, 0]} rotation={[0, 0, -0.22]}>
          <boxGeometry args={[5.2, 0.18, 9.2]} />
          <meshStandardMaterial color="#1d3247" roughness={0.46} metalness={0.18} />
        </mesh>
        <mesh position={[-4.55, 0.68, 0]} rotation={[0, 0, -0.22]}>
          <boxGeometry args={[0.24, 0.24, 9.25]} />
          <meshStandardMaterial color="#f46b45" roughness={0.36} />
        </mesh>

        {/* Right butterfly wing (retro teal outer trim) */}
        <mesh position={[2.45, 0.25, 0]} rotation={[0, 0, 0.22]}>
          <boxGeometry args={[5.2, 0.18, 9.2]} />
          <meshStandardMaterial color="#1d3247" roughness={0.46} metalness={0.18} />
        </mesh>
        <mesh position={[4.55, 0.68, 0]} rotation={[0, 0, 0.22]}>
          <boxGeometry args={[0.24, 0.24, 9.25]} />
          <meshStandardMaterial color="#14b8a6" roughness={0.36} />
        </mesh>

        {/* Central golden skylight clerestory spine */}
        <mesh position={[0, -0.26, 0]}>
          <boxGeometry args={[0.42, 0.2, 9.0]} />
          <meshStandardMaterial
            color="#fde68a"
            emissive="#f5c444"
            emissiveIntensity={1.1}
            roughness={0.28}
          />
        </mesh>
        {/* Warm cream mid-century rafters spanning both wings */}
        {[-2.8, -0.9, 1.0, 2.9].map((z) => (
          <group key={z}>
            <mesh position={[-2.25, 0.11, z]} rotation={[0, 0, -0.22]}>
              <boxGeometry args={[4.6, 0.12, 0.16]} />
              <meshStandardMaterial color="#e6dcc8" roughness={0.45} />
            </mesh>
            <mesh position={[2.25, 0.11, z]} rotation={[0, 0, 0.22]}>
              <boxGeometry args={[4.6, 0.12, 0.16]} />
              <meshStandardMaterial color="#e6dcc8" roughness={0.45} />
            </mesh>
          </group>
        ))}

        {/* Two suspended Atomic Age saucer pendant lamps */}
        {[-1.55, 1.55].map((x, idx) => (
          <group key={x} position={[x, -0.58, -0.7]}>
            <mesh position={[0, 0.36, 0]}>
              <cylinderGeometry args={[0.014, 0.014, 0.72, 8]} />
              <meshStandardMaterial color="#f5c444" metalness={0.7} roughness={0.24} />
            </mesh>
            <mesh>
              <cylinderGeometry args={[0.16, 0.44, 0.14, 24]} />
              <meshStandardMaterial color="#fbf7ee" roughness={0.34} metalness={0.2} />
            </mesh>
            <mesh ref={idx === 0 ? pendantPulseRef : undefined} position={[0, -0.07, 0]}>
              <sphereGeometry args={[0.12, 14, 14]} />
              <meshStandardMaterial
                color="#fef08a"
                emissive="#f5c444"
                emissiveIntensity={1.55}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Overhead illuminated marquee signage */}
      <BuildingSignage
        text="LANZAR WEB STUDIO"
        accentColor="#f46b45"
        active
        position={[0, 2.24, -3.55]}
        width={2.15}
        height={0.42}
      />

      {/* 1. Capabilities Wall */}
      {(() => {
        const obj = getObj('capabilities-wall');
        if (!obj) return null;
        return (
          <InteractiveObject
            id={obj.id}
            position={obj.position}
            rotation={[0, 0.56, 0]}
            active={isActive(obj.id)}
            accentColor={obj.accentColor}
            reducedMotion={reducedMotion}
            onSelect={() => onSelectObject(obj.id)}
            onHover={(h) => onHoverObject(h ? obj.id : null)}
          >
            <mesh position={[0, 0.52, 0]}>
              <boxGeometry args={[1.65, 1.04, 0.42]} />
              <meshStandardMaterial color="#162c44" roughness={0.44} metalness={0.25} />
            </mesh>
            <mesh position={[0, 1.06, 0]}>
              <boxGeometry args={[1.76, 0.08, 0.5]} />
              <meshStandardMaterial color="#f46b45" roughness={0.36} />
            </mesh>
            <mesh position={[0, 1.56, -0.05]} rotation={[-0.08, 0, 0]}>
              <boxGeometry args={[1.62, 0.94, 0.1]} />
              <meshStandardMaterial color="#0f1f30" roughness={0.34} />
            </mesh>
            <mesh position={[0, 1.56, 0.01]} rotation={[-0.08, 0, 0]}>
              <planeGeometry args={[1.48, 0.84]} />
              <meshBasicMaterial map={textures.capabilities} />
            </mesh>
            {/* 5 glowing capability indicator tiles */}
            {[-0.56, -0.28, 0, 0.28, 0.56].map((x, idx) => (
              <mesh key={x} position={[x, 0.62, 0.22]}>
                <boxGeometry args={[0.2, 0.18, 0.05]} />
                <meshStandardMaterial
                  color={['#f46b45', '#38bdf8', '#f5c444', '#14b8a6', '#5eead4'][idx]}
                  emissive={['#f46b45', '#38bdf8', '#f5c444', '#14b8a6', '#14b8a6'][idx]}
                  emissiveIntensity={isActive(obj.id) ? 1.4 : 0.65}
                />
              </mesh>
            ))}
          </InteractiveObject>
        );
      })()}

      {/* 2. Active Missions / Portfolio Gallery */}
      {(() => {
        const obj = getObj('portfolio-gallery');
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
            <mesh position={[0, 0.44, 0]}>
              <boxGeometry args={[2.0, 0.88, 0.72]} />
              <meshStandardMaterial color="#fbf7ee" roughness={0.42} />
            </mesh>
            <mesh position={[0, 0.9, 0]}>
              <boxGeometry args={[2.12, 0.07, 0.8]} />
              <meshStandardMaterial color="#162c44" metalness={0.4} roughness={0.3} />
            </mesh>
            <mesh position={[0, 1.42, -0.18]}>
              <boxGeometry args={[1.68, 0.98, 0.1]} />
              <meshStandardMaterial color="#0f1f30" roughness={0.34} />
            </mesh>
            <mesh position={[0, 1.42, -0.125]}>
              <planeGeometry args={[1.54, 0.86]} />
              <meshBasicMaterial map={textures.portfolio} />
            </mesh>
            {/* Rotating miniature display rocket sculpture */}
            <group ref={modelRocketRef} position={[0.74, 1.18, 0.18]}>
              <mesh>
                <cylinderGeometry args={[0.045, 0.068, 0.28, 12]} />
                <meshStandardMaterial color="#fbf7ee" metalness={0.45} roughness={0.28} />
              </mesh>
              <mesh position={[0, 0.18, 0]}>
                <coneGeometry args={[0.045, 0.12, 12]} />
                <meshStandardMaterial color="#f46b45" emissive="#f46b45" emissiveIntensity={0.7} />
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

      {/* 3. Pricing Console */}
      {(() => {
        const obj = getObj('pricing-console');
        if (!obj) return null;
        return (
          <InteractiveObject
            id={obj.id}
            position={obj.position}
            rotation={[0, -0.58, 0]}
            active={isActive(obj.id)}
            accentColor={obj.accentColor}
            reducedMotion={reducedMotion}
            onSelect={() => onSelectObject(obj.id)}
            onHover={(h) => onHoverObject(h ? obj.id : null)}
          >
            <mesh position={[0, 0.44, 0]}>
              <boxGeometry args={[1.5, 0.88, 0.62]} />
              <meshStandardMaterial color="#162c44" roughness={0.44} />
            </mesh>
            <mesh position={[0, 0.9, 0]}>
              <boxGeometry args={[1.6, 0.07, 0.7]} />
              <meshStandardMaterial color="#f5c444" roughness={0.34} metalness={0.3} />
            </mesh>
            <mesh position={[0, 1.4, -0.08]} rotation={[-0.1, 0, 0]}>
              <boxGeometry args={[1.44, 0.86, 0.1]} />
              <meshStandardMaterial color="#0f1f30" />
            </mesh>
            <mesh position={[0, 1.4, -0.025]} rotation={[-0.1, 0, 0]}>
              <planeGeometry args={[1.32, 0.76]} />
              <meshBasicMaterial map={textures.pricing} />
            </mesh>
            {/* 4 flat-rate selector dials */}
            {[-0.48, -0.16, 0.16, 0.48].map((x, idx) => (
              <mesh key={x} position={[x, 0.98, 0.2]}>
                <cylinderGeometry args={[0.065, 0.072, 0.08, 16]} />
                <meshStandardMaterial
                  color={['#f46b45', '#f5c444', '#38bdf8', '#14b8a6'][idx]}
                  metalness={0.45}
                  roughness={0.28}
                />
              </mesh>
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
            rotation={[0, 1.45, 0]}
            active={isActive(obj.id)}
            accentColor={obj.accentColor}
            reducedMotion={reducedMotion}
            onSelect={() => onSelectObject(obj.id)}
            onHover={(h) => onHoverObject(h ? obj.id : null)}
          >
            <mesh position={[-0.55, 0.42, 0]}>
              <boxGeometry args={[0.1, 0.84, 0.56]} />
              <meshStandardMaterial color="#e6dcc8" roughness={0.48} />
            </mesh>
            <mesh position={[0.55, 0.42, 0]}>
              <boxGeometry args={[0.1, 0.84, 0.56]} />
              <meshStandardMaterial color="#e6dcc8" roughness={0.48} />
            </mesh>
            <mesh position={[0, 0.9, 0]} rotation={[0.22, 0, 0]}>
              <boxGeometry args={[1.48, 0.08, 0.84]} />
              <meshStandardMaterial color="#162c44" roughness={0.38} />
            </mesh>
            <mesh position={[0, 0.96, 0]} rotation={[-Math.PI / 2 + 0.22, 0, 0]}>
              <planeGeometry args={[1.34, 0.72]} />
              <meshBasicMaterial map={textures.brief} />
            </mesh>
            {/* Rolled blueprint cylinders */}
            <mesh position={[-0.52, 0.62, 0.14]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.045, 0.045, 0.48, 12]} />
              <meshStandardMaterial color="#fbf7ee" roughness={0.5} />
            </mesh>
            <mesh position={[0.42, 1.18, -0.28]}>
              <sphereGeometry args={[0.07, 12, 12]} />
              <meshStandardMaterial
                color="#5eead4"
                emissive="#14b8a6"
                emissiveIntensity={1.6}
              />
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
            rotation={[0, -1.45, 0]}
            active={isActive(obj.id)}
            accentColor={obj.accentColor}
            reducedMotion={reducedMotion}
            onSelect={() => onSelectObject(obj.id)}
            onHover={(h) => onHoverObject(h ? obj.id : null)}
          >
            <mesh position={[0, 0.42, 0]}>
              <boxGeometry args={[1.36, 0.84, 0.62]} />
              <meshStandardMaterial color="#5c3d2e" roughness={0.62} />
            </mesh>
            <mesh position={[0, 0.86, 0]}>
              <boxGeometry args={[1.44, 0.06, 0.68]} />
              <meshStandardMaterial color="#e6dcc8" roughness={0.42} />
            </mesh>
            <mesh position={[0, 1.32, -0.08]}>
              <boxGeometry args={[1.24, 0.78, 0.1]} />
              <meshStandardMaterial color="#0f1f30" />
            </mesh>
            <mesh position={[0, 1.32, -0.024]}>
              <planeGeometry args={[1.14, 0.68]} />
              <meshBasicMaterial map={textures.meetJon} />
            </mesh>
            {/* Studio coffee mug */}
            <mesh position={[0.48, 0.96, 0.16]}>
              <cylinderGeometry args={[0.055, 0.05, 0.12, 12]} />
              <meshStandardMaterial color="#f46b45" roughness={0.38} />
            </mesh>
          </InteractiveObject>
        );
      })()}

      {/* 6. Consultation Terminal */}
      {(() => {
        const obj = getObj('consultation-terminal');
        if (!obj) return null;
        return (
          <InteractiveObject
            id={obj.id}
            position={obj.position}
            rotation={[0, -2.32, 0]}
            active={isActive(obj.id)}
            accentColor={obj.accentColor}
            reducedMotion={reducedMotion}
            onSelect={() => onSelectObject(obj.id)}
            onHover={(h) => onHoverObject(h ? obj.id : null)}
          >
            <mesh position={[0, 0.5, 0]}>
              <boxGeometry args={[1.08, 1.0, 0.52]} />
              <meshStandardMaterial color="#162c44" roughness={0.4} metalness={0.3} />
            </mesh>
            <mesh position={[0, 1.28, -0.04]} rotation={[-0.1, 0, 0]}>
              <boxGeometry args={[1.18, 0.74, 0.1]} />
              <meshStandardMaterial color="#0f1f30" />
            </mesh>
            <mesh position={[0, 1.28, 0.02]} rotation={[-0.1, 0, 0]}>
              <planeGeometry args={[1.06, 0.62]} />
              <meshBasicMaterial map={textures.consult} />
            </mesh>
            {/* Glowing coral launch button */}
            <mesh position={[0, 1.04, 0.16]}>
              <cylinderGeometry args={[0.085, 0.095, 0.07, 16]} />
              <meshStandardMaterial
                color="#f46b45"
                emissive="#f46b45"
                emissiveIntensity={isActive(obj.id) ? 2.4 : 1.1}
              />
            </mesh>
          </InteractiveObject>
        );
      })()}

      {/* 7. Penny's Creative Station — CharacterAnchorSlot (conceptReady=false) */}
      {(() => {
        const obj = getObj('penny-podium');
        if (!obj) return null;
        return (
          <CharacterAnchorSlot
            characterId="penny"
            position={obj.position}
            rotation={[0, 0.45, 0]}
            mode={isActive(obj.id) ? 'greet' : 'idle'}
            reducedMotion={reducedMotion}
            conceptReady={true}
            accentColor={obj.accentColor}
            onClick={() => onSelectObject(obj.id)}
            onHover={(h) => onHoverObject(h ? obj.id : null)}
          />
        );
      })()}

      {/* 8. Courtyard Airlock Exit */}
      {(() => {
        const obj = getObj('studio-exit');
        if (!obj) return null;
        return (
          <InteractiveObject
            id={obj.id}
            position={obj.position}
            rotation={[0, 2.28, 0]}
            active={isActive(obj.id)}
            accentColor={obj.accentColor}
            reducedMotion={reducedMotion}
            onSelect={onExitInterior}
            onHover={(h) => onHoverObject(h ? obj.id : null)}
          >
            <mesh position={[0, 0.96, 0]}>
              <boxGeometry args={[1.18, 1.92, 0.28]} />
              <meshStandardMaterial color="#162c44" roughness={0.4} metalness={0.35} />
            </mesh>
            <mesh position={[0, 0.92, 0.145]}>
              <boxGeometry args={[0.84, 1.62, 0.04]} />
              <meshStandardMaterial
                color="#14b8a6"
                emissive="#14b8a6"
                emissiveIntensity={isActive(obj.id) ? 1.85 : 0.72}
                roughness={0.28}
              />
            </mesh>
            <mesh position={[0, 1.86, 0.16]}>
              <boxGeometry args={[1.02, 0.1, 0.08]} />
              <meshStandardMaterial
                color="#f46b45"
                emissive="#f46b45"
                emissiveIntensity={1.25}
              />
            </mesh>
          </InteractiveObject>
        );
      })()}

      <OrbitControls
        ref={controlsRef}
        target={[0, 0.95, -0.5]}
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        minDistance={2.0}
        maxDistance={3.95}
        minPolarAngle={Math.PI * 0.2}
        maxPolarAngle={Math.PI * 0.56}
        onStart={() => tweenRef.current?.kill()}
      />
    </>
  );
}
