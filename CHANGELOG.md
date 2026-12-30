# Changelog

All notable changes to LANZAR Mothership (`lanzar.me`) are documented in this file.
Format follows Semantic Versioning (`Major.Minor.Patch`).

## [2.2.0] — 2026-12-30

### Added
- **LANZAR ID live commercial launch (`9ec4f53`):** Approved HYBRID (`A1` 60-second 3-step launchpad + `A2` security shield & interactive MAU cost gauge, zero raw code box) panel (`LanzarIdHybridPanel.tsx`) integrated across `/id/auth-server/` and `/id/pricing/`.
- Live self-service Stripe Checkout & Customer Portal signup links (`https://auth.lanzar.me/?view=account&mode=signup&plan=<tier>`) across pricing cards and the homepage Utility Strip (`LANZAR ID`, `Free Auth ↗`).

### Changed
- Updated remaining planned-billing copy across `LanzarIdInterior.tsx` (3D Identity Plans screen), `LanzarIdReaderModal.tsx` (`/id/developers/`), `AccessibleWorldDirectory.tsx`, `routes.ts` SEO/JSON-LD metadata, and `hqPolicies.json` (`/terms/` Section 2, Last Updated December 30, 2026) to reflect live Stripe commercial billing (keeping SMS carrier MFA accurately flagged as pending carrier activation).
- Tightened Utility Strip chips and widened responsive left-alignment rules (`900px–1599px` + scrollable slim mobile landscape) so all viewports keep clear spacing from the telemetry panel and top nav.
- Bumped `package.json` version from `2.1.0` to `2.2.0`.

## [2.1.0] — 2026-12-30

### Added
- High-visibility homepage **Utility Strip** (`UtilityStrip.tsx`) featuring **`Need IT Help Now?`** (`https://it.lanzar.me`) with explicit **Boston–Worcester In-Person · Remote Support** distinction (plus compact **`Boston–Worcester · Remote`** sub-line on mobile portrait), `Web Studio`, `PROJECTS`, and `Client Portal ↗`.
- Compact dismissible mobile brief cards for both portrait (`390×844`) and landscape (`844×390`) viewports, keeping the full `100dvh` 3D planet visible and clear of unintended facility panels on fresh load.
- Procedural ocean roughness sheen map (`roughnessMap`) in `planetTexture.ts` and `meshStandardMaterial` planet shading in `AtomicPlanet.tsx`.

### Changed
- Widened planetary building distribution across `pythos`, `web-studio`, `lanzar-id`, and `clients` (`58.3°` minimum great-circle separation across all 7 visible landmarks) with updated `roamingWaypoints` for Rusty.
- Enriched Fresnel atmospheric rim glow and diorama lighting balance in `OrbitalScene.tsx`.
- Enlarged exterior character LOD scales (~20%) so all six v2 characters read clearly on approach (`pythos` `0.25`, others `0.24`).
- Upgraded `BuildingSignage.tsx` to aspect-matched `1024px` wide-sans high-contrast lettering (`Space Grotesk` `900`, `anisotropy = 8`), enlarged and skyward-tilted all planetary marquees, and enabled clean front-facing station callout labels by default (desktop + compact mobile, hover-only leader beam, safe-band clipping).
- Renamed top-navigation `Directory` control to **`Projects`** (`LANZAR PROJECTS // ACCESSIBLE WORLD DIRECTORY`).
- Left-aligned and constrained `.p2-utility-strip` on `900px–1419px` viewports to eliminate overlap with the upper-right telemetry panel.
- Bumped `package.json` version from `2.0.1` to `2.1.0`.

## [2.0.1] — 2026-12-30

### Added
- Centralized `src/utils/analytics.ts` module wrapping deferred Google Analytics with privacy filtering and outbound conversion tracking (replacing inline `gtag(...)`).
- `componentDidCatch` error logging in `LanzarCharacter` for recoverable 3D model load failures.
- `public/humans.txt` and `CHANGELOG.md`.

### Changed
- Updated `netlify.toml` unknown-route fallback from soft-200 `/* -> /index.html` to real HTTP `404` (`/* -> /404.html`).
- Replaced visitor-facing "Googie Space Tower" and "Mission Control" copy remnants with LANZAR Headquarters / Operations terminology while preserving internal identifiers.
- Updated `package.json` version from `2.0.0-alpha.1` to `2.0.1`.

### Removed
- Removed unused local Windows `referenceArtUrl` paths from `src/config/characters.ts` runtime bundle.
- Untracked `tsconfig.app.tsbuildinfo` and ignored `.vite/` and `*.tsbuildinfo` build artifacts.

### Fixed
- **Labs raycast click-through (`b6715dd`):** Added planet-sphere pointer occlusion in `AtomicPlanet.tsx` and focused-building body click-to-enter handling in `InteractiveBuilding.tsx` so clicking LANZAR Labs never pierces through the globe to HQ or ejects to World view.

## [2.0.0] — 2026-12-29

### Added
- Full Atomic Age interactive 3D Mothership world replacing the legacy static homepage (`691cbf3`).
- Seven bespoke Atomic Age 3D facility interiors: LANZAR Headquarters, PYTHOS Observatory, Web Studio, LANZAR ID Complex, Threadline Communications, Operations Center, and LANZAR Labs.
- Six Blender `.glb` 3D character models (Pythos, Mina, Stella, Penny, Pete, Rusty).
- Configuration-driven Product Registry with strict hidden/development leak prevention.
- 55 statically prerendered canonical SEO routes with unique titles, descriptions, single H1s, and JSON-LD structured data.
- Accessible World Directory, keyboard navigation, focus traps, reduced-motion support, and WebGL fallback.

### Removed
- Removed 43 unused legacy/duplicate files from `public/` (−22.28 MB / −48.5% `dist/` payload).

## [1.0.0] — 2026-11-14

### Baseline
- Original static LANZAR homepage (`46da8dd`, tagged `v1-original-production`, archived with verified SHA-256 manifest).
