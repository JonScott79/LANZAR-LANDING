/*
    LanzarIdInterior.tsx

    Lazy-loaded bespoke 3D Identity Atrium interior for the LANZAR ID Complex.

    Responsibilities

    - Render distinct cobalt-blue, cream, red & gold Atomic Age Identity Atrium with
      vaulted arches, overhead golden oculus ring, radiating floor conduits, and a
      suspended rotating holographic Identity Core
    - Render all 8 interactive stations driven by src/config/buildings/lanzar-id.ts
    - Mount Stella's exclusive CharacterAnchorSlot (conceptReady=false, zero portrait/mannequin)
    - Smoothly glide camera on station changes with rAF controls-readiness guard
    - Dispose procedural CanvasTextures cleanly on unmount
*/

import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import gsap from 'gsap';
import * as THREE from 'three';
import { LANZAR_ID_BUILDING } from '../../config/buildings/lanzar-id';
import { InteractiveObject } from './InteractiveObject';
import { BuildingSignage } from '../buildings/BuildingSignage';
import { CharacterAnchorSlot } from '../buildings/CharacterAnchorSlot';
import { preloadCharacter } from '../characters/LanzarCharacter';

// =====================================
// Props
// =====================================

interface LanzarIdInteriorProps {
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

function createIdentityScreenTexture(
  title: string,
  subtitle: string,
  lines: string[],
  accent: string
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 460;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#071326';
  ctx.fillRect(0, 0, c.width, c.height);

  // Subtle concentric security grid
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

  ctx.fillStyle = '#0e284a';
  ctx.fillRect(0, 0, c.width, 74);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 70, c.width, 5);

  ctx.font = '700 31px "Share Tech Mono", monospace';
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
  return tex;
}

// =====================================
// Component
// =====================================

export default function LanzarIdInterior({
  activeObjectId,
  hoveredObjectId,
  reducedMotion,
  onSelectObject,
  onHoverObject,
  onExitInterior
}: LanzarIdInteriorProps) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const coreOuterRef = useRef<THREE.Mesh>(null);
  const coreMidRef = useRef<THREE.Mesh>(null);
  const coreCrystalRef = useRef<THREE.Mesh>(null);
  const shieldRef = useRef<THREE.Mesh>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);

  const objects = LANZAR_ID_BUILDING.interior?.objects ?? [];

  const textures = useMemo(() => {
    return {
      authServer: createIdentityScreenTexture(
        'AUTH SERVER CENTRAL',
        'MULTI-TENANT OIDC INFRASTRUCTURE',
        [
          'Issuer:  https://auth.lanzar.me',
          'Signing: RS256 + Public JWKS',
          'Grants:  auth_code + refresh_token',
          'PKCE:    S256 Enforced'
        ],
        '#38bdf8'
      ),
      developers: createIdentityScreenTexture(
        'DEVELOPER GATEWAY',
        'STANDARDS-BASED INTEGRATION',
        [
          '01  Inspect OIDC Discovery & JWKS',
          '02  Register Redirect URI Allowlist',
          '03  Wire Auth Code + PKCE S256',
          '04  Verify RS256 Token Claims'
        ],
        '#14b8a6'
      ),
      pricing: createIdentityScreenTexture(
        'IDENTITY PLANS',
        'PLANNED COMMERCIAL PRICING',
        [
          'Developer $0     • 3 apps  / 1k MAU',
          'Launch $29.99    • 10 apps / 10k MAU',
          'Growth $99.99    • 25 apps / 50k MAU',
          'Scale $299.99 • Enterprise Custom'
        ],
        '#f5c444'
      ),
      docs: createIdentityScreenTexture(
        'OIDC DOCUMENTATION',
        'LIVE DISCOVERY // AUTH-API.LANZAR.ME',
        [
          '/oauth/authorize   (PKCE S256)',
          '/oauth/token       (RS256)',
          '/oauth/userinfo    (openid/profile)',
          '/.well-known/jwks.json'
        ],
        '#38bdf8'
      ),
      myAccount: createIdentityScreenTexture(
        'MY LANZAR HUB',
        'UNIFIED USER ACCOUNT EXPERIENCE',
        [
          'Profile • Bio • Avatar Identity',
          'Universal TOTP MFA + Recovery Codes',
          'Device Sessions • Sign Out Everywhere',
          'Portal • Pythos • Tickets • Threadline'
        ],
        '#f46b45'
      ),
      security: createIdentityScreenTexture(
        'SECURITY & TRUST',
        'SERVER-ENFORCED BOUNDARIES',
        [
          '60s Single-Use Authorization Codes',
          'AES-256-GCM Encrypted TOTP Secrets',
          'Constant-Time TOTP + Replay Defense',
          '3-Tier Session Revocation'
        ],
        '#ef4444'
      )
    };
  }, []);

  useEffect(() => {
    preloadCharacter('stella', 'hero');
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

  // Smooth camera glide when switching stations (rAF guard ensures controls ready on deep links)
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

  useFrame((_, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    if (coreOuterRef.current) {
      coreOuterRef.current.rotation.y += dt * 0.45;
      coreOuterRef.current.rotation.x += dt * 0.18;
    }
    if (coreMidRef.current) {
      coreMidRef.current.rotation.z -= dt * 0.55;
      coreMidRef.current.rotation.y -= dt * 0.25;
    }
    if (coreCrystalRef.current) {
      coreCrystalRef.current.rotation.y += dt * 0.7;
    }
    if (shieldRef.current) {
      shieldRef.current.rotation.y += dt * 0.65;
    }
  });

  const isActive = (id: string) => activeObjectId === id || hoveredObjectId === id;
  const getObj = (id: string) => objects.find((o) => o.id === id);

  return (
    <>
      <color attach="background" args={['#061021']} />

      {/* Crisp cobalt-and-gold atrium illumination */}
      <ambientLight intensity={0.46} color="#dbeafe" />
      <hemisphereLight args={['#93c5fd', '#101f36', 0.62]} />
      <pointLight position={[0, 3.3, -0.35]} intensity={3.2} distance={15} decay={1.5} color="#fff3cf" />
      <directionalLight position={[-4, 4.5, 4]} intensity={1.15} color="#e0f2fe" />
      <directionalLight position={[4.5, 2.5, -4]} intensity={0.95} color="#f5c444" />

      {/* Outer deep-space starfield visible above the cobalt parapet */}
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

      {/* Midnight-cobalt atrium floor with cream, gold & Stella-red identity conduits */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <cylinderGeometry args={[4.6, 4.8, 0.12, 48]} />
        <meshStandardMaterial color="#0d1e36" roughness={0.48} metalness={0.28} />
      </mesh>
      <mesh position={[0, 0.012, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.65, 0.045, 8, 64]} />
        <meshStandardMaterial color="#fbf7ee" roughness={0.36} metalness={0.25} />
      </mesh>
      <mesh position={[0, 0.014, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.85, 0.036, 8, 64]} />
        <meshStandardMaterial color="#38bdf8" emissive="#1d4ed8" emissiveIntensity={0.45} />
      </mesh>
      <mesh position={[0, 0.016, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[4.05, 0.05, 8, 64]} />
        <meshStandardMaterial color="#ef4444" roughness={0.38} />
      </mesh>
      {/* Radiating brass conduit spokes linking the central core to perimeter stations */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <mesh key={i} position={[0, 0.011, 0]} rotation={[0, (i * Math.PI) / 3, 0]}>
          <boxGeometry args={[8.0, 0.008, 0.04]} />
          <meshStandardMaterial color="#f5c444" metalness={0.65} roughness={0.28} />
        </mesh>
      ))}

      {/* Cobalt & brushed-steel perimeter knee wall + brass cap + panoramic dome glass */}
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[4.5, 4.5, 0.8, 48, 1, true]} />
        <meshStandardMaterial color="#102542" roughness={0.46} metalness={0.32} side={THREE.BackSide} />
      </mesh>
      <mesh position={[0, 0.82, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[4.48, 0.075, 10, 56]} />
        <meshStandardMaterial color="#f5c444" metalness={0.68} roughness={0.26} />
      </mesh>
      <mesh position={[0, 2.02, 0]}>
        <cylinderGeometry args={[4.46, 4.46, 2.4, 48, 1, true]} />
        <meshStandardMaterial
          color="#60a5fa"
          transparent
          opacity={0.07}
          roughness={0.1}
          metalness={0.35}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* Vaulted cobalt-and-cream mid-century atrium arches curving to the golden Oculus Ring */}
      {[0.38, 1.18, 1.98, 2.75, 3.55, 4.35, 5.1, 5.88].map((angle, i) => (
        <group key={i} rotation={[0, angle, 0]}>
          <mesh position={[4.3, 2.05, 0]}>
            <boxGeometry args={[0.12, 2.7, 0.16]} />
            <meshStandardMaterial color="#fbf7ee" roughness={0.4} metalness={0.2} />
          </mesh>
          <mesh position={[4.22, 1.75, 0]}>
            <boxGeometry args={[0.045, 1.65, 0.06]} />
            <meshStandardMaterial color="#1d4ed8" roughness={0.36} metalness={0.3} />
          </mesh>
          <mesh position={[2.85, 3.7, 0]} rotation={[0, 0, 1.12]}>
            <boxGeometry args={[0.14, 3.1, 0.18]} />
            <meshStandardMaterial color="#1e3a8a" roughness={0.4} metalness={0.3} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 4.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.62, 0.1, 12, 48]} />
        <meshStandardMaterial
          color="#fde68a"
          emissive="#f5c444"
          emissiveIntensity={1.15}
          metalness={0.65}
          roughness={0.24}
        />
      </mesh>

      {/* Central Suspended Holographic Identity Core (elevated cleanly above marquee sightlines) */}
      <group position={[0, 3.16, -0.35]}>
        <mesh ref={coreOuterRef}>
          <torusGeometry args={[0.42, 0.022, 10, 48]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#38bdf8"
            emissiveIntensity={1.4}
            metalness={0.6}
            roughness={0.2}
          />
        </mesh>
        <mesh ref={coreMidRef} rotation={[Math.PI / 3, 0, 0]}>
          <torusGeometry args={[0.3, 0.02, 10, 42]} />
          <meshStandardMaterial
            color="#f5c444"
            emissive="#f5c444"
            emissiveIntensity={1.3}
            metalness={0.68}
            roughness={0.2}
          />
        </mesh>
        <mesh ref={coreCrystalRef}>
          <octahedronGeometry args={[0.13, 0]} />
          <meshStandardMaterial
            color="#ef4444"
            emissive="#ef4444"
            emissiveIntensity={1.55}
            metalness={0.45}
            roughness={0.18}
          />
        </mesh>
      </group>

      {/* Pre-tuned overhead illuminated marquee signage (zero tablet top-bar collision) */}
      <BuildingSignage
        text="LANZAR ID COMPLEX"
        accentColor="#38bdf8"
        active
        position={[0, 2.24, -3.55]}
        width={2.15}
        height={0.42}
      />

      {/* 1. Auth Server Central */}
      {(() => {
        const obj = getObj('auth-server-central');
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
            <mesh position={[0, 0.5, 0]}>
              <boxGeometry args={[1.6, 1.0, 0.46]} />
              <meshStandardMaterial color="#102542" roughness={0.4} metalness={0.35} />
            </mesh>
            <mesh position={[0, 1.02, 0]}>
              <boxGeometry args={[1.7, 0.08, 0.54]} />
              <meshStandardMaterial color="#38bdf8" roughness={0.34} metalness={0.4} />
            </mesh>
            <mesh position={[0, 1.54, -0.06]} rotation={[-0.08, 0, 0]}>
              <boxGeometry args={[1.56, 0.92, 0.1]} />
              <meshStandardMaterial color="#0b1a30" roughness={0.32} />
            </mesh>
            <mesh position={[0, 1.54, 0.0]} rotation={[-0.08, 0, 0]}>
              <planeGeometry args={[1.44, 0.82]} />
              <meshBasicMaterial map={textures.authServer} />
            </mesh>
            {/* Twin glowing cobalt server columns */}
            {[-0.64, 0.64].map((x) => (
              <mesh key={x} position={[x, 0.62, 0.25]}>
                <cylinderGeometry args={[0.045, 0.045, 0.62, 12]} />
                <meshStandardMaterial
                  color="#7dd3fc"
                  emissive="#38bdf8"
                  emissiveIntensity={isActive(obj.id) ? 1.8 : 0.75}
                />
              </mesh>
            ))}
          </InteractiveObject>
        );
      })()}

      {/* 2. Developer Gateway */}
      {(() => {
        const obj = getObj('developer-gateway');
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
              <boxGeometry args={[1.95, 0.88, 0.72]} />
              <meshStandardMaterial color="#fbf7ee" roughness={0.42} />
            </mesh>
            <mesh position={[0, 0.9, 0]}>
              <boxGeometry args={[2.06, 0.07, 0.8]} />
              <meshStandardMaterial color="#1d4ed8" metalness={0.42} roughness={0.3} />
            </mesh>
            <mesh position={[0, 1.42, -0.18]}>
              <boxGeometry args={[1.66, 0.96, 0.1]} />
              <meshStandardMaterial color="#0b1a30" roughness={0.32} />
            </mesh>
            <mesh position={[0, 1.42, -0.124]}>
              <planeGeometry args={[1.52, 0.84]} />
              <meshBasicMaterial map={textures.developers} />
            </mesh>
            {/* Glowing keycard reader pad */}
            <mesh position={[0.68, 0.97, 0.2]}>
              <boxGeometry args={[0.26, 0.06, 0.18]} />
              <meshStandardMaterial
                color="#5eead4"
                emissive="#14b8a6"
                emissiveIntensity={isActive(obj.id) ? 1.8 : 0.8}
              />
            </mesh>
          </InteractiveObject>
        );
      })()}

      {/* 3. Identity Plans Console (5 stepped tier bars) */}
      {(() => {
        const obj = getObj('identity-plans');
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
              <boxGeometry args={[1.54, 0.88, 0.62]} />
              <meshStandardMaterial color="#102542" roughness={0.42} metalness={0.32} />
            </mesh>
            <mesh position={[0, 0.9, 0]}>
              <boxGeometry args={[1.64, 0.07, 0.7]} />
              <meshStandardMaterial color="#f5c444" roughness={0.32} metalness={0.42} />
            </mesh>
            <mesh position={[0, 1.4, -0.08]} rotation={[-0.1, 0, 0]}>
              <boxGeometry args={[1.46, 0.86, 0.1]} />
              <meshStandardMaterial color="#0b1a30" />
            </mesh>
            <mesh position={[0, 1.4, -0.025]} rotation={[-0.1, 0, 0]}>
              <planeGeometry args={[1.34, 0.76]} />
              <meshBasicMaterial map={textures.pricing} />
            </mesh>
            {/* 5 stepped acrylic plan indicator bars */}
            {[-0.5, -0.25, 0, 0.25, 0.5].map((x, idx) => {
              const h = 0.07 + idx * 0.035;
              const colors = ['#38bdf8', '#14b8a6', '#f5c444', '#f46b45', '#ef4444'];
              return (
                <mesh key={x} position={[x, 0.935 + h / 2, 0.22]}>
                  <boxGeometry args={[0.14, h, 0.08]} />
                  <meshStandardMaterial
                    color={colors[idx]}
                    emissive={colors[idx]}
                    emissiveIntensity={isActive(obj.id) ? 1.4 : 0.65}
                  />
                </mesh>
              );
            })}
          </InteractiveObject>
        );
      })()}

      {/* 4. OIDC Documentation Terminal */}
      {(() => {
        const obj = getObj('oidc-docs-terminal');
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
            <mesh position={[0, 0.46, 0]}>
              <boxGeometry args={[1.32, 0.92, 0.58]} />
              <meshStandardMaterial color="#1e3a8a" roughness={0.4} metalness={0.35} />
            </mesh>
            <mesh position={[0, 0.96, 0]} rotation={[0.24, 0, 0]}>
              <boxGeometry args={[1.44, 0.08, 0.8]} />
              <meshStandardMaterial color="#fbf7ee" roughness={0.38} />
            </mesh>
            <mesh position={[0, 1.02, 0]} rotation={[-Math.PI / 2 + 0.24, 0, 0]}>
              <planeGeometry args={[1.3, 0.68]} />
              <meshBasicMaterial map={textures.docs} />
            </mesh>
          </InteractiveObject>
        );
      })()}

      {/* 5. My LANZAR Account Hub */}
      {(() => {
        const obj = getObj('my-lanzar-portal');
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
            <mesh position={[0, 0.46, 0]}>
              <boxGeometry args={[1.36, 0.92, 0.56]} />
              <meshStandardMaterial color="#fbf7ee" roughness={0.42} />
            </mesh>
            <mesh position={[0, 1.32, -0.06]}>
              <boxGeometry args={[1.28, 0.8, 0.1]} />
              <meshStandardMaterial color="#0b1a30" />
            </mesh>
            <mesh position={[0, 1.32, -0.004]}>
              <planeGeometry args={[1.18, 0.7]} />
              <meshBasicMaterial map={textures.myAccount} />
            </mesh>
            {/* Illuminated identity ring arch */}
            <mesh position={[0, 1.76, -0.06]}>
              <torusGeometry args={[0.52, 0.032, 10, 32, Math.PI]} />
              <meshStandardMaterial
                color="#f46b45"
                emissive="#f46b45"
                emissiveIntensity={isActive(obj.id) ? 1.8 : 0.7}
              />
            </mesh>
          </InteractiveObject>
        );
      })()}

      {/* 6. Security & Trust Terminal */}
      {(() => {
        const obj = getObj('security-trust-terminal');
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
              <boxGeometry args={[1.12, 1.0, 0.52]} />
              <meshStandardMaterial color="#102542" roughness={0.4} metalness={0.35} />
            </mesh>
            <mesh position={[0, 1.28, -0.04]} rotation={[-0.1, 0, 0]}>
              <boxGeometry args={[1.2, 0.74, 0.1]} />
              <meshStandardMaterial color="#0b1a30" />
            </mesh>
            <mesh position={[0, 1.28, 0.02]} rotation={[-0.1, 0, 0]}>
              <planeGeometry args={[1.08, 0.62]} />
              <meshBasicMaterial map={textures.security} />
            </mesh>
            {/* Rotating red/gold faceted shield prism */}
            <mesh ref={shieldRef} position={[0, 1.88, -0.02]}>
              <octahedronGeometry args={[0.14, 0]} />
              <meshStandardMaterial
                color="#ef4444"
                emissive="#ef4444"
                emissiveIntensity={isActive(obj.id) ? 2.2 : 1.0}
                metalness={0.5}
                roughness={0.2}
              />
            </mesh>
          </InteractiveObject>
        );
      })()}

      {/* 7. Stella's Ambassador Station — CharacterAnchorSlot (conceptReady=false) */}
      {(() => {
        const obj = getObj('stella-podium');
        if (!obj) return null;
        return (
          <CharacterAnchorSlot
            characterId="stella"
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

      {/* 8. Security Airlock Exit */}
      {(() => {
        const obj = getObj('id-exit');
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
              <meshStandardMaterial color="#102542" roughness={0.4} metalness={0.35} />
            </mesh>
            <mesh position={[0, 0.92, 0.145]}>
              <boxGeometry args={[0.84, 1.62, 0.04]} />
              <meshStandardMaterial
                color="#38bdf8"
                emissive="#38bdf8"
                emissiveIntensity={isActive(obj.id) ? 1.85 : 0.72}
                roughness={0.28}
              />
            </mesh>
            <mesh position={[0, 1.86, 0.16]}>
              <boxGeometry args={[1.02, 0.1, 0.08]} />
              <meshStandardMaterial
                color="#ef4444"
                emissive="#ef4444"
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
