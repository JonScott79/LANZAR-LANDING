/*
    InteriorScene.tsx

    On-demand lazy-loading wrapper for bespoke building interior 3D environments.

    Responsibilities

    - Lazy-load PythosLabInterior and HqTowerInterior into their own code-split chunks
    - Display building-specific Atomic Age loading veil while assets calibrate
    - Protect the experience with WebGLErrorBoundary and fallback messaging
*/

import { Suspense, lazy, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import {
  WebGLErrorBoundary,
  WebGLFallback,
  isWebGLAvailable
} from '../orbital/WebGLFallback';

// Lazy-loaded bespoke interior chunks
const PythosLabInterior = lazy(() => import('./PythosLabInterior'));
const HqTowerInterior = lazy(() => import('./HqTowerInterior'));
const WebStudioInterior = lazy(() => import('./WebStudioInterior'));
const LanzarIdInterior = lazy(() => import('./LanzarIdInterior'));
const ThreadlineInterior = lazy(() => import('./ThreadlineInterior'));
const OperationsCenterInterior = lazy(() => import('./OperationsCenterInterior'));
const LabsHangarInterior = lazy(() => import('./LabsHangarInterior'));
const CoffeePrecinctInterior = lazy(() => import('./CoffeePrecinctInterior'));

// =====================================
// Props
// =====================================

interface InteriorSceneProps {
  buildingId: string;
  activeObjectId: string | null;
  hoveredObjectId: string | null;
  reducedMotion: boolean;
  onSelectObject: (id: string) => void;
  onHoverObject: (id: string | null) => void;
  onExitInterior: () => void;
}

// =====================================
// Component
// =====================================

export function InteriorScene({
  buildingId,
  activeObjectId,
  hoveredObjectId,
  reducedMotion,
  onSelectObject,
  onHoverObject,
  onExitInterior
}: InteriorSceneProps) {
  const [contextLost, setContextLost] = useState(false);
  const [webglReady] = useState(() => isWebGLAvailable());

  const loadingTitle =
    buildingId === 'hq'
      ? 'ENTERING HEADQUARTERS'
      : buildingId === 'web-studio'
        ? 'ENTERING WEB STUDIO'
        : buildingId === 'lanzar-id'
          ? 'ENTERING LANZAR ID COMPLEX'
          : buildingId === 'threadline'
            ? 'ENTERING THREADLINE FACILITY'
            : buildingId === 'clients'
              ? 'ENTERING OPERATIONS CENTER'
              : buildingId === 'labs'
                ? 'ENTERING LANZAR LABS'
                : buildingId === 'coffee'
                  ? 'ENTERING COFFEE POLICE PRECINCT'
                  : 'ENTERING OBSERVATORY';
  const loadingSub =
    buildingId === 'hq'
      ? 'ASCENDING TO HEADQUARTERS OBSERVATION DECK...'
      : buildingId === 'web-studio'
        ? 'ILLUMINATING BUTTERFLY-ROOF DESIGN FLOOR...'
        : buildingId === 'lanzar-id'
          ? 'INITIALIZING IDENTITY & AUTHENTICATION ATRIUM...'
          : buildingId === 'threadline'
            ? 'SYNCHRONIZING COMMUNICATIONS SIGNAL DECK...'
            : buildingId === 'clients'
              ? 'CONNECTING TO OPERATIONS CENTER...'
              : buildingId === 'labs'
                ? 'POWERING UP R&D WORKSHOP...'
                : buildingId === 'coffee'
                  ? 'DISPATCHING COFFEE COP & PATROL MAP...'
                  : 'CALIBRATING LABORATORY INSTRUMENTS...';

  if (!webglReady || contextLost) {
    return (
      <WebGLFallback message="Interactive 3D interior requires WebGL. Use the station panel below to explore every section directly." />
    );
  }

  const initialCameraPos: [number, number, number] =
    buildingId === 'hq'
      ? [0.35, 2.25, 5.85]
      : buildingId === 'web-studio'
        ? [0.35, 2.28, 5.15]
        : buildingId === 'lanzar-id' || buildingId === 'threadline'
          ? [0.35, 2.28, 5.25]
          : buildingId === 'clients' || buildingId === 'labs'
            ? [0.3, 2.32, 5.25]
            : [0.4, 2.55, 5.15];

  return (
    <WebGLErrorBoundary>
      <div className="orbital-canvas-shell">
        <Suspense
          fallback={
            <div className="interior-loading-veil" role="status" aria-live="polite">
              <div className="interior-loading-ring" aria-hidden="true" />
              <span className="interior-loading-title">{loadingTitle}</span>
              <span className="interior-loading-sub">{loadingSub}</span>
            </div>
          }
        >
          <Canvas
            key={buildingId}
            dpr={[1, 2]}
            camera={{ position: initialCameraPos, fov: 46, near: 0.1, far: 80 }}
            gl={{
              antialias: true,
              powerPreference: 'high-performance',
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.08
            }}
            onCreated={({ gl }) => {
              const handleLost = (e: Event) => {
                e.preventDefault();
                setContextLost(true);
              };
              gl.domElement.addEventListener('webglcontextlost', handleLost, false);
            }}
          >
            {buildingId === 'pythos' && (
              <PythosLabInterior
                activeObjectId={activeObjectId}
                hoveredObjectId={hoveredObjectId}
                reducedMotion={reducedMotion}
                onSelectObject={onSelectObject}
                onHoverObject={onHoverObject}
                onExitInterior={onExitInterior}
              />
            )}
            {buildingId === 'hq' && (
              <HqTowerInterior
                activeObjectId={activeObjectId}
                hoveredObjectId={hoveredObjectId}
                reducedMotion={reducedMotion}
                onSelectObject={onSelectObject}
                onHoverObject={onHoverObject}
                onExitInterior={onExitInterior}
              />
            )}
            {buildingId === 'web-studio' && (
              <WebStudioInterior
                activeObjectId={activeObjectId}
                hoveredObjectId={hoveredObjectId}
                reducedMotion={reducedMotion}
                onSelectObject={onSelectObject}
                onHoverObject={onHoverObject}
                onExitInterior={onExitInterior}
              />
            )}
            {buildingId === 'lanzar-id' && (
              <LanzarIdInterior
                activeObjectId={activeObjectId}
                hoveredObjectId={hoveredObjectId}
                reducedMotion={reducedMotion}
                onSelectObject={onSelectObject}
                onHoverObject={onHoverObject}
                onExitInterior={onExitInterior}
              />
            )}
            {buildingId === 'threadline' && (
              <ThreadlineInterior
                activeObjectId={activeObjectId}
                hoveredObjectId={hoveredObjectId}
                reducedMotion={reducedMotion}
                onSelectObject={onSelectObject}
                onHoverObject={onHoverObject}
                onExitInterior={onExitInterior}
              />
            )}
            {buildingId === 'clients' && (
              <OperationsCenterInterior
                activeObjectId={activeObjectId}
                hoveredObjectId={hoveredObjectId}
                reducedMotion={reducedMotion}
                onSelectObject={onSelectObject}
                onHoverObject={onHoverObject}
                onExitInterior={onExitInterior}
              />
            )}
            {buildingId === 'labs' && (
              <LabsHangarInterior
                activeObjectId={activeObjectId}
                hoveredObjectId={hoveredObjectId}
                reducedMotion={reducedMotion}
                onSelectObject={onSelectObject}
                onHoverObject={onHoverObject}
                onExitInterior={onExitInterior}
              />
            )}
            {buildingId === 'coffee' && (
              <CoffeePrecinctInterior
                activeObjectId={activeObjectId}
                hoveredObjectId={hoveredObjectId}
                reducedMotion={reducedMotion}
                onSelectObject={onSelectObject}
                onHoverObject={onHoverObject}
                onExitInterior={onExitInterior}
              />
            )}
          </Canvas>
        </Suspense>
      </div>
    </WebGLErrorBoundary>
  );
}
