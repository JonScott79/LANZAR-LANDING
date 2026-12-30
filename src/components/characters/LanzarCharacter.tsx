/*
    LanzarCharacter.tsx

    Reusable GLB skeletal character loader & animator for the LANZAR cast.

    Responsibilities

    - Lazy-load Meshopt-compressed character GLB files using local MeshoptDecoder
      (zero external CDN requests, 100% CSP/offline safe)
    - Clone skinned hierarchies safely with SkeletonUtils.clone for multi-instance use
    - Crossfade smoothly between standardized Idle / Greet / Talk / Gesture clips
    - Freeze cleanly on neutral Idle frame 0 when reducedMotion is enabled
    - Sync an optional warm glow pointLight to PropSocket_LeftHand (Pythos icosahedron)
    - Wrap in Suspense + ErrorBoundary fallback to BuildingCharacter for resilience
    - Dispose cloned GPU state cleanly on unmount without leaking scene caches
*/

import { Component, Suspense, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { useAnimations, useGLTF } from '@react-three/drei';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import * as THREE from 'three';
import type { CharacterId } from '../../config/characters';
import { getCharacterAsset, type CharacterClipName } from '../../config/characterAssets';
import { BuildingCharacter } from '../buildings/BuildingCharacter';

// =====================================
// Props & Helpers
// =====================================

export type CharacterRenderTier = 'hero' | 'lod';
export type CharacterMode = 'idle' | 'greet' | 'talk' | 'gesture' | 'walk';

export interface LanzarCharacterProps {
  characterId: CharacterId;
  tier?: CharacterRenderTier;
  mode: CharacterMode;
  reducedMotion: boolean;
  scale?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  interactive?: boolean;
  onClick?: () => void;
  onHover?: (hovered: boolean) => void;
}

const MODE_TO_CLIP: Record<CharacterMode, CharacterClipName> = {
  idle: 'Idle',
  greet: 'Greet',
  talk: 'Talk',
  gesture: 'Gesture',
  walk: 'Walk'
};

function configureLocalMeshopt(loader: { setMeshoptDecoder?: (decoder: typeof MeshoptDecoder) => void }) {
  if (typeof loader.setMeshoptDecoder === 'function') {
    loader.setMeshoptDecoder(MeshoptDecoder);
  }
}

export function preloadCharacter(id: CharacterId, tier: CharacterRenderTier = 'hero'): void {
  const asset = getCharacterAsset(id);
  const url = tier === 'lod' ? asset.lodUrl : asset.glbUrl;
  if (!asset.modelReady || !url) return;
  useGLTF.preload(url, false, false, configureLocalMeshopt);
}

// =====================================
// Error Boundary Fallback
// =====================================

interface BoundaryProps {
  characterId: CharacterId;
  mode: CharacterMode;
  reducedMotion: boolean;
  scale: number;
  position: [number, number, number];
  rotation: [number, number, number];
  interactive: boolean;
  onClick?: () => void;
  onHover?: (hovered: boolean) => void;
  children: ReactNode;
}

interface BoundaryState {
  hasError: boolean;
}

class CharacterErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    // Log recoverable model-load failures without exposing stack traces to visitors.
    console.warn(
      `[LanzarCharacter] Failed to load 3D model for "${this.props.characterId}":`,
      error.message
    );
  }

  render() {
    if (this.state.hasError) {
      if (this.props.characterId === 'pythos') {
        const legacyMode = this.props.mode === 'gesture' || this.props.mode === 'walk' ? 'talk' : this.props.mode;
        return (
          <BuildingCharacter
            variant="pythos"
            mode={legacyMode}
            reducedMotion={this.props.reducedMotion}
            scale={this.props.scale}
            position={this.props.position}
            rotation={this.props.rotation}
            interactive={this.props.interactive}
            onClick={this.props.onClick}
            onHover={this.props.onHover}
          />
        );
      }
      return null;
    }
    return this.props.children;
  }
}

// =====================================
// Inner Skinned GLTF Character
// =====================================

function GlbCharacterInner({
  url,
  characterId,
  tier,
  mode,
  reducedMotion,
  scale,
  position,
  rotation,
  interactive,
  onClick,
  onHover
}: {
  url: string;
  characterId: CharacterId;
  tier: CharacterRenderTier;
  mode: CharacterMode;
  reducedMotion: boolean;
  scale: number;
  position: [number, number, number];
  rotation: [number, number, number];
  interactive: boolean;
  onClick?: () => void;
  onHover?: (hovered: boolean) => void;
}) {
  const gltf = useGLTF(url, false, false, configureLocalMeshopt);
  const groupRef = useRef<THREE.Group>(null);
  const propLightRef = useRef<THREE.PointLight>(null);
  const currentActionRef = useRef<THREE.AnimationAction | null>(null);
  const tempPosRef = useRef(new THREE.Vector3());

  // Clone skinned scene so the same cached GLTF can mount safely in multiple views
  const clonedScene = useMemo(() => {
    const clone = SkeletonUtils.clone(gltf.scene);
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = false;
        mesh.receiveShadow = false;
        mesh.frustumCulled = false;
      }
    });
    return clone;
  }, [gltf.scene]);

  const { actions } = useAnimations(gltf.animations, groupRef);

  // Find optional prop socket for dynamic icosahedron light (Pythos hero tier)
  const leftHandSocket = useMemo(
    () => (characterId === 'pythos' && tier === 'hero' ? clonedScene.getObjectByName('PropSocket_LeftHand') ?? null : null),
    [clonedScene, characterId, tier]
  );

  // Smooth clip crossfade + reduced-motion neutral freeze
  useEffect(() => {
    const preferredName = MODE_TO_CLIP[mode];
    const nextAction =
      actions[preferredName] ??
      actions.Idle ??
      Object.values(actions).find((a): a is THREE.AnimationAction => Boolean(a)) ??
      null;

    if (!nextAction) return;

    if (reducedMotion) {
      Object.values(actions).forEach((a) => {
        if (a && a !== actions.Idle) a.stop();
      });
      const idleAction = actions.Idle ?? nextAction;
      idleAction.reset().play();
      idleAction.paused = true;
      idleAction.time = 0;
      currentActionRef.current = idleAction;
      return;
    }

    nextAction.paused = false;
    nextAction.setLoop(THREE.LoopRepeat, Infinity);

    const prev = currentActionRef.current;
    if (prev && prev !== nextAction) {
      nextAction.reset().fadeIn(0.28).play();
      prev.fadeOut(0.28);
    } else if (!prev) {
      nextAction.reset().play();
    }

    currentActionRef.current = nextAction;
  }, [actions, mode, reducedMotion]);

  // Subtle dynamic crystal illumination synced to Pythos's left-hand socket
  useFrame((state) => {
    if (!propLightRef.current || !leftHandSocket || !groupRef.current) return;
    leftHandSocket.getWorldPosition(tempPosRef.current);
    groupRef.current.worldToLocal(tempPosRef.current);
    propLightRef.current.position.copy(tempPosRef.current).add(new THREE.Vector3(0, 0.14, 0.04));

    const base = mode === 'greet' || mode === 'talk' || mode === 'gesture' ? 1.8 : 1.05;
    const pulse = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 3.1) * 0.28;
    propLightRef.current.intensity = base + pulse;
  });

  // Dispose only cloned wrapper references cleanly (shared GLTF cache managed by drei)
  useEffect(() => {
    return () => {
      Object.values(actions).forEach((a) => a?.stop());
      clonedScene.traverse((child) => {
        const skinned = child as THREE.SkinnedMesh;
        if (skinned.isSkinnedMesh && skinned.skeleton) {
          skinned.skeleton.dispose();
        }
      });
    };
  }, [actions, clonedScene]);

  const handleOver = (e: ThreeEvent<PointerEvent>) => {
    if (!interactive) return;
    e.stopPropagation();
    document.body.style.cursor = 'pointer';
    onHover?.(true);
  };

  const handleOut = (e: ThreeEvent<PointerEvent>) => {
    if (!interactive) return;
    e.stopPropagation();
    document.body.style.cursor = '';
    onHover?.(false);
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (!interactive) return;
    e.stopPropagation();
    if (e.delta > 6) return;
    onClick?.();
  };

  return (
    <group
      position={position}
      rotation={rotation}
      scale={scale}
      onPointerOver={handleOver}
      onPointerOut={handleOut}
      onClick={handleClick}
    >
      {/* Generous invisible hit cylinder matching legacy figurine interaction zone */}
      {interactive && (
        <mesh position={[0, 0.56, 0]}>
          <cylinderGeometry args={[0.4, 0.44, 1.24, 10]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}

      <group ref={groupRef}>
        <primitive object={clonedScene} />
        {characterId === 'pythos' && tier === 'hero' && (
          <pointLight
            ref={propLightRef}
            color="#ff8a5b"
            intensity={1.2}
            distance={1.9}
            decay={2}
            position={[-0.3, 0.68, 0.24]}
          />
        )}
      </group>
    </group>
  );
}

// =====================================
// Public Exported Component
// =====================================

export function LanzarCharacter({
  characterId,
  tier = 'hero',
  mode,
  reducedMotion,
  scale,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  interactive = false,
  onClick,
  onHover
}: LanzarCharacterProps) {
  const asset = getCharacterAsset(characterId);
  const url = tier === 'lod' ? asset.lodUrl : asset.glbUrl;
  const resolvedScale = scale ?? (tier === 'lod' ? asset.exteriorScale : asset.interiorScale);
  const resolvedPos: [number, number, number] = [position[0], position[1] + asset.yOffset, position[2]];

  if (!asset.modelReady || !url) {
    if (characterId === 'pythos') {
      const legacyMode = mode === 'gesture' || mode === 'walk' ? 'talk' : mode;
      return (
        <BuildingCharacter
          variant="pythos"
          mode={legacyMode}
          reducedMotion={reducedMotion}
          scale={resolvedScale}
          position={resolvedPos}
          rotation={rotation}
          interactive={interactive}
          onClick={onClick}
          onHover={onHover}
        />
      );
    }
    return null;
  }

  return (
    <CharacterErrorBoundary
      characterId={characterId}
      mode={mode}
      reducedMotion={reducedMotion}
      scale={resolvedScale}
      position={resolvedPos}
      rotation={rotation}
      interactive={interactive}
      onClick={onClick}
      onHover={onHover}
    >
      <Suspense fallback={null}>
        <GlbCharacterInner
          url={url}
          characterId={characterId}
          tier={tier}
          mode={mode}
          reducedMotion={reducedMotion}
          scale={resolvedScale}
          position={resolvedPos}
          rotation={rotation}
          interactive={interactive}
          onClick={onClick}
          onHover={onHover}
        />
      </Suspense>
    </CharacterErrorBoundary>
  );
}
