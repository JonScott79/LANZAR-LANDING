# Changelog

All notable changes to LANZAR Mothership (`lanzar.me`) are documented in this file.
Format follows Semantic Versioning (`Major.Minor.Patch`).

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
