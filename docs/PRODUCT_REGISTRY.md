# LANZAR Extensible Product Registry Guide

The **Product Registry** is LANZAR's single, configuration-driven source of truth for adding, updating, hiding, launching, and retiring products, services, and projects inside the Atomic Age 3D civilization — **without redesigning the planet or scattering hardcoded links across the codebase**.

---

## Architecture Files

- `src/config/products/products.data.json` — Pure JSON registry data shared by **both** the TypeScript web app and the Node build-time validator/SEO prerenderer (zero drift!).
- `src/config/products/schema.ts` — TypeScript definitions for `ProductEntry`, lifecycle statuses, visibility controls, interior modes, pricing, SEO, and launch controls.
- `src/config/products/validator.ts` — Runtime & build validation rules enforcing uniqueness, referential integrity, zero-leak gating, retired-product safety, and billing honesty.
- `src/config/products/registry.ts` — Typed loader + authoritative query helpers (`isProductPublic`, `isProductInDirectory`, `isProductIndexable`, `getPublicProducts`, `getDirectoryProducts`, `getProductsByBuilding`, `getProductById`, `getProductByRoute`, `getRetiredProducts`).
- `scripts/prerender-routes.mjs` — Build-time validator, static HTML SEO prerenderer, and zero-leak scanner executed automatically during `npm run build`.

---

## Product Entry Schema (`ProductEntry`)

| Field | Required | Allowed Values / Notes |
| :--- | :---: | :--- |
| `id` | Yes | Unique kebab-case slug (e.g. `pythos`, `support-tickets`). |
| `name` | Yes | Display name (e.g. `PYTHOS`). |
| `tagline` | Yes | Concise one-line positioning statement. |
| `description` | Yes | Accurate summary (no invented claims). |
| `category` | Yes | `'software' \| 'service' \| 'platform' \| 'infrastructure' \| 'research' \| 'company'`. |
| `status` | Yes | `'planned' \| 'development' \| 'beta' \| 'available' \| 'retired'`. |
| `visibility` | Yes | `'public' \| 'hidden' \| 'internal'`. |
| `buildingId` | Yes | Must match a registered building ID in `src/config/buildings/`. Multiple products may share a building. |
| `characterId` | No | Optional (`CharacterId \| null`). Omit or set `null` when no character represents the product. |
| `interiorType` | Yes | `'bespoke' \| 'reusable-facility' \| 'terminal-exhibit'`. |
| `branding` | Yes | `{ accentColor, signageText, badgeLabel, statusLabel }`. |
| `routing` | Yes | `{ internalRoute, externalAppUrl, canonicalUrl, docsUrl, retiredNotice?, retiredRedirectTo? }`. Set `internalRoute: null` for shared-building exhibits without a standalone route. |
| `pricing` | No | `{ billingOperational, billingNotice?, tiers: [{ name, price, summary }] }`. |
| `links` | Yes | Array of `{ label, href, external }`. |
| `highlights` | Yes | Short factual bullet points. |
| `seo` | Yes | `{ title, description, indexable, jsonLdType }`. |
| `launchControls` | Yes | `{ featureFlag, allowPublicNav, allowDirectory, allowSitemap }`. |

---

## Two Registration Workflows

### Workflow A — Add a Product to an Existing Building (Config Only)
1. Open `src/config/products/products.data.json`.
2. Add a new `ProductEntry` referencing the existing `buildingId` (for example, `labs`, `clients`, or `hq`).
3. Set `interiorType: "terminal-exhibit"` (and `routing.internalRoute: null` unless the product deserves its own deep-link URL).
4. Set `characterId: null` if no character is assigned.
5. Run `npm run typecheck && npm run build`.
   - The validator verifies schema integrity & leak rules.
   - Public products automatically appear in the building's **Inside This Facility** Telemetry Panel section and the **Accessible World Directory** (when `allowDirectory: true`), and get prerendered SEO HTML if `internalRoute` is non-null and `indexable: true`.

### Workflow B — Add a New Building & Facility
1. Add a new `LandmarkKey` in `src/components/orbital/types.ts` and land coordinates in `src/components/orbital/planetTexture.ts`.
2. Add a building config file under `src/config/buildings/<id>.ts` and register it in `src/config/buildings/index.ts`.
3. Add the building's 3D exterior mesh in `src/components/orbital/PlanetArchitecture.tsx` reusing `InteractiveBuilding` and `BuildingSignage`.
4. Add one or more `ProductEntry` items referencing the new `buildingId` in `src/config/products/products.data.json` (prefer `interiorType: "reusable-facility"` initially; promote to `"bespoke"` only when justified).
5. Run `npm run typecheck && npm run build`.

---

## Mandatory Validation & Zero-Leak Rules

1. **Unique IDs:** Every `id` must be unique.
2. **Unique Routes:** Every non-null `routing.internalRoute` must be unique.
3. **Valid References:** `buildingId` must exist in `src/config/buildings/`; non-null `characterId` must exist in `src/config/characters.ts`.
4. **Hard Zero-Leak Invariant:** If `visibility !== 'public'` **OR** `status` is `'planned'` or `'development'`, then ALL of the following MUST be `false`:
   - `launchControls.allowPublicNav`
   - `launchControls.allowDirectory`
   - `launchControls.allowSitemap`
   - `seo.indexable`
5. **Retired Product Safety:** If `status === 'retired'`, the entry MUST define `routing.retiredNotice` or `routing.retiredRedirectTo`, and MUST have `launchControls.allowSitemap: false` and `seo.indexable: false`.
6. **Billing Honesty:** If `pricing` is defined with `billingOperational: false`, `pricing.billingNotice` must explain that live billing is not yet active.
7. **Independent Software Apps:** Public `'available'` or `'beta'` entries in `'software'`, `'platform'`, or `'infrastructure'` must specify `routing.externalAppUrl` so operational software remains independent from the mothership.

---

## Retiring a Product Gracefully

1. Change `status` to `"retired"`.
2. Set `seo.indexable: false`, `launchControls.allowPublicNav: false`, `launchControls.allowSitemap: false`.
3. Add either:
   - `routing.retiredNotice`: clear archival explanation rendered inside the reusable `InWorldReader` dialog when someone visits the old link, **or**
   - `routing.retiredRedirectTo`: safe destination path (e.g. `"/labs"`).
4. Keep the entry in `products.data.json` so old bookmarks and backlinks never produce hard 404s.

---

## Build-Time Leak Audit

During `npm run build`, `scripts/prerender-routes.mjs` scans all emitted public HTML files in `dist/` and fails the build if any hidden/development product identifier or name leaks into rendered public HTML.
