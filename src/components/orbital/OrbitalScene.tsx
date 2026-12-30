/*
    OrbitalScene.tsx

    Master React Three Fiber scene orchestrating the LANZAR Atomic Age planet,
    interactive building navigation, smooth spherical camera fly-to transitions,
    entrance push-in for Level 3 interiors, rocket journey, and live projection.

    Responsibilities

    - Configure responsive WebGL Canvas with ACES Filmic tone mapping
    - Run ~3.0s non-blocking GSAP entrance timeline
    - Smoothly fly camera along a spherical arc when inspecting any building
    - Push smoothly toward the building entrance when entering an interior
    - Project every visible building's pin point into viewport px for HTML/SVG overlays
*/

import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import gsap from 'gsap';
import * as THREE from 'three';
import { Starfield } from './Starfield';
import { AtomicPlanet } from './AtomicPlanet';
import { OrbitalRocket } from './OrbitalRocket';
import { OrbitalPath } from './OrbitalPath';
import { getVisibleBuildings } from '../../config/buildings';
import {
  WebGLErrorBoundary,
  WebGLFallback,
  isWebGLAvailable
} from './WebGLFallback';
import type { ProjectedLandmarkMap } from './types';

// =====================================
// Props
// =====================================

interface OrbitalSceneProps {
  replayKey: number;
  reducedMotion: boolean;
  hoveredId: string | null;
  focusedId: string | null;
  enteringInterior: boolean;
  onHoverLandmark: (id: string | null) => void;
  onSelectLandmark: (id: string) => void;
  onEnterInterior: (buildingId: string) => void;
  onClickCharacter?: (buildingId: string) => void;
  onClearFocus: () => void;
  onProjectUpdate?: (landmarks: ProjectedLandmarkMap) => void;
}

// =====================================
// Inner Choreographed Scene
// =====================================

function SceneRig({
  replayKey,
  reducedMotion,
  hoveredId,
  focusedId,
  enteringInterior,
  onHoverLandmark,
  onSelectLandmark,
  onEnterInterior,
  onClickCharacter,
  onProjectUpdate
}: OrbitalSceneProps) {
  const { camera, pointer, size } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const worldParallaxRef = useRef<THREE.Group>(null);
  const landmarkGroupRefs = useRef<Record<string, THREE.Group | null>>({});

  const userInteractedRef = useRef(false);
  const introDoneRef = useRef(false);
  const introTlRef = useRef<gsap.core.Timeline | null>(null);
  const flyTweenRef = useRef<gsap.core.Tween | null>(null);
  const hadFocusRef = useRef(false);

  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpNormal = useMemo(() => new THREE.Vector3(), []);
  const tmpPin = useMemo(() => new THREE.Vector3(), []);
  const tmpToCam = useMemo(() => new THREE.Vector3(), []);

  const visibleBuildings = useMemo(() => getVisibleBuildings(), []);

  const aspect = Math.max(size.width / Math.max(size.height, 1), 0.45);
  const isCompact = size.width < 900;
  const fovRad = THREE.MathUtils.degToRad(40);
  const fitWidthDist = 4.35 / (Math.tan(fovRad / 2) * aspect);
  const restZ = isCompact
    ? Math.min(Math.max(fitWidthDist, 10.6), 19.5)
    : size.width < 1180
      ? 11.8
      : 9.35;
  const restY = isCompact ? 1.1 : 1.05;

  const introState = useRef({
    planetScale: reducedMotion ? 1 : 0.62,
    planetIntroSpin: reducedMotion ? 0 : -1.55
  });

  const orbitState = useRef({
    theta: reducedMotion ? 0.85 : 0,
    introReveal: reducedMotion ? 1 : 0,
    rocketScale: reducedMotion ? 1 : 0.01
  });

  // =====================================
  // Initial GSAP Entrance Sequence
  // =====================================
  useEffect(() => {
    introTlRef.current?.kill();
    flyTweenRef.current?.kill();
    userInteractedRef.current = false;
    hadFocusRef.current = Boolean(focusedId);

    // Skip intro animation when reduced-motion is active or when booting directly onto a deep-linked building
    if (reducedMotion || focusedId) {
      introState.current.planetScale = 1;
      introState.current.planetIntroSpin = 0;
      orbitState.current.theta = 0.85;
      orbitState.current.introReveal = 1;
      orbitState.current.rocketScale = 1;
      if (!focusedId) {
        camera.up.set(0, 1, 0);
        camera.position.set(0, restY, restZ);
        if (controlsRef.current) {
          controlsRef.current.target.set(0, 0, 0);
          controlsRef.current.update();
        }
      }
      introDoneRef.current = true;
      return;
    }

    introDoneRef.current = false;
    introState.current.planetScale = 0.6;
    introState.current.planetIntroSpin = -1.65;
    orbitState.current.theta = 0;
    orbitState.current.introReveal = 0;
    orbitState.current.rocketScale = 0.01;
    camera.up.set(0, 1, 0);
    camera.position.set(0.85, restY + 1.45, restZ + 2.8);

    if (controlsRef.current) {
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }

    const camProxy = {
      x: camera.position.x,
      y: camera.position.y,
      z: camera.position.z
    };

    const tl = gsap.timeline({
      onComplete: () => {
        introDoneRef.current = true;
      }
    });

    tl.to(
      introState.current,
      {
        planetScale: 1,
        planetIntroSpin: 0,
        duration: 1.55,
        ease: 'power3.out'
      },
      0.1
    );

    tl.to(
      camProxy,
      {
        x: 0,
        y: restY,
        z: restZ,
        duration: 1.7,
        ease: 'power3.out',
        onUpdate: () => {
          if (!userInteractedRef.current && !focusedId) {
            camera.position.set(camProxy.x, camProxy.y, camProxy.z);
          }
        }
      },
      0.1
    );

    tl.to(
      orbitState.current,
      {
        rocketScale: 1,
        duration: 0.45,
        ease: 'back.out(1.7)'
      },
      0.85
    );

    tl.to(
      orbitState.current,
      {
        theta: Math.PI * 2 + 0.72,
        introReveal: 1,
        duration: 2.25,
        ease: 'power2.inOut'
      },
      0.92
    );

    introTlRef.current = tl;
    return () => {
      tl.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [replayKey, reducedMotion, camera, restY, restZ]);

  // =====================================
  // Spherical Camera Fly-To Transition
  // =====================================
  useEffect(() => {
    let rafId = 0;

    const startFly = (
      controls: OrbitControlsImpl,
      endPos: THREE.Vector3,
      endTarget: THREE.Vector3,
      endUp: THREE.Vector3,
      duration: number
    ) => {
      flyTweenRef.current?.kill();
      introTlRef.current?.kill();
      introDoneRef.current = true;
      introState.current.planetScale = 1;
      introState.current.planetIntroSpin = 0;
      orbitState.current.introReveal = 1;
      orbitState.current.rocketScale = 1;

      const startPos = camera.position.clone();
      const startTarget = controls.target.clone();
      const startUp = camera.up.clone().normalize();
      const targetUp = endUp.clone().normalize();
      const startRadius = Math.max(startPos.length(), 0.1);
      const endRadius = Math.max(endPos.length(), 0.1);
      const startDir = startPos.clone().normalize();
      const endDir = endPos.clone().normalize();

      const dot = THREE.MathUtils.clamp(startDir.dot(endDir), -1, 1);
      const arcAngle = Math.acos(dot);
      const arcBoost = Math.min(arcAngle * 0.85, 1.9);

      const rotAxis = new THREE.Vector3().crossVectors(startDir, endDir);
      if (rotAxis.lengthSq() < 1e-6) {
        rotAxis.set(0, 1, 0);
      } else {
        rotAxis.normalize();
      }
      const rotQuat = new THREE.Quaternion();
      const interpDir = new THREE.Vector3();

      const upDot = THREE.MathUtils.clamp(startUp.dot(targetUp), -1, 1);
      const upAngle = Math.acos(upDot);
      const upAxis = new THREE.Vector3().crossVectors(startUp, targetUp);
      if (upAxis.lengthSq() < 1e-6) {
        upAxis.copy(
          Math.abs(startUp.x) < 0.9
            ? new THREE.Vector3(1, 0, 0).cross(startUp).normalize()
            : new THREE.Vector3(0, 0, 1).cross(startUp).normalize()
        );
      } else {
        upAxis.normalize();
      }
      const upQuat = new THREE.Quaternion();
      const interpUp = new THREE.Vector3();

      const proxy = { p: 0 };
      flyTweenRef.current = gsap.to(proxy, {
        p: 1,
        duration: reducedMotion ? 0.01 : duration,
        ease: 'power3.inOut',
        onUpdate: () => {
          const p = proxy.p;
          rotQuat.setFromAxisAngle(rotAxis, arcAngle * p);
          interpDir.copy(startDir).applyQuaternion(rotQuat).normalize();
          const r =
            THREE.MathUtils.lerp(startRadius, endRadius, p) +
            Math.sin(p * Math.PI) * arcBoost;

          upQuat.setFromAxisAngle(upAxis, upAngle * p);
          interpUp.copy(startUp).applyQuaternion(upQuat).normalize();
          camera.up.copy(interpUp);

          camera.position.copy(interpDir).multiplyScalar(r);
          controls.target.lerpVectors(startTarget, endTarget, p);
          controls.update();
        }
      });
    };

    if (focusedId) {
      hadFocusRef.current = true;
      userInteractedRef.current = true;

      let attempts = 0;
      const tryFly = () => {
        const controls = controlsRef.current;
        const landmarkGroup = landmarkGroupRefs.current[focusedId];
        if (!controls || !landmarkGroup) {
          if (attempts < 12) {
            attempts += 1;
            rafId = requestAnimationFrame(tryFly);
          }
          return;
        }

        if (worldParallaxRef.current) {
          worldParallaxRef.current.rotation.set(0, 0, 0);
          worldParallaxRef.current.updateMatrixWorld(true);
        }
        const pWorld = new THREE.Vector3();
        landmarkGroup.getWorldPosition(pWorld);
        const nWorld = pWorld.clone().normalize();

        // Use the landmark's local +Z axis (front doorway/signage side) so the camera frames
        // the building entrance, physical signage, and character at an inviting hero 3/4 angle
        const lmQuat = new THREE.Quaternion();
        landmarkGroup.getWorldQuaternion(lmQuat);
        const frontDir = new THREE.Vector3(0, 0, 1).applyQuaternion(lmQuat).normalize();
        const rightDir = new THREE.Vector3(1, 0, 0).applyQuaternion(lmQuat).normalize();

        const camDir = frontDir
          .clone()
          .multiplyScalar(0.72)
          .addScaledVector(nWorld, 0.56)
          .addScaledVector(rightDir, isCompact ? 0.14 : 0.34)
          .normalize();

        const focusDist = isCompact ? 5.15 : 4.25;
        const endPos = pWorld.clone().addScaledVector(camDir, focusDist - 2.02);
        const endTarget = pWorld.clone().addScaledVector(nWorld, 0.22);

        startFly(controls, endPos, endTarget, nWorld, 1.05);
      };

      tryFly();
    } else if (hadFocusRef.current) {
      hadFocusRef.current = false;
      const controls = controlsRef.current;
      if (controls) {
        const endPos = new THREE.Vector3(0, restY, restZ);
        const endTarget = new THREE.Vector3(0, 0, 0);
        startFly(controls, endPos, endTarget, new THREE.Vector3(0, 1, 0), 0.95);
      }
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [focusedId, camera, isCompact, reducedMotion, restY, restZ]);

  // =====================================
  // Cinematic Doorway Push-In for Level 3 Interior
  // =====================================
  useEffect(() => {
    if (!enteringInterior || !focusedId) return;
    const grp = landmarkGroupRefs.current[focusedId];
    if (!grp) return;

    flyTweenRef.current?.kill();
    const target = new THREE.Vector3();
    grp.getWorldPosition(target);
    const n = target.clone().normalize();
    const pushPos = target.clone().addScaledVector(n, 0.45);

    flyTweenRef.current = gsap.to(camera.position, {
      x: pushPos.x,
      y: pushPos.y,
      z: pushPos.z,
      duration: reducedMotion ? 0.01 : 0.48,
      ease: 'power2.in'
    });
  }, [enteringInterior, focusedId, camera, reducedMotion]);

  // =====================================
  // Continuous Animation & Landmark Projection
  // =====================================
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    if (!reducedMotion && introDoneRef.current) {
      const speed = focusedId ? 0.14 : 0.23;
      orbitState.current.theta += dt * speed;
    }

    if (worldParallaxRef.current && !reducedMotion) {
      const allowParallax = !userInteractedRef.current && !focusedId;
      const targetRotY = allowParallax ? pointer.x * 0.08 : 0;
      const targetRotX = allowParallax ? -pointer.y * 0.055 : 0;
      worldParallaxRef.current.rotation.y = THREE.MathUtils.lerp(
        worldParallaxRef.current.rotation.y,
        targetRotY,
        0.045
      );
      worldParallaxRef.current.rotation.x = THREE.MathUtils.lerp(
        worldParallaxRef.current.rotation.x,
        targetRotX,
        0.045
      );
    }

    if (onProjectUpdate) {
      const map: ProjectedLandmarkMap = {};

      for (let i = 0; i < visibleBuildings.length; i++) {
        const b = visibleBuildings[i];
        const grp = landmarkGroupRefs.current[b.id];
        if (!grp) continue;

        grp.getWorldPosition(tmpPos);
        tmpNormal.copy(tmpPos).normalize();
        tmpPin
          .copy(tmpPos)
          .addScaledVector(tmpNormal, Math.min(b.worldPosition.beaconHeight * 0.72, 0.85));

        tmpToCam.copy(camera.position).sub(tmpPos).normalize();
        const dot = tmpNormal.dot(tmpToCam);
        const frontFacing = dot > 0.14;
        const visibility = THREE.MathUtils.smoothstep(dot, 0.12, 0.36);

        tmpPin.project(camera);
        map[b.id] = {
          id: b.id,
          x: (tmpPin.x * 0.5 + 0.5) * size.width,
          y: (-tmpPin.y * 0.5 + 0.5) * size.height,
          frontFacing: frontFacing && tmpPin.z >= -1 && tmpPin.z <= 1,
          visibility: tmpPin.z >= -1 && tmpPin.z <= 1 ? visibility : 0
        };
      }

      onProjectUpdate(map);
    }
  });

  const [mountStage, setMountStage] = useState(1);

  useEffect(() => {
    let raf1 = 0;
    let raf2 = 0;
    raf1 = requestAnimationFrame(() => {
      setMountStage(2);
      raf2 = requestAnimationFrame(() => {
        setMountStage(3);
      });
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, []);

  return (
    <>
      <color attach="background" args={['#08101c']} />

      <ambientLight intensity={0.34} color="#dbeafe" />
      <hemisphereLight args={['#b8e3ff', '#1b2c40', 0.68]} />
      <directionalLight
        position={[7, 5.5, 6.5]}
        intensity={2.25}
        color="#fff2d6"
        castShadow={false}
      />
      <directionalLight
        position={[-6.5, -2.5, -5.5]}
        intensity={1.05}
        color="#38bdf8"
      />
      <directionalLight
        position={[0, -5, 4]}
        intensity={0.42}
        color="#f46b45"
      />

      {mountStage >= 3 && <Starfield reducedMotion={reducedMotion} isCompact={isCompact} />}

      <group ref={worldParallaxRef}>
        <AtomicPlanet
          reducedMotion={reducedMotion}
          isCompact={isCompact}
          showLandmarks={mountStage >= 2}
          hoveredId={hoveredId}
          focusedId={focusedId}
          onHoverLandmark={onHoverLandmark}
          onSelectLandmark={onSelectLandmark}
          onEnterInterior={onEnterInterior}
          onClickCharacter={onClickCharacter}
          landmarkGroupRefs={landmarkGroupRefs}
          introState={introState}
        />
        {mountStage >= 2 && <OrbitalPath orbitState={orbitState} />}
        {mountStage >= 3 && <OrbitalRocket reducedMotion={reducedMotion} orbitState={orbitState} />}
      </group>

      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        enableDamping
        dampingFactor={0.05}
        minDistance={3.3}
        maxDistance={21.0}
        minPolarAngle={Math.PI * 0.12}
        maxPolarAngle={Math.PI * 0.88}
        onStart={() => {
          userInteractedRef.current = true;
          flyTweenRef.current?.kill();
        }}
      />
    </>
  );
}

// =====================================
// Exported Canvas Wrapper
// =====================================

export function OrbitalScene(props: OrbitalSceneProps) {
  const [contextLost, setContextLost] = useState(false);
  const [webglReady] = useState(() => isWebGLAvailable());
  const isCompactViewport =
    typeof window !== 'undefined' && window.innerWidth < 900;
  const allowAntialias =
    !isCompactViewport ||
    (typeof window !== 'undefined' && (window.devicePixelRatio || 1) <= 1);

  if (!webglReady || contextLost) {
    return (
      <WebGLFallback
        message={
          contextLost
            ? 'Graphics context was interrupted. Refresh the page to restore the 3D orbital world.'
            : undefined
        }
      />
    );
  }

  return (
    <WebGLErrorBoundary>
      <div className="orbital-canvas-shell">
        <Canvas
          dpr={isCompactViewport ? [1, 1.5] : [1, 2]}
          camera={{ position: [0, 1.05, isCompactViewport ? 12.2 : 9.35], fov: 40, near: 0.1, far: 120 }}
          gl={{
            antialias: allowAntialias,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.06
          }}
          onPointerMissed={() => {
            if (props.focusedId && !props.enteringInterior) {
              props.onClearFocus();
            }
          }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            const handleLost = (e: Event) => {
              e.preventDefault();
              setContextLost(true);
            };
            canvas.addEventListener('webglcontextlost', handleLost, false);
          }}
        >
          <SceneRig {...props} />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
