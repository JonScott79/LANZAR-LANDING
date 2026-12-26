/*
    InteriorScene.tsx

    On-demand lazy-loading wrapper for building interior 3D environments.

    Responsibilities

    - Lazy-load PythosLabInterior via React.lazy + Suspense into its own chunk
    - Display a crisp Atomic Age loading veil while assets calibrate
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

// Lazy-loaded interior chunk (only downloaded when entering the observatory!)
const PythosLabInterior = lazy(() => import('./PythosLabInterior'));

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

  if (!webglReady || contextLost) {
    return (
      <WebGLFallback message="Interactive 3D interior requires WebGL. Use the lab station panel below to explore Pythos and launch the app." />
    );
  }

  return (
    <WebGLErrorBoundary>
      <div className="orbital-canvas-shell">
        <Suspense
          fallback={
            <div className="interior-loading-veil" role="status" aria-live="polite">
              <div className="interior-loading-ring" aria-hidden="true" />
              <span className="interior-loading-title">ENTERING OBSERVATORY</span>
              <span className="interior-loading-sub">
                CALIBRATING LABORATORY INSTRUMENTS...
              </span>
            </div>
          }
        >
          <Canvas
            dpr={[1, 2]}
            camera={{ position: [0.4, 2.55, 5.15], fov: 46, near: 0.1, far: 80 }}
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
          </Canvas>
        </Suspense>
      </div>
    </WebGLErrorBoundary>
  );
}
