/*
    HomePage.tsx

    Master 3-level exploration page for LANZAR Mothership:
    LEVEL 1 (WORLD) -> LEVEL 2 (EXTERIOR) -> LEVEL 3 (INTERIOR) -> EXTERIOR -> WORLD

    Responsibilities

    - Coordinate exploration state machine and Escape key navigation
    - Manage smooth doorway transition veil between Exterior and lazy Interior
    - Keep navigation accessible across mouse, keyboard, touch, and WebGL fallback
*/

import { useCallback, useEffect, useRef, useState } from 'react';
import { getBuildingById } from '../config/buildings';
import type { ExplorationLevel } from '../config/buildings';
import { OrbitalScene } from '../components/orbital/OrbitalScene';
import { OrbitalOverlay } from '../components/orbital/OrbitalOverlay';
import { WorldNavigation } from '../components/world/WorldNavigation';
import { InteriorScene } from '../components/interiors/InteriorScene';
import { InteriorInformationPanel } from '../components/interiors/InteriorInformationPanel';
import { InteriorNavigation } from '../components/interiors/InteriorNavigation';
import type { ProjectedLandmarkMap } from '../components/orbital/types';

// =====================================
// Hooks
// =====================================

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return reduced;
}

// =====================================
// Component
// =====================================

export function HomePage() {
  const reducedMotion = usePrefersReducedMotion();

  const [replayKey, setReplayKey] = useState(0);
  const [level, setLevel] = useState<ExplorationLevel>('world');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [inspectedId, setInspectedId] = useState<string | null>('pythos');
  const [enteringInterior, setEnteringInterior] = useState(false);
  const [veilActive, setVeilActive] = useState(false);

  // Level 3 Interior state
  const [activeObjectId, setActiveObjectId] = useState<string>('pythos-character');
  const [hoveredObjectId, setHoveredObjectId] = useState<string | null>(null);
  const [dialogueIndex, setDialogueIndex] = useState(0);

  const projectedRef = useRef<ProjectedLandmarkMap>({});
  const transitionTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
    };
  }, []);

  const selectedBuilding = getBuildingById(selectedId);
  const activeBuilding =
    level === 'exterior'
      ? selectedBuilding
      : getBuildingById(hoveredId ?? inspectedId);

  const handleHoverBuilding = useCallback((id: string | null) => {
    setHoveredId(id);
    if (id) {
      setInspectedId(id);
    }
  }, []);

  const handleSelectBuilding = useCallback((id: string) => {
    setSelectedId(id);
    setInspectedId(id);
    setHoveredId(null);
    setLevel('exterior');
  }, []);

  const handleReturnToWorld = useCallback(() => {
    if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
    setEnteringInterior(false);
    setVeilActive(false);
    setLevel('world');
    setSelectedId(null);
    setHoveredId(null);
    document.body.style.cursor = '';
  }, []);

  const handleEnterInterior = useCallback(
    (buildingId: string) => {
      const building = getBuildingById(buildingId);
      if (!building?.hasInterior || !building.interior) return;

      setSelectedId(buildingId);
      setInspectedId(buildingId);
      setEnteringInterior(true);
      setVeilActive(true);
      document.body.style.cursor = '';

      if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = window.setTimeout(() => {
        setActiveObjectId(building.interior!.objects[0]?.id ?? 'pythos-character');
        setHoveredObjectId(null);
        setDialogueIndex(0);
        setLevel('interior');
        setEnteringInterior(false);
        transitionTimerRef.current = window.setTimeout(() => {
          setVeilActive(false);
        }, 120);
      }, reducedMotion ? 20 : 460);
    },
    [reducedMotion]
  );

  const handleExitInterior = useCallback(() => {
    setVeilActive(true);
    document.body.style.cursor = '';
    if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
    transitionTimerRef.current = window.setTimeout(() => {
      setLevel('exterior');
      setHoveredObjectId(null);
      transitionTimerRef.current = window.setTimeout(() => {
        setVeilActive(false);
      }, 120);
    }, reducedMotion ? 20 : 280);
  }, [reducedMotion]);

  const handleSelectInteriorObject = useCallback((id: string) => {
    setActiveObjectId(id);
    if (id === 'pythos-character') {
      setDialogueIndex((prev) => prev + 1);
    }
  }, []);

  const handleClickCharacter = useCallback((buildingId: string) => {
    const building = getBuildingById(buildingId);
    if (!building) return;
    setInspectedId(buildingId);
    if (building.hasInterior) {
      handleEnterInterior(buildingId);
    }
  }, [handleEnterInterior]);

  // Escape steps cleanly backward through the 3 exploration levels
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (level === 'interior') {
        handleExitInterior();
      } else if (level === 'exterior') {
        handleReturnToWorld();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [level, handleExitInterior, handleReturnToWorld]);

  const interiorObjects = selectedBuilding?.interior?.objects ?? [];
  const activeInteriorObject =
    interiorObjects.find((o) => o.id === (hoveredObjectId ?? activeObjectId)) ??
    interiorObjects[0] ??
    null;

  return (
    <main className="orbital-stage" aria-label="LANZAR Interactive Atomic Age World">
      <WorldNavigation
        level={level}
        selectedBuilding={selectedBuilding}
        onReturnToWorld={handleReturnToWorld}
        onExitInterior={handleExitInterior}
        onEnterInterior={handleEnterInterior}
        onReplayIntro={() => {
          handleReturnToWorld();
          setReplayKey((k) => k + 1);
        }}
      />

      {level !== 'interior' ? (
        <>
          <OrbitalScene
            replayKey={replayKey}
            reducedMotion={reducedMotion}
            hoveredId={hoveredId}
            focusedId={selectedId}
            enteringInterior={enteringInterior}
            onHoverLandmark={handleHoverBuilding}
            onSelectLandmark={handleSelectBuilding}
            onEnterInterior={handleEnterInterior}
            onClickCharacter={handleClickCharacter}
            onClearFocus={handleReturnToWorld}
            onProjectUpdate={(map) => {
              projectedRef.current = map;
            }}
          />
          <div className="orbital-vignette" aria-hidden="true" />
          <OrbitalOverlay
            level={level}
            activeBuilding={activeBuilding}
            hoveredId={hoveredId}
            focusedId={selectedId}
            onHoverBuilding={handleHoverBuilding}
            onSelectBuilding={handleSelectBuilding}
            onEnterInterior={handleEnterInterior}
            onReturnToWorld={handleReturnToWorld}
            projectedRef={projectedRef}
          />
        </>
      ) : (
        selectedBuilding &&
        activeInteriorObject && (
          <>
            <InteriorScene
              buildingId={selectedBuilding.id}
              activeObjectId={activeObjectId}
              hoveredObjectId={hoveredObjectId}
              reducedMotion={reducedMotion}
              onSelectObject={handleSelectInteriorObject}
              onHoverObject={setHoveredObjectId}
              onExitInterior={handleExitInterior}
            />

            <div className="telemetry-panel-desktop">
              <InteriorInformationPanel
                building={selectedBuilding}
                activeObject={activeInteriorObject}
                dialogueIndex={dialogueIndex}
                onNextDialogue={() => setDialogueIndex((prev) => prev + 1)}
                onExitInterior={handleExitInterior}
                onReturnToWorld={handleReturnToWorld}
              />
            </div>

            <div className="explorer-dock-shell">
              <InteriorNavigation
                objects={interiorObjects}
                activeObjectId={activeObjectId}
                onSelectObject={handleSelectInteriorObject}
                onHoverObject={setHoveredObjectId}
                onExitInterior={handleExitInterior}
              />
              <div className="telemetry-panel-mobile">
                <InteriorInformationPanel
                  building={selectedBuilding}
                  activeObject={activeInteriorObject}
                  dialogueIndex={dialogueIndex}
                  onNextDialogue={() => setDialogueIndex((prev) => prev + 1)}
                  onExitInterior={handleExitInterior}
                  onReturnToWorld={handleReturnToWorld}
                />
              </div>
              <footer className="hud-bottombar">
                <div className="hud-cue">
                  <span>Click Objects to Inspect</span>
                  <span className="hud-cue-sep" aria-hidden="true">•</span>
                  <span>Esc to Exit</span>
                </div>
                <div className="hud-footer-right">
                  <span>{selectedBuilding.interior?.roomSubtitle}</span>
                </div>
              </footer>
            </div>
          </>
        )
      )}

      {/* Smooth cinematic doorway crossfade veil */}
      <div
        className={`transition-veil ${veilActive ? 'is-active' : ''}`}
        aria-hidden="true"
      />
    </main>
  );
}
