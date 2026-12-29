/*
    LanzarIdInterior.tsx

    Phase 2E-3 bespoke 3D interior: LANZAR ID Complex — Cryptographic Vault & Bilateral Concourse.

    Design Direction: Symmetric 1955 Swiss-Bank-meets-NASA identity security concourse.

    Responsibilities

    - Render deep sapphire-slate terrazzo bilateral concourse with inlaid cream-marble walkway,
      circular Vault Rotunda inlay, 10 instanced cobalt-and-cream vaulted portal arches,
      central golden skylight spine, monumental rear 3D circular vault door with rotating
      brass wheel, and sapphire twilight metropolis cyclorama
    - Mount two proud bulkhead museum exhibits: Cryptographic Security (GalleryLightboxFrame)
      and backlit OIDC + PKCE S256 protocol flow wall plaque
    - Preserve all 8 interactive stations driven by src/config/buildings/lanzar-id.ts and
      Stella's exclusive live Phase 2D Blender .glb character
    - Open on a wide architectural establishing shot before station zoom clicks
    - Dispose all generated CanvasTextures and loaded WebP textures cleanly on unmount
*/

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import gsap from 'gsap';
import * as THREE from 'three';
import { LANZAR_ID_BUILDING } from '../../config/buildings/lanzar-id';
import { InteractiveObject } from './InteractiveObject';
import { BuildingSignage } from '../buildings/BuildingSignage';
import { CharacterAnchorSlot } from '../buildings/CharacterAnchorSlot';
import { preloadCharacter } from '../characters/LanzarCharacter';
import { createPlasterTextures, createTerrazzoTextures } from './shared/atomicMaterials';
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
const ESTABLISHING_TARGET = new THREE.Vector3(0.0, 1.42, -1.25);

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
// Procedural Screen & Flow Plaque Textures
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
  tex.anisotropy = 4;
  return tex;
}

function createOidcFlowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 576;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#08162b';
  ctx.fillRect(0, 0, c.width, c.height);

  // Subtle architectural grid
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
  ctx.lineWidth = 1;
  for (let x = 0; x < c.width; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, c.height);
    ctx.stroke();
  }
  for (let y = 0; y < c.height; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(c.width, y);
    ctx.stroke();
  }

  // Gold header rule
  ctx.fillStyle = '#0f2b4f';
  ctx.fillRect(0, 0, c.width, 92);
  ctx.fillStyle = '#f5c444';
  ctx.fillRect(0, 88, c.width, 5);
  ctx.font = '700 32px "Share Tech Mono", monospace';
  ctx.fillStyle = '#fbf7ee';
  ctx.fillText('OIDC + PKCE S256 PROTOCOL FLOW', 42, 57);

  // Four connected standard flow boxes
  const steps = [
    { label: '01 CLIENT', sub: 'State + Nonce', sub2: 'Code Challenge', color: '#38bdf8' },
    { label: '02 /authorize', sub: 'User Consent', sub2: 'PKCE S256', color: '#14b8a6' },
    { label: '03 /token', sub: 'Single-Use Code', sub2: 'RS256 Signed', color: '#f5c444' },
    { label: '04 JWKS', sub: 'Public Keys', sub2: '/.well-known/', color: '#ef4444' }
  ];

  const boxW = 200;
  const boxH = 190;
  const gap = 42;
  const startX = 48;
  const boxY = 178;

  steps.forEach((s, i) => {
    const x = startX + i * (boxW + gap);
    ctx.fillStyle = '#0d2240';
    ctx.fillRect(x, boxY, boxW, boxH);
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 4;
    ctx.strokeRect(x, boxY, boxW, boxH);

    ctx.fillStyle = s.color;
    ctx.fillRect(x, boxY, boxW, 44);
    ctx.font = '700 21px "Share Tech Mono", monospace';
    ctx.fillStyle = '#071326';
    ctx.textAlign = 'center';
    ctx.fillText(s.label, x + boxW / 2, boxY + 29);

    ctx.font = '600 21px "Space Grotesk", sans-serif';
    ctx.fillStyle = '#fbf7ee';
    ctx.fillText(s.sub, x + boxW / 2, boxY + 98);
    ctx.fillStyle = '#93c5fd';
    ctx.font = '500 18px "Share Tech Mono", monospace';
    ctx.fillText(s.sub2, x + boxW / 2, boxY + 138);

    if (i < steps.length - 1) {
      const ax0 = x + boxW + 6;
      const ax1 = x + boxW + gap - 6;
      const ay = boxY + boxH / 2;
      ctx.strokeStyle = '#f5c444';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(ax0, ay);
      ctx.lineTo(ax1, ay);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ax1 - 10, ay - 9);
      ctx.lineTo(ax1, ay);
      ctx.lineTo(ax1 - 10, ay + 9);
      ctx.stroke();
    }
  });

  ctx.textAlign = 'left';
  ctx.font = '600 22px "Share Tech Mono", monospace';
  ctx.fillStyle = '#7dd3fc';
  ctx.fillText('ISSUER: https://auth.lanzar.me', 48, 456);
  ctx.fillStyle = '#f5c444';
  ctx.fillText('SIGNING: RS256  •  PKCE: S256 ENFORCED', 48, 498);

  ctx.strokeStyle = '#e0bd65';
  ctx.lineWidth = 6;
  ctx.strokeRect(16, 16, c.width - 32, c.height - 32);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// =====================================
// Instanced Bilateral Vault Portal Arches (10)
// =====================================

function BilateralPortalArches() {
  const colRef = useRef<THREE.InstancedMesh>(null);
  const ribRef = useRef<THREE.InstancedMesh>(null);
  const zStops = useMemo(() => [-3.8, -2.0, -0.2, 1.6, 3.4], []);

  useEffect(() => {
    const cols = colRef.current;
    const ribs = ribRef.current;
    if (!cols || !ribs) return;
    const dummy = new THREE.Object3D();
    let idx = 0;

    for (const z of zStops) {
      for (const side of [-1, 1]) {
        // Cream-enamel structural column along side glass wall
        dummy.position.set(side * 5.15, 2.05, z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        cols.setMatrixAt(idx, dummy.matrix);

        // Cobalt sloped ceiling portal rib converging to golden skylight spine
        dummy.position.set(side * 2.8, 4.18, z);
        dummy.rotation.set(0, 0, side * 1.38);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        ribs.setMatrixAt(idx, dummy.matrix);
        idx++;
      }
    }
    cols.instanceMatrix.needsUpdate = true;
    ribs.instanceMatrix.needsUpdate = true;
  }, [zStops]);

  return (
    <>
      <instancedMesh ref={colRef} args={[undefined, undefined, zStops.length * 2]}>
        <boxGeometry args={[0.18, 4.1, 0.2]} />
        <meshStandardMaterial color="#f2eadc" roughness={0.4} metalness={0.16} />
      </instancedMesh>
      <instancedMesh ref={ribRef} args={[undefined, undefined, zStops.length * 2]}>
        <boxGeometry args={[0.18, 5.2, 0.2]} />
        <meshStandardMaterial color="#1e3a8a" roughness={0.38} metalness={0.34} />
      </instancedMesh>
    </>
  );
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
  const vaultWheelRef = useRef<THREE.Group>(null);
  const shieldRef = useRef<THREE.Mesh>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const isInitialMountRef = useRef(true);
  const [skyTex, setSkyTex] = useState<THREE.Texture | null>(null);

  const objects = LANZAR_ID_BUILDING.interior?.objects ?? [];

  const terrazzo = useMemo(() => createTerrazzoTextures(6, 6, '#0c1b33'), []);
  const plaster = useMemo(() => createPlasterTextures(4, 2), []);
  const oidcFlowTex = useMemo(() => createOidcFlowTexture(), []);

  // Load sapphire twilight metropolis cyclorama WebP non-blockingly
  useEffect(() => {
    let active = true;
    let loaded: THREE.Texture | null = null;
    const loader = new THREE.TextureLoader();

    loader.load('/assets/textures/lanzar-id/id-vault-skyline.webp', (tex) => {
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
      terrazzo.dispose();
      plaster.dispose();
      oidcFlowTex.dispose();
      Object.values(textures).forEach((tex) => tex.dispose());
    };
  }, [terrazzo, plaster, oidcFlowTex, textures]);

  // Wide establishing arrival shot on /id/; smooth glide on subsequent station clicks or deep links
  useEffect(() => {
    let rafId = 0;

    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      if (!activeObjectId || activeObjectId === 'auth-server-central') {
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
        obj.id === 'stella-podium' ? 0.94 : 1.02,
        obj.position[2]
      );
      const endPos = new THREE.Vector3(
        THREE.MathUtils.clamp(obj.position[0] + obj.cameraOffset[0], -4.55, 4.55),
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
    if (coreOuterRef.current) {
      coreOuterRef.current.rotation.y += dt * 0.42;
      coreOuterRef.current.rotation.x += dt * 0.16;
    }
    if (coreMidRef.current) {
      coreMidRef.current.rotation.z -= dt * 0.5;
      coreMidRef.current.rotation.y -= dt * 0.22;
    }
    if (coreCrystalRef.current) {
      coreCrystalRef.current.rotation.y += dt * 0.65;
    }
    if (vaultWheelRef.current) {
      vaultWheelRef.current.rotation.z += dt * 0.18;
    }
    if (shieldRef.current) {
      shieldRef.current.rotation.y += dt * 0.65;
    }
  });

  const isActive = (id: string) => activeObjectId === id || hoveredObjectId === id;
  const getObj = (id: string) => objects.find((o) => o.id === id);

  return (
    <>
      <color attach="background" args={['#081529']} />
      <fog attach="fog" args={['#091830', 14, 32]} />

      {/* Crisp Vault PMREM reflections (zero external HDRI fetches) */}
      <Environment resolution={64}>
        <Lightformer form="rect" intensity={1.3} position={[0, 7, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[3, 12, 1]} color="#bae6fd" />
        <Lightformer form="rect" intensity={1.15} position={[0, 4, -6]} scale={[12, 3, 1]} color="#f5c444" />
        <Lightformer form="rect" intensity={0.95} position={[-7, 3, 2]} rotation={[0, Math.PI / 2, 0]} scale={[10, 4, 1]} color="#fff5e4" />
        <Lightformer form="rect" intensity={0.85} position={[7, 3, 2]} rotation={[0, -Math.PI / 2, 0]} scale={[10, 4, 1]} color="#93c5fd" />
      </Environment>

      {/* Balanced Swiss-bank-meets-NASA lighting */}
      <ambientLight intensity={0.48} color="#e6f0ff" />
      <hemisphereLight args={['#a5d8ff', '#132238', 0.68]} />
      <directionalLight position={[-4.2, 7.2, 5.4]} intensity={1.28} color="#fff5e4" />
      <directionalLight position={[4.8, 3.8, -3.5]} intensity={0.72} color="#f5c444" />
      <pointLight position={[0, 3.7, -0.4]} intensity={1.55} distance={16} decay={1.6} color="#fff2d6" />

      {/* Sapphire Twilight Metropolis Cyclorama */}
      <mesh position={[0, 3.1, 0]}>
        <cylinderGeometry args={[16.5, 16.5, 11.5, 48, 1, true]} />
        {skyTex ? (
          <meshBasicMaterial key="id-sky-loaded" map={skyTex} side={THREE.BackSide} toneMapped={false} />
        ) : (
          <meshBasicMaterial key="id-sky-loading" color="#0a1c38" side={THREE.BackSide} />
        )}
      </mesh>

      {/* Concourse Terrazzo Floor (10.8 × 10.6u) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[10.8, 10.6]} />
        <meshStandardMaterial
          map={terrazzo.map}
          bumpMap={terrazzo.bumpMap}
          bumpScale={0.012}
          roughness={0.44}
          metalness={0.18}
        />
      </mesh>

      {/* Central Cream-Marble Concourse Walkway + Brass & Azure Optical Conduits */}
      <mesh position={[0, 0.012, 1.15]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.3, 7.4]} />
        <meshStandardMaterial color="#e8e0d0" roughness={0.36} metalness={0.08} />
      </mesh>
      {[-1.16, 1.16].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.016, 1.15]}>
            <boxGeometry args={[0.045, 0.014, 7.4]} />
            <meshStandardMaterial color="#e0bd65" metalness={0.84} roughness={0.22} />
          </mesh>
          <mesh position={[x + (x < 0 ? -0.14 : 0.14), 0.016, 1.15]}>
            <boxGeometry args={[0.04, 0.012, 7.4]} />
            <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.85} />
          </mesh>
        </group>
      ))}

      {/* Circular Cream-Marble & Brass Vault Rotunda Inlay */}
      <mesh position={[0, 0.014, -2.55]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.15, 48]} />
        <meshStandardMaterial color="#e8e0d0" roughness={0.36} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.018, -2.55]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.16, 0.032, 10, 64]} />
        <meshStandardMaterial color="#e0bd65" metalness={0.85} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.02, -2.55]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.68, 0.02, 8, 56]} />
        <meshStandardMaterial color="#ef4444" roughness={0.36} />
      </mesh>

      {/* Panoramic Cobalt-Steel Knee Walls & Glass Side Walls (x = ±5.3) */}
      {[-5.3, 5.3].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.39, 0]}>
            <boxGeometry args={[0.18, 0.78, 10.6]} />
            <meshStandardMaterial color="#102542" roughness={0.44} metalness={0.34} />
          </mesh>
          <mesh position={[0, 0.8, 0]}>
            <boxGeometry args={[0.28, 0.06, 10.6]} />
            <meshStandardMaterial color="#f2eadc" roughness={0.38} />
          </mesh>
          <mesh position={[0, 2.48, 0]}>
            <boxGeometry args={[0.04, 3.32, 10.4]} />
            <meshPhysicalMaterial
              color="#7dd3fc"
              transparent
              opacity={0.08}
              roughness={0.1}
              metalness={0.2}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}

      {/* 10 Instanced Bilateral Vault Portal Arches + Golden Skylight Spine */}
      <BilateralPortalArches />
      <mesh position={[0, 4.35, 0]}>
        <boxGeometry args={[0.56, 0.18, 10.2]} />
        <meshStandardMaterial
          color="#fde68a"
          emissive="#f5c444"
          emissiveIntensity={1.1}
          roughness={0.26}
        />
      </mesh>

      {/* Monumental Rear Cryptographic Vault Bulkhead (z = -4.65) */}
      <mesh position={[0, 1.78, -4.65]}>
        <boxGeometry args={[10.8, 3.56, 0.24]} />
        <meshStandardMaterial color="#0d2240" roughness={0.44} metalness={0.36} />
      </mesh>
      <mesh position={[0, 3.58, -4.55]}>
        <boxGeometry args={[10.8, 0.1, 0.28]} />
        <meshStandardMaterial color="#e0bd65" metalness={0.84} roughness={0.22} />
      </mesh>
      {/* Recessed brass architectural pilasters */}
      {[-4.85, -2.18, 2.18, 4.85].map((x) => (
        <mesh key={x} position={[x, 1.78, -4.5]}>
          <boxGeometry args={[0.16, 3.52, 0.1]} />
          <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.24} />
        </mesh>
      ))}
      {/* Rear clerestory glass above vault bulkhead */}
      <mesh position={[0, 4.18, -4.62]}>
        <planeGeometry args={[10.6, 1.18]} />
        <meshPhysicalMaterial color="#93c5fd" transparent opacity={0.12} roughness={0.1} depthWrite={false} />
      </mesh>

      {/* Centerpiece 3D Sculpted Mid-Century Circular Vault Door Relief */}
      <group position={[0, 1.85, -4.52]}>
        {/* Heavy brushed-steel housing ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1.55, 1.62, 0.18, 48]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.72} roughness={0.28} />
        </mesh>
        {/* Recessed cobalt security face */}
        <mesh position={[0, 0, 0.08]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1.32, 1.32, 0.06, 48]} />
          <meshStandardMaterial color="#0f2547" metalness={0.45} roughness={0.32} />
        </mesh>
        {/* Glowing azure biometric iris ring */}
        <mesh position={[0, 0, 0.12]}>
          <torusGeometry args={[1.1, 0.036, 10, 56]} />
          <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.25} />
        </mesh>
        {/* 8 radial brushed-brass locking bolts */}
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i / 8) * Math.PI * 2;
          return (
            <mesh
              key={i}
              position={[Math.cos(a) * 1.4, Math.sin(a) * 1.4, 0.11]}
              rotation={[0, 0, a]}
            >
              <boxGeometry args={[0.26, 0.07, 0.06]} />
              <meshStandardMaterial color="#e0bd65" metalness={0.85} roughness={0.2} />
            </mesh>
          );
        })}
        {/* Slow-rotating 6-spoke brass vault wheel */}
        <group ref={vaultWheelRef} position={[0, 0, 0.22]}>
          <mesh>
            <torusGeometry args={[0.72, 0.045, 10, 40]} />
            <meshStandardMaterial color="#e0bd65" metalness={0.86} roughness={0.2} />
          </mesh>
          {[0, 1, 2].map((i) => (
            <mesh key={i} rotation={[0, 0, (i * Math.PI) / 3]}>
              <cylinderGeometry args={[0.026, 0.026, 1.42, 10]} />
              <meshStandardMaterial color="#e0bd65" metalness={0.86} roughness={0.2} />
            </mesh>
          ))}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.18, 0.22, 0.1, 20]} />
            <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.65} metalness={0.4} roughness={0.25} />
          </mesh>
        </group>
      </group>

      {/* Elevated Suspended Holographic Identity Core (clears marquee & top nav) */}
      <group position={[0, 3.68, -0.45]}>
        <mesh ref={coreOuterRef}>
          <torusGeometry args={[0.42, 0.022, 10, 48]} />
          <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.35} metalness={0.6} roughness={0.2} />
        </mesh>
        <mesh ref={coreMidRef} rotation={[Math.PI / 3, 0, 0]}>
          <torusGeometry args={[0.3, 0.02, 10, 42]} />
          <meshStandardMaterial color="#f5c444" emissive="#f5c444" emissiveIntensity={1.25} metalness={0.68} roughness={0.2} />
        </mesh>
        <mesh ref={coreCrystalRef}>
          <octahedronGeometry args={[0.13, 0]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.45} metalness={0.45} roughness={0.18} />
        </mesh>
      </group>

      {/* Overhead Marquee Signage tuned cleanly below desktop & tablet top nav */}
      <BuildingSignage
        text="LANZAR ID COMPLEX"
        accentColor="#38bdf8"
        active
        position={[0, 2.74, -4.22]}
        width={2.55}
        height={0.46}
        showStanchions={false}
      />

      {/* Two Proud Backlit Museum Bulkhead Exhibits (z = -4.38) */}
      <GalleryLightboxFrame
        imageUrl="/assets/textures/lanzar-id/id-security-shield.webp"
        caption="CRYPTOGRAPHIC SECURITY"
        width={1.24}
        height={1.24}
        position={[-3.62, 2.02, -4.38]}
        rotation={[0, 0, 0]}
        accentColor="#ef4444"
      />
      {/* Right: Backlit Walnut & Brass OIDC + PKCE S256 Protocol Flow Plaque */}
      <group position={[3.62, 2.02, -4.38]}>
        <mesh>
          <boxGeometry args={[1.88, 1.12, 0.08]} />
          <meshStandardMaterial map={plaster.map} color="#102542" roughness={0.42} metalness={0.35} />
        </mesh>
        <mesh position={[0, 0, 0.015]}>
          <boxGeometry args={[1.78, 1.02, 0.068]} />
          <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.24} />
        </mesh>
        <mesh position={[0, 0, 0.052]}>
          <planeGeometry args={[1.72, 0.96]} />
          <meshBasicMaterial map={oidcFlowTex} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.65, 0.1]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.018, 0.018, 0.85, 12]} />
          <meshStandardMaterial color="#e0bd65" metalness={0.82} roughness={0.22} />
        </mesh>
      </group>

      {/* 1. Auth Server Central */}
      {(() => {
        const obj = getObj('auth-server-central');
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
              <boxGeometry args={[1.64, 1.0, 0.48]} />
              <meshStandardMaterial color="#102542" roughness={0.4} metalness={0.38} />
            </mesh>
            <mesh position={[0, 1.02, 0]}>
              <boxGeometry args={[1.74, 0.08, 0.56]} />
              <meshStandardMaterial color="#f2eadc" roughness={0.38} />
            </mesh>
            <mesh position={[0, 1.02, 0.285]}>
              <boxGeometry args={[1.76, 0.025, 0.025]} />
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
              <boxGeometry args={[1.6, 0.94, 0.1]} />
              <meshStandardMaterial color="#0b1a30" roughness={0.32} />
            </mesh>
            <mesh position={[0, 1.54, 0.0]} rotation={[-0.08, 0, 0]}>
              <planeGeometry args={[1.46, 0.84]} />
              <meshBasicMaterial map={textures.authServer} toneMapped={false} />
            </mesh>
            {/* Twin glowing azure server glass columns */}
            {[-0.64, 0.64].map((x) => (
              <mesh key={x} position={[x, 0.56, 0.26]}>
                <cylinderGeometry args={[0.045, 0.045, 0.64, 14]} />
                <meshStandardMaterial
                  color="#7dd3fc"
                  emissive="#38bdf8"
                  emissiveIntensity={isActive(obj.id) ? 1.8 : 0.85}
                />
              </mesh>
            ))}
          </InteractiveObject>
        );
      })()}

      {/* 2. Developer Gateway (Centered on Vault Rotunda Inlay) */}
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
              <boxGeometry args={[2.02, 0.88, 0.72]} />
              <meshStandardMaterial color="#f2eadc" roughness={0.38} />
            </mesh>
            <mesh position={[0, 0.1, 0]}>
              <boxGeometry args={[2.08, 0.16, 0.76]} />
              <meshStandardMaterial color="#102542" roughness={0.44} metalness={0.32} />
            </mesh>
            <mesh position={[0, 0.9, 0]}>
              <boxGeometry args={[2.12, 0.07, 0.8]} />
              <meshStandardMaterial color="#1d4ed8" metalness={0.42} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.938, 0.405]}>
              <boxGeometry args={[2.14, 0.022, 0.022]} />
              <meshStandardMaterial color="#e0bd65" metalness={0.84} roughness={0.22} />
            </mesh>
            <mesh position={[0, 1.44, -0.18]}>
              <boxGeometry args={[1.68, 0.98, 0.1]} />
              <meshStandardMaterial color="#0b1a30" roughness={0.32} />
            </mesh>
            <mesh position={[0, 1.44, -0.122]}>
              <planeGeometry args={[1.54, 0.86]} />
              <meshBasicMaterial map={textures.developers} toneMapped={false} />
            </mesh>
            {/* Glowing teal keycard reader pad */}
            <mesh position={[0.68, 0.97, 0.2]}>
              <boxGeometry args={[0.26, 0.06, 0.18]} />
              <meshStandardMaterial
                color="#5eead4"
                emissive="#14b8a6"
                emissiveIntensity={isActive(obj.id) ? 1.8 : 0.85}
              />
            </mesh>
          </InteractiveObject>
        );
      })()}

      {/* 3. Identity Plans Console (5 Stepped Glowing Tier Bars) */}
      {(() => {
        const obj = getObj('identity-plans');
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
              <meshStandardMaterial color="#102542" roughness={0.4} metalness={0.36} />
            </mesh>
            <mesh position={[0, 0.9, 0]}>
              <boxGeometry args={[1.68, 0.07, 0.7]} />
              <meshStandardMaterial color="#f2eadc" roughness={0.38} />
            </mesh>
            <mesh position={[0, 0.9, 0.355]}>
              <boxGeometry args={[1.7, 0.025, 0.025]} />
              <meshStandardMaterial color="#e0bd65" metalness={0.84} roughness={0.22} />
            </mesh>
            <mesh position={[0, 1.42, -0.08]} rotation={[-0.1, 0, 0]}>
              <boxGeometry args={[1.48, 0.88, 0.1]} />
              <meshStandardMaterial color="#0b1a30" />
            </mesh>
            <mesh position={[0, 1.42, -0.022]} rotation={[-0.1, 0, 0]}>
              <planeGeometry args={[1.36, 0.78]} />
              <meshBasicMaterial map={textures.pricing} toneMapped={false} />
            </mesh>
            {/* 5 stepped glowing acrylic tier bars */}
            {[-0.5, -0.25, 0, 0.25, 0.5].map((x, idx) => {
              const h = 0.08 + idx * 0.036;
              const colors = ['#38bdf8', '#14b8a6', '#f5c444', '#f46b45', '#ef4444'];
              return (
                <mesh key={x} position={[x, 0.935 + h / 2, 0.22]}>
                  <boxGeometry args={[0.14, h, 0.08]} />
                  <meshStandardMaterial
                    color={colors[idx]}
                    emissive={colors[idx]}
                    emissiveIntensity={isActive(obj.id) ? 1.45 : 0.72}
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
            rotation={[0, 1.25, 0]}
            active={isActive(obj.id)}
            accentColor={obj.accentColor}
            reducedMotion={reducedMotion}
            onSelect={() => onSelectObject(obj.id)}
            onHover={(h) => onHoverObject(h ? obj.id : null)}
          >
            <mesh position={[0, 0.46, 0]}>
              <boxGeometry args={[1.36, 0.92, 0.58]} />
              <meshStandardMaterial color="#1e3a8a" roughness={0.38} metalness={0.38} />
            </mesh>
            <mesh position={[0, 0.96, 0]} rotation={[0.24, 0, 0]}>
              <boxGeometry args={[1.48, 0.08, 0.82]} />
              <meshStandardMaterial color="#f2eadc" roughness={0.38} />
            </mesh>
            <mesh position={[0, 0.955, 0.36]} rotation={[0.24, 0, 0]}>
              <boxGeometry args={[1.48, 0.025, 0.032]} />
              <meshStandardMaterial color="#e0bd65" metalness={0.84} roughness={0.22} />
            </mesh>
            <mesh position={[0, 1.02, 0]} rotation={[-Math.PI / 2 + 0.24, 0, 0]}>
              <planeGeometry args={[1.34, 0.7]} />
              <meshBasicMaterial map={textures.docs} toneMapped={false} />
            </mesh>
          </InteractiveObject>
        );
      })()}

      {/* 5. My LANZAR Account Hub + Bullet Planter */}
      {(() => {
        const obj = getObj('my-lanzar-portal');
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
            <mesh position={[0, 0.46, 0]}>
              <boxGeometry args={[1.4, 0.92, 0.56]} />
              <meshStandardMaterial color="#f2eadc" roughness={0.4} />
            </mesh>
            <mesh position={[0, 1.32, -0.06]}>
              <boxGeometry args={[1.3, 0.82, 0.1]} />
              <meshStandardMaterial color="#0b1a30" />
            </mesh>
            <mesh position={[0, 1.32, -0.002]}>
              <planeGeometry args={[1.2, 0.72]} />
              <meshBasicMaterial map={textures.myAccount} toneMapped={false} />
            </mesh>
            <mesh position={[0, 1.76, -0.06]}>
              <torusGeometry args={[0.54, 0.032, 10, 32, Math.PI]} />
              <meshStandardMaterial
                color="#f46b45"
                emissive="#f46b45"
                emissiveIntensity={isActive(obj.id) ? 1.8 : 0.78}
              />
            </mesh>
          </InteractiveObject>
        );
      })()}

      {/* Standing ceramic bullet planter in right rear concourse corner (clear of lounge chair) */}
      <AtomicBulletPlanter position={[4.35, 0, -1.65]} scale={0.92} />

      {/* 6. Security & Trust Terminal + Cobalt Concierge Lounge */}
      {(() => {
        const obj = getObj('security-trust-terminal');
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
              <boxGeometry args={[1.16, 1.0, 0.54]} />
              <meshStandardMaterial color="#102542" roughness={0.4} metalness={0.36} />
            </mesh>
            <mesh position={[0, 1.01, 0.02]}>
              <boxGeometry args={[1.24, 0.06, 0.6]} />
              <meshStandardMaterial color="#f2eadc" roughness={0.38} />
            </mesh>
            <mesh position={[0, 1.32, -0.04]} rotation={[-0.1, 0, 0]}>
              <boxGeometry args={[1.22, 0.76, 0.1]} />
              <meshStandardMaterial color="#0b1a30" />
            </mesh>
            <mesh position={[0, 1.32, 0.02]} rotation={[-0.1, 0, 0]}>
              <planeGeometry args={[1.1, 0.64]} />
              <meshBasicMaterial map={textures.security} toneMapped={false} />
            </mesh>
            <mesh ref={shieldRef} position={[0, 1.92, -0.02]}>
              <octahedronGeometry args={[0.14, 0]} />
              <meshStandardMaterial
                color="#ef4444"
                emissive="#ef4444"
                emissiveIntensity={isActive(obj.id) ? 2.2 : 1.05}
                metalness={0.5}
                roughness={0.2}
              />
            </mesh>

            {/* Paired cobalt armchair & walnut/brass coffee table */}
            <MidCenturyArmchair
              position={[-1.18, 0, -0.18]}
              rotation={[0, 0.85, 0]}
              upholstery="#1d4ed8"
            />
            <MidCenturyCoffeeTable position={[-0.95, 0, -1.05]} includeLamp />
          </InteractiveObject>
        );
      })()}

      {/* 7. Stella's Exclusive Stepped Marble & Brass Concierge Dais */}
      {(() => {
        const obj = getObj('stella-podium');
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
              <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.05} />
            </mesh>
            <CharacterAnchorSlot
              characterId="stella"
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

      {/* 8. Sculpted Cobalt & Cream Security Airlock Exit */}
      {(() => {
        const obj = getObj('id-exit');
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
              <meshStandardMaterial color="#102542" roughness={0.38} metalness={0.38} />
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
              accentColor="#ef4444"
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
