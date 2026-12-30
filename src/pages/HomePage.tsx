/*
    HomePage.tsx

    Master 3-level exploration page for LANZAR Mothership:
    LEVEL 1 (WORLD) -> LEVEL 2 (EXTERIOR) -> LEVEL 3 (INTERIOR) -> EXTERIOR -> WORLD

    Responsibilities

    - Synchronize browser URL (/pythos, /hq, /about/, /about/:slug, /blog, /blog/:slug,
      /contact, /privacy, /terms, /id, /labs, /clients, /threadline, /) with 3D world state
    - Mount dynamic RouteMetadata (title, canonical, robots, JSON-LD) per route
    - Keep AccessibleWorldDirectory and HqReaderModal accessible with zero WebGL
    - Manage smooth doorway transition veil between Exterior and lazy Interiors
*/

import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getBuildingById } from '../config/buildings';
import type { ExplorationLevel, InteriorActionKey } from '../config/buildings';
import { getProductsByBuilding } from '../config/products';
import {
  getPathForWorldState,
  resolveWorldRoute,
  WORLD_HOME_SEO
} from '../config/routes';
import { RouteMetadata } from '../seo/RouteMetadata';
import { OrbitalOverlay } from '../components/orbital/OrbitalOverlay';
import { WorldNavigation } from '../components/world/WorldNavigation';
import { AccessibleWorldDirectory } from '../components/world/AccessibleWorldDirectory';
import { InWorldReader } from '../components/world/InWorldReader';
import { HqReaderModal } from '../components/world/HqReaderModal';
import { PythosReaderModal } from '../components/world/PythosReaderModal';
import { WebStudioReaderModal } from '../components/world/WebStudioReaderModal';
import { LanzarIdReaderModal } from '../components/world/LanzarIdReaderModal';
import { FacilityReaderModal } from '../components/world/FacilityReaderModal';
import { InteriorInformationPanel } from '../components/interiors/InteriorInformationPanel';
import { InteriorNavigation } from '../components/interiors/InteriorNavigation';
import {
  ConceptSwitcherBar,
  type HomepageConceptId
} from '../components/p2/ConceptSwitcherBar';
import { UtilityStrip } from '../components/p2/UtilityStrip';
import { ConceptSplitDeck } from '../components/p2/ConceptSplitDeck';
import { ConceptSkylineStage } from '../components/p2/ConceptSkylineStage';
import type { ProjectedLandmarkMap } from '../components/orbital/types';

// Lazy-load Three.js / R3F / GSAP 3D engines out of the initial entry bundle
const OrbitalScene = lazy(() =>
  import('../components/orbital/OrbitalScene').then((m) => ({
    default: m.OrbitalScene
  }))
);
const InteriorScene = lazy(() =>
  import('../components/interiors/InteriorScene').then((m) => ({
    default: m.InteriorScene
  }))
);

function OrbitalBootBackdrop() {
  return (
    <div className="orbital-boot-backdrop" aria-hidden="true">
      <svg
        className="orbital-boot-svg"
        viewBox="0 0 420 420"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="bootPlanetGrad" cx="35%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#14b8a6" stopOpacity="0.65" />
            <stop offset="65%" stopColor="#0c4f63" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#08101c" stopOpacity="0.1" />
          </radialGradient>
        </defs>
        <ellipse
          cx="210"
          cy="210"
          rx="178"
          ry="64"
          transform="rotate(-22 210 210)"
          stroke="#38bdf8"
          strokeWidth="1.8"
          strokeOpacity="0.34"
        />
        <ellipse
          cx="210"
          cy="210"
          rx="150"
          ry="94"
          transform="rotate(26 210 210)"
          stroke="#f5c444"
          strokeWidth="1.1"
          strokeOpacity="0.2"
        />
        <circle cx="210" cy="210" r="88" fill="url(#bootPlanetGrad)" />
      </svg>
    </div>
  );
}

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
  const location = useLocation();
  const navigate = useNavigate();

  const initialMatch = useMemo(
    () => resolveWorldRoute(location.pathname, location.search),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const [replayKey, setReplayKey] = useState(0);
  const [level, setLevel] = useState<ExplorationLevel>(initialMatch.level);
  const [selectedId, setSelectedId] = useState<string | null>(initialMatch.buildingId);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [inspectedId, setInspectedId] = useState<string | null>(
    initialMatch.buildingId ?? null
  );
  const [concept, setConcept] = useState<HomepageConceptId>(() => {
    const param = new URLSearchParams(location.search).get('concept');
    return param === 'b' || param === 'c' ? param : 'a';
  });
  const [enteringInterior, setEnteringInterior] = useState(false);
  const [veilActive, setVeilActive] = useState(false);
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const [briefBuildingId, setBriefBuildingId] = useState<string | null>(null);
  const [retiredDismissed, setRetiredDismissed] = useState(false);
  // Defer heavy WebGL scene mount until after first HUD paint (or first interaction)
  const [sceneReady, setSceneReady] = useState(
    () => initialMatch.level !== 'world'
  );

  useEffect(() => {
    if (sceneReady) return;
    let cancelled = false;
    let timeoutId = 0;
    let idleId = 0;

    const enableScene = () => {
      if (!cancelled) setSceneReady(true);
    };

    const isCompact = typeof window !== 'undefined' && window.innerWidth < 900;
    const rafId = requestAnimationFrame(() => {
      const win = window as Window & {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
        cancelIdleCallback?: (id: number) => void;
      };
      if (win.requestIdleCallback) {
        idleId = win.requestIdleCallback(enableScene, {
          timeout: isCompact ? 350 : 180
        });
      } else {
        timeoutId = window.setTimeout(enableScene, isCompact ? 240 : 100);
      }
    });

    window.addEventListener('pointerdown', enableScene, { once: true, passive: true });
    window.addEventListener('keydown', enableScene, { once: true });

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      if (timeoutId) window.clearTimeout(timeoutId);
      const win = window as Window & { cancelIdleCallback?: (id: number) => void };
      if (idleId && win.cancelIdleCallback) win.cancelIdleCallback(idleId);
      window.removeEventListener('pointerdown', enableScene);
      window.removeEventListener('keydown', enableScene);
    };
  }, [sceneReady]);

  // Level 3 Interior state
  const [activeObjectId, setActiveObjectId] = useState<string>(
    initialMatch.initialStationId ?? 'pythos-character'
  );
  const [hoveredObjectId, setHoveredObjectId] = useState<string | null>(null);
  const [dialogueIndex, setDialogueIndex] = useState(0);

  const projectedRef = useRef<ProjectedLandmarkMap>({});
  const transitionTimerRef = useRef<number | null>(null);
  const isTransitioningRef = useRef(false);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
    };
  }, []);

  const routeMatch = useMemo(
    () => resolveWorldRoute(location.pathname, location.search),
    [location.pathname, location.search]
  );

  // Normalize legacy /blog/*.html URLs without unmounting HomePage or 3D canvas
  useEffect(() => {
    if (location.pathname.startsWith('/blog/') && /\.html$/i.test(location.pathname)) {
      navigate(location.pathname.replace(/\.html$/i, ''), { replace: true });
    }
  }, [location.pathname, navigate]);

  // Handle retired redirect entries gracefully
  useEffect(() => {
    if (routeMatch.retiredProduct?.routing.retiredRedirectTo) {
      navigate(routeMatch.retiredProduct.routing.retiredRedirectTo, { replace: true });
    }
  }, [routeMatch.retiredProduct, navigate]);

  // Sync browser Back/Forward & direct link clicks into 3D world state
  useEffect(() => {
    if (isTransitioningRef.current) return;
    setRetiredDismissed(false);

    if (routeMatch.level === 'interior' && routeMatch.buildingId) {
      const building = getBuildingById(routeMatch.buildingId);
      if (building?.hasInterior && building.interior) {
        setSelectedId(routeMatch.buildingId);
        setInspectedId(routeMatch.buildingId);
        setHoveredId(null);
        setActiveObjectId((prev) => {
          if (routeMatch.initialStationId) return routeMatch.initialStationId;
          const stillValid = building.interior!.objects.some((o) => o.id === prev);
          return stillValid ? prev : building.interior!.objects[0]?.id ?? 'pythos-character';
        });
        setHoveredObjectId(null);
        setDialogueIndex(0);
        setLevel('interior');
        return;
      }
    }

    if (routeMatch.level === 'exterior' && routeMatch.buildingId) {
      const building = getBuildingById(routeMatch.buildingId);
      if (building) {
        setSelectedId(building.id);
        setInspectedId(building.id);
        setHoveredId(null);
        setLevel('exterior');
        return;
      }
    }

    setLevel('world');
    setSelectedId(null);
    setHoveredId(null);
    setInspectedId(null);
  }, [routeMatch.level, routeMatch.buildingId, routeMatch.initialStationId]);

  const currentUrl = location.pathname + location.search;

  const pushUrlForState = useCallback(
    (nextLevel: ExplorationLevel, nextBuildingId: string | null) => {
      const target = getPathForWorldState(nextLevel, nextBuildingId);
      if (target !== currentUrl) {
        navigate(target);
      }
    },
    [currentUrl, navigate]
  );

  const selectedBuilding = getBuildingById(selectedId);
  const activeBuilding =
    level === 'exterior'
      ? selectedBuilding
      : getBuildingById(hoveredId ?? inspectedId);

  const activeSeo = useMemo(() => {
    if (
      routeMatch.retiredProduct ||
      routeMatch.hqReader ||
      routeMatch.pythosReader ||
      routeMatch.webStudioReader ||
      routeMatch.lanzarIdReader ||
      routeMatch.facilityReader
    ) {
      return routeMatch.seo;
    }
    if (level === 'world') return WORLD_HOME_SEO;
    return routeMatch.seo;
  }, [level, routeMatch]);

  const handleHoverBuilding = useCallback((id: string | null) => {
    setHoveredId(id);
    if (id && typeof window !== 'undefined' && window.innerWidth >= 900) {
      setInspectedId(id);
    }
  }, []);

  const handleSelectBuilding = useCallback(
    (id: string) => {
      if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
      isTransitioningRef.current = false;
      setSelectedId(id);
      setInspectedId(id);
      setHoveredId(null);
      setLevel('exterior');
      pushUrlForState('exterior', id);
    },
    [pushUrlForState]
  );

  const handleSelectConcept = useCallback(
    (next: HomepageConceptId) => {
      setConcept(next);
      if (next === 'a') {
        navigate('/');
      } else {
        navigate(`/?concept=${next}`);
      }
    },
    [navigate]
  );

  const handleReturnToWorld = useCallback(() => {
    if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
    isTransitioningRef.current = false;
    setEnteringInterior(false);
    setVeilActive(false);
    setLevel('world');
    setSelectedId(null);
    setHoveredId(null);
    setInspectedId(null);
    document.body.style.cursor = '';
    pushUrlForState('world', null);
  }, [pushUrlForState]);

  const handleEnterInterior = useCallback(
    (buildingId: string) => {
      const building = getBuildingById(buildingId);
      if (!building?.hasInterior || !building.interior) return;

      isTransitioningRef.current = true;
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
        pushUrlForState('interior', buildingId);
        transitionTimerRef.current = window.setTimeout(() => {
          setVeilActive(false);
          isTransitioningRef.current = false;
        }, 120);
      }, reducedMotion ? 20 : 460);
    },
    [pushUrlForState, reducedMotion]
  );

  const handleExitInterior = useCallback(() => {
    isTransitioningRef.current = true;
    setVeilActive(true);
    document.body.style.cursor = '';
    if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
    transitionTimerRef.current = window.setTimeout(() => {
      setLevel('exterior');
      setHoveredObjectId(null);
      pushUrlForState('exterior', selectedId);
      transitionTimerRef.current = window.setTimeout(() => {
        setVeilActive(false);
        isTransitioningRef.current = false;
      }, 120);
    }, reducedMotion ? 20 : 280);
  }, [pushUrlForState, reducedMotion, selectedId]);

  const handleSelectInteriorObject = useCallback((id: string) => {
    setActiveObjectId(id);
    setHoveredObjectId(null);
    if (
      id === 'pythos-character' ||
      id === 'mina-podium' ||
      id === 'penny-podium' ||
      id === 'stella-podium' ||
      id === 'pete-podium' ||
      id === 'rusty-podium'
    ) {
      setDialogueIndex((prev) => prev + 1);
    }
  }, []);

  const handleTriggerInteriorAction = useCallback(
    (action: InteriorActionKey) => {
      switch (action) {
        case 'open-hq-story':
          navigate('/about/');
          break;
        case 'open-hq-blog':
          navigate('/blog');
          break;
        case 'open-hq-contact':
          navigate('/contact');
          break;
        case 'open-hq-privacy':
          navigate('/privacy');
          break;
        case 'open-hq-terms':
          navigate('/terms');
          break;
        case 'open-pythos-terminal':
          navigate('/pythos/terminal');
          break;
        case 'open-pythos-equations':
          navigate('/pythos/equations');
          break;
        case 'open-pythos-physics':
          navigate('/pythos/physics-lab');
          break;
        case 'open-pythos-research':
          navigate('/pythos/research');
          break;
        case 'open-web-capabilities':
          navigate('/services');
          break;
        case 'open-web-portfolio':
          navigate('/web/portfolio');
          break;
        case 'open-web-pricing':
          navigate('/web/pricing');
          break;
        case 'open-web-brief':
          navigate('/web/brief');
          break;
        case 'open-web-meet-jon':
          navigate('/web/meet-jon');
          break;
        case 'open-web-consultation':
          navigate('/web/consultation');
          break;
        case 'open-id-auth-server':
          navigate('/id/auth-server');
          break;
        case 'open-id-developers':
          navigate('/id/developers');
          break;
        case 'open-id-pricing':
          navigate('/id/pricing');
          break;
        case 'open-id-docs':
          navigate('/id/documentation');
          break;
        case 'open-id-my-account':
          navigate('/id/my-account');
          break;
        case 'open-id-security':
          navigate('/id/security');
          break;
        case 'open-threadline-engine':
          navigate('/threadline/engine');
          break;
        case 'open-threadline-cases':
          navigate('/threadline/cases');
          break;
        case 'open-threadline-launch':
          navigate('/threadline/launch');
          break;
        case 'open-clients-portal':
          navigate('/clients/portal');
          break;
        case 'open-clients-support':
          navigate('/support');
          break;
        case 'open-clients-it-plans':
          navigate('/clients/it-plans');
          break;
        case 'open-labs-ai':
          navigate('/labs/ai');
          break;
        case 'open-labs-thermopredict':
          navigate('/labs/thermopredict');
          break;
        case 'open-labs-stir-my-coffee':
          navigate('/labs/stir-my-coffee');
          break;
        case 'exit-interior':
          handleExitInterior();
          break;
        case 'next-dialogue':
          setDialogueIndex((prev) => prev + 1);
          break;
      }
    },
    [handleExitInterior, navigate]
  );

  const handleClickCharacter = useCallback(
    (buildingId: string) => {
      const building = getBuildingById(buildingId);
      if (!building) return;
      setInspectedId(buildingId);
      if (building.hasInterior) {
        handleEnterInterior(buildingId);
      }
    },
    [handleEnterInterior]
  );

  const handleCloseHqReader = useCallback(() => navigate('/hq'), [navigate]);
  const handleClosePythosReader = useCallback(() => navigate('/pythos'), [navigate]);
  const handleCloseWebStudioReader = useCallback(() => navigate('/web'), [navigate]);
  const handleCloseLanzarIdReader = useCallback(() => navigate('/id'), [navigate]);
  const handleCloseFacilityReader = useCallback(() => {
    const facility = routeMatch.facilityReader?.facility;
    if (facility === 'threadline') navigate('/threadline');
    else if (facility === 'clients') navigate('/clients');
    else if (facility === 'labs') navigate('/labs');
    else navigate('/');
  }, [navigate, routeMatch.facilityReader?.facility]);
  const handleReaderNavigate = useCallback((path: string) => navigate(path), [navigate]);
  const handleCloseDirectory = useCallback(() => setDirectoryOpen(false), []);
  const handleCloseBrief = useCallback(() => setBriefBuildingId(null), []);
  const handleCloseRetired = useCallback(() => {
    setRetiredDismissed(true);
    navigate('/');
  }, [navigate]);

  // Escape steps cleanly backward through the 3 exploration levels (unless a modal is open)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key !== 'Escape' ||
        directoryOpen ||
        briefBuildingId ||
        routeMatch.hqReader ||
        routeMatch.pythosReader ||
        routeMatch.webStudioReader ||
        routeMatch.lanzarIdReader ||
        routeMatch.facilityReader
      ) {
        return;
      }
      if (level === 'interior') {
        handleExitInterior();
      } else if (level === 'exterior') {
        handleReturnToWorld();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    briefBuildingId,
    directoryOpen,
    routeMatch.hqReader,
    routeMatch.pythosReader,
    routeMatch.webStudioReader,
    routeMatch.lanzarIdReader,
    routeMatch.facilityReader,
    level,
    handleExitInterior,
    handleReturnToWorld
  ]);

  const briefBuilding = getBuildingById(briefBuildingId);
  const briefProducts = briefBuilding ? getProductsByBuilding(briefBuilding.id) : [];

  const interiorObjects = selectedBuilding?.interior?.objects ?? [];
  const activeInteriorObject =
    interiorObjects.find((o) => o.id === (hoveredObjectId ?? activeObjectId)) ??
    interiorObjects[0] ??
    null;

  const retiredNoticeProduct =
    routeMatch.retiredProduct &&
    !routeMatch.retiredProduct.routing.retiredRedirectTo &&
    !retiredDismissed
      ? routeMatch.retiredProduct
      : null;

  const hasReaderH1 = Boolean(
    routeMatch.hqReader ||
      routeMatch.pythosReader ||
      routeMatch.webStudioReader ||
      routeMatch.lanzarIdReader ||
      routeMatch.facilityReader ||
      briefBuilding ||
      retiredNoticeProduct
  );

  const pageHeadingText =
    level === 'interior' && selectedBuilding?.interior
      ? `${selectedBuilding.buildingName} — ${selectedBuilding.interior.roomTitle}`
      : level === 'exterior' && selectedBuilding
        ? `${selectedBuilding.name} — ${selectedBuilding.buildingName}`
        : 'LANZAR — Launch Bigger.';

  return (
    <main className="orbital-stage" aria-label="LANZAR Interactive Atomic Age World">
      <RouteMetadata seo={activeSeo} />
      {!hasReaderH1 && <h1 className="sr-only">{pageHeadingText}</h1>}

      <WorldNavigation
        level={level}
        selectedBuilding={selectedBuilding}
        directoryOpen={directoryOpen}
        onToggleDirectory={() => setDirectoryOpen((v) => !v)}
        onReturnToWorld={handleReturnToWorld}
        onExitInterior={handleExitInterior}
        onEnterInterior={handleEnterInterior}
        onReplayIntro={() => {
          handleReturnToWorld();
          setReplayKey((k) => k + 1);
        }}
      />

      {level === 'world' && (
        <ConceptSwitcherBar concept={concept} onSelect={handleSelectConcept} />
      )}

      {level !== 'interior' ? (
        level === 'world' && concept === 'b' ? (
          <ConceptSplitDeck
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
            onExpandWorld={() => handleSelectConcept('a')}
            onOpenProjects={() => setDirectoryOpen(true)}
            projectedRef={projectedRef}
          />
        ) : level === 'world' && concept === 'c' ? (
          <ConceptSkylineStage
            onLaunchWorld={() => handleSelectConcept('a')}
            onSelectBuilding={handleSelectBuilding}
            onOpenProjects={() => setDirectoryOpen(true)}
          />
        ) : (
          <>
            {level === 'world' && (
              <UtilityStrip onOpenProjects={() => setDirectoryOpen(true)} />
            )}
            {sceneReady ? (
              <Suspense fallback={<OrbitalBootBackdrop />}>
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
              </Suspense>
            ) : (
              <OrbitalBootBackdrop />
            )}
            <div className="orbital-vignette" aria-hidden="true" />
            <OrbitalOverlay
              level={level}
              activeBuilding={activeBuilding}
              hoveredId={hoveredId}
              focusedId={selectedId}
              onHoverBuilding={handleHoverBuilding}
              onSelectBuilding={handleSelectBuilding}
              onEnterInterior={handleEnterInterior}
              onOpenBrief={(id) => setBriefBuildingId(id)}
              onReturnToWorld={handleReturnToWorld}
              projectedRef={projectedRef}
            />
          </>
        )
      ) : (
        selectedBuilding &&
        activeInteriorObject && (
          <>
            <Suspense fallback={<OrbitalBootBackdrop />}>
              <InteriorScene
                buildingId={selectedBuilding.id}
                activeObjectId={activeObjectId}
                hoveredObjectId={hoveredObjectId}
                reducedMotion={reducedMotion}
                onSelectObject={handleSelectInteriorObject}
                onHoverObject={setHoveredObjectId}
                onExitInterior={handleExitInterior}
              />
            </Suspense>

            <div className="telemetry-panel-desktop">
              <InteriorInformationPanel
                building={selectedBuilding}
                activeObject={activeInteriorObject}
                dialogueIndex={dialogueIndex}
                onNextDialogue={() => setDialogueIndex((prev) => prev + 1)}
                onTriggerAction={handleTriggerInteriorAction}
                onExitInterior={handleExitInterior}
                onReturnToWorld={handleReturnToWorld}
              />
            </div>

            <div className="explorer-dock-shell">
              <InteriorNavigation
                objects={interiorObjects}
                activeObjectId={activeObjectId}
                facilityName={selectedBuilding.buildingName}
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
                  onTriggerAction={handleTriggerInteriorAction}
                  onExitInterior={handleExitInterior}
                  onReturnToWorld={handleReturnToWorld}
                />
              </div>
              <footer className="hud-bottombar">
                <div className="hud-cue">
                  <span>Click Stations to Inspect</span>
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

      {/* Registry-driven accessible HTML directory (crawlable even when closed) */}
      <AccessibleWorldDirectory
        isOpen={directoryOpen}
        onClose={handleCloseDirectory}
        onSelectBuilding={handleSelectBuilding}
      />

      {/* HQ In-World Console Reader (Story Archive, Field Notes, Contact, Policies) */}
      <HqReaderModal
        reader={routeMatch.hqReader}
        onClose={handleCloseHqReader}
        onNavigate={handleReaderNavigate}
      />

      {/* PYTHOS Observatory In-World Console Reader (Terminal, Equations, Physics Lab, Research) */}
      <PythosReaderModal
        reader={routeMatch.pythosReader}
        onClose={handleClosePythosReader}
        onNavigate={handleReaderNavigate}
      />

      {/* Web Studio In-World Console Reader (Capabilities, Portfolio, Pricing, Brief, Meet Jon, Consult) */}
      <WebStudioReaderModal
        reader={routeMatch.webStudioReader}
        onClose={handleCloseWebStudioReader}
        onNavigate={handleReaderNavigate}
      />

      {/* LANZAR ID Complex In-World Console Reader (Auth Server, Developers, Pricing, OIDC Docs, My LANZAR, Security) */}
      <LanzarIdReaderModal
        reader={routeMatch.lanzarIdReader}
        onClose={handleCloseLanzarIdReader}
        onNavigate={handleReaderNavigate}
      />

      {/* Phase 1G Reusable Facility Console Reader (Threadline, Operations Center, LANZAR Labs) */}
      <FacilityReaderModal
        reader={routeMatch.facilityReader}
        onClose={handleCloseFacilityReader}
        onNavigate={handleReaderNavigate}
      />

      {/* In-World Facility Brief reader driven directly by Product Registry */}
      <InWorldReader
        isOpen={Boolean(briefBuilding)}
        eyebrow={`${briefBuilding?.buildingName.toUpperCase() ?? ''} // FACILITY BRIEF`}
        title={briefBuilding?.name ?? ''}
        titleAs="h1"
        dialogLabel={`${briefBuilding?.name ?? ''} Facility Brief`}
        accentColor={briefBuilding?.accentColor ?? '#14b8a6'}
        onClose={handleCloseBrief}
      >
        {briefBuilding && (
          <div className="facility-brief">
            <p className="in-world-reader-copy">{briefBuilding.description}</p>

            <ul className="facility-brief-highlights">
              {briefBuilding.highlights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>

            {briefProducts.map((product) => (
              <section key={product.id} className="facility-brief-section">
                <div className="facility-brief-head">
                  <h2>{product.name}</h2>
                  <span className="telemetry-status">{product.branding.statusLabel}</span>
                </div>
                <p className="facility-brief-tagline">{product.tagline}</p>
                <p className="in-world-reader-copy">{product.description}</p>

                {product.highlights.length > 0 && (
                  <ul className="facility-brief-highlights">
                    {product.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                )}

                {product.pricing && (
                  <div className="facility-brief-pricing">
                    {!product.pricing.billingOperational && product.pricing.billingNotice && (
                      <div className="facility-brief-notice" role="note">
                        <strong>Billing Status:</strong> {product.pricing.billingNotice}
                      </div>
                    )}
                    <div className="facility-brief-tiers">
                      {product.pricing.tiers.map((tier) => (
                        <div key={tier.name} className="facility-brief-tier">
                          <div className="facility-brief-tier-top">
                            <strong>{tier.name}</strong>
                            <span>{tier.price}</span>
                          </div>
                          <p>{tier.summary}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {product.links.length > 0 && (
                  <div className="facility-brief-links">
                    {product.links.map((link) =>
                      link.external ? (
                        <a
                          key={link.href}
                          className="telemetry-cta is-secondary"
                          style={{ width: 'auto', paddingInline: '16px' }}
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {link.label} ↗
                        </a>
                      ) : (
                        <Link
                          key={link.href}
                          className="telemetry-cta is-secondary"
                          style={{ width: 'auto', paddingInline: '16px' }}
                          to={link.href}
                          onClick={handleCloseBrief}
                        >
                          {link.label} →
                        </Link>
                      )
                    )}
                  </div>
                )}
              </section>
            ))}
          </div>
        )}
      </InWorldReader>

      {/* Graceful archival notice for retired products (zero hard 404s) */}
      <InWorldReader
        isOpen={Boolean(retiredNoticeProduct)}
        eyebrow="ARCHIVE NOTICE // RETIRED DESTINATION"
        title={retiredNoticeProduct?.name ?? ''}
        titleAs="h1"
        dialogLabel={`${retiredNoticeProduct?.name ?? ''} Archive Notice`}
        accentColor={retiredNoticeProduct?.branding.accentColor ?? '#f5c444'}
        onClose={handleCloseRetired}
      >
        <p className="in-world-reader-copy">
          {retiredNoticeProduct?.routing.retiredNotice}
        </p>
        <div className="in-world-reader-actions">
          <button
            type="button"
            className="telemetry-cta is-primary"
            style={{ width: 'auto', paddingInline: '20px' }}
            onClick={() => {
              setRetiredDismissed(true);
              navigate('/');
            }}
          >
            Return to LANZAR World →
          </button>
        </div>
      </InWorldReader>

      {/* Smooth cinematic doorway crossfade veil */}
      <div
        className={`transition-veil ${veilActive ? 'is-active' : ''}`}
        aria-hidden="true"
      />
    </main>
  );
}
