# LANZAR Complete Product & Service Portfolio Inventory

**Date:** December 26, 2026  
**Repository:** `C:\Projects\lanzar\homepage` (`JonScott79/LANZAR-LANDING`)  
**Branch:** `redesign/atomic-orbital` *(no push, no merge to `main`, no deploy, no edits to standalone repos)*  
**Scope Audited:** `C:\Projects\lanzar\`, `C:\Projects\stir-my-coffee\`, `C:\Projects\WPI\`, `C:\Projects\repos\`, `C:\Projects\disk-cleanup\`, `_docs\`, `git remotes`, `main:index.html`, `public/js/lanzar-id-mothership.js`, and live read-only HTTP `HEAD` reachability checks.

---

## 1. Executive Reconciliation Summary

| Metric | Count | Details |
| :--- | ---: | :--- |
| **Total Portfolio Items Cataloged** | **25** | 13 public active/beta offerings + 12 hidden, internal, planned, research-support, or legacy items |
| **Registry Entries (`products.data.json`)** | **16** | **13 public** + **3 strictly gated** (`atom`, `lanzar-resume`, `lanzar-disk-cleanup`) |
| **Visible World Facilities** | **7** | HQ, Web Studio, Pythos Observatory, LANZAR ID Complex, Threadline, Operations Center, LANZAR Labs *(+1 unlabelled gated slot)* |
| **Missing Public Items Added to Registry** | **2** | `brand-identity` (`web-studio`), `the-dispatch` (`hq`) |
| **Missing Internal Tools Tracked (Hidden)** | **1** | `lanzar-disk-cleanup` (`internal`, `development`, zero public exposure) |
| **Building Reassignments Fixed** | **1** | `managed-it` moved from `hq` → **`clients` (Operations Center)** |
| **Duplicate Pricing Blocks Removed** | **1** | Removed duplicated IT plans from `client-portal`; owned exclusively by `managed-it` |
| **Verified Public External URLs (`200 OK`)** | **14 / 14** *(+ `lanzar.me`)* | Checked via read-only `HEAD` requests in `validate-portfolio.mjs --check-urls` (zero forms, accounts, tickets, or transactions) |
| **Public Output Leak Count (`dist/**/*.html`)** | **0** | Zero occurrences of `LANZAR ATOM`, `LANZAR Reach`, `LANZAR Resume`, `LANZAR Disk Cleanup`, or `/atom` |

---

## 2. Master Portfolio Inventory

### 2.1 Public Products & Services (13 — All Registered in `products.data.json`)

| Name | Description & Actual Purpose | Category | Lifecycle | Visibility | Live URL / Destination | Source Repo / Dir | Verified Pricing | Prior Building | Proposed / Final Building | Internal Route | Needs Ext. Link | Registry Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| **PYTHOS** | Free AI math & physics tutor with 5-stage deterministic CAS verification (Math.js + SymPy) & Sim Lab (`$0` guardrail) | `software` | `available` | `public` | `https://pythos.lanzar.me` | `C:\Projects\lanzar\pythos` (`JonScott79/Pythos`) | Free (`$0` paywall-free) | `pythos` | `pythos` (Pythos Observatory) | `/pythos` | Yes | Updated (accuracy fix) |
| **LANZAR Web Studio** | Custom websites, web apps, hosting, SEO & performance | `service` | `available` | `public` | `https://web.lanzar.me` | `C:\Projects\lanzar\web` (`JonScott79/build.me`) | Live page: `$500` / `$1,200` / `$5,000` *(see §5.1)* | `web-studio` | `web-studio` (Web Studio) | `/web` | Optional (`web.lanzar.me`) | Updated (added `web.lanzar.me` link) |
| **Brand Identity & Design** | Cohesive visual systems, branding & custom graphics alongside Web Studio | `service` | `available` | `public` | `https://web.lanzar.me` | `C:\Projects\lanzar\web` + `_docs\Graphic Design Pricing.docx` | Unconfirmed `.docx` omitted *(see §5.2)* | *(missing)* | `web-studio` (Web Studio) | `null` | Yes (`web.lanzar.me`) | **Added** |
| **LANZAR Headquarters** | Veteran-owned company story (10 chapters), Field Notes (7 essays), founder contact & archive | `company` | `available` | `public` | `https://lanzar.me/about/`, `/blog.html` | `C:\Projects\lanzar\homepage` (`JonScott79/LANZAR-LANDING`) | N/A | `hq` | `hq` (LANZAR HQ) | `/hq` | No | Updated (added email/phone) |
| **The LANZAR Dispatch** | Official opt-in engineering & launch updates newsletter managed in LANZAR ID | `company` | `available` | `public` | `https://auth.lanzar.me` *(pref toggle)* | `homepage\public\js\lanzar-id-mothership.js` | Free (opt-in) | *(missing)* | `hq` (LANZAR HQ) | `null` | Yes (`auth.lanzar.me`) | **Added** |
| **LANZAR ID** | Multi-tenant OIDC authentication server (RS256 JWKS, PKCE `S256`, RTR, TOTP MFA) + Developer Console | `infrastructure` | `available` | `public` | `https://auth.lanzar.me` + `https://auth-api.lanzar.me/.well-known/openid-configuration` | `C:\Projects\lanzar\auth` (`JonScott79/LANZAR-Auth`) | Planned: `$0` / `$29.99` / `$99.99` / `$299.99` / Custom *(live billing NOT active)* | `lanzar-id` | `lanzar-id` (LANZAR ID Complex) | `/id` | Yes | Updated (OIDC discovery link) |
| **Threadline** | Local-first forensic chat timeline engine (v0.3.0): SMS/MMS XML, WhatsApp, HTML, Email/MBOX, ZIP, SQLite WAL/FTS5, `.tl` case files | `software` | `beta` | `public` | `https://threadline.lanzar.me` | `C:\Projects\lanzar\threadline\website` (`JonScott79/threadline`) | None published | `threadline` | `threadline` (Threadline Facility) | `/threadline` | Yes | Updated (v0.3.0 verified features) |
| **Client Portal** | Client account dashboard: organization, locations, equipment registry, authorized users, Stripe billing | `platform` | `available` | `public` | `https://portal.lanzar.me` | `C:\Projects\lanzar\portal` (`JonScott79/lanzar-portal`) | N/A *(deduplicated; IT plans moved to `managed-it`)* | `clients` | `clients` (Operations Center) | `/clients` | Yes | Updated (deduplicated pricing) |
| **Support Tickets** | 5-stage diagnostic ticket intake for Managed IT, Web Services & Threadline App Support | `platform` | `available` | `public` | `https://tickets.lanzar.me` | `C:\Projects\lanzar\tickets\website` (`JonScott79/lanzar-tickets`) | N/A | `clients` | `clients` (Operations Center, `characterId: null`) | `null` | Yes | Verified (`characterId: null`) |
| **Managed IT Support** | Local Boston–Worcester home & small business IT plans + one-time support | `service` | `available` | `public` | `https://it.lanzar.me` (`tech-pricing.html`) | `C:\Projects\lanzar\IT` (`JonScott79/homenet-hudson`) | `$49/mo` (1 hr), `$250/mo` (2 hrs), `$500/mo` (5 hrs), `$150/hr` one-time | **`hq` (wrong)** | **`clients` (Operations Center)** | `null` | Yes | **Reassigned + verified pricing** |
| **LANZAR AI** | Dual-persona engineering workbench (Penny & Pete), 3-tier memory & 8 canonical instruments | `software` | `beta` | `public` | `https://ai.lanzar.me` | `C:\Projects\lanzar\AI` (`JonScott79/lanzar-ai`) | None published | `labs` | `labs` (LANZAR Labs) | `/labs` | Yes | Verified |
| **ThermoPredict** | AI-powered chemical prediction platform developed in collaboration with WPI | `research` | `beta` (`BUILDING`) | `public` | `https://predict.wpi.edu` | `web/index.html` (`C:\Projects\WPI` empty locally) | Free / academic | `labs` | `labs` (LANZAR Labs) | `null` | Yes | Verified (minimal copy kept) |
| **Stir My Coffee™** | Community-powered coffee accountability platform (19,000+ nationwide locations, Patrol Map, Coffeenomics, Android/Capacitor app) | `software` | `available` | `public` | `https://stirmycoffee.com` | `C:\Projects\stir-my-coffee` (`JonScott79/stir-my-coffee-live`) | Free community app | `labs` | `labs` (LANZAR Labs) | `null` | Yes | Verified |

### 2.2 Hidden, Internal, Planned, Supporting & Legacy Items (12 — Zero Public Exposure)

| Name | Description & Actual Purpose | Category | Lifecycle | Visibility | Source / Target | In Registry? | Notes / Handling |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| **LANZAR ATOM** *(incl. ATOM Reach, Newsletter, Campaigns, Analytics, Platform Ops)* | Modular local marketing, outreach, newsletter & analytics engine | `platform` | `development` | `hidden` | `C:\Projects\lanzar\atom` (`localhost:5179` / `:5180` only) | Yes (gated) | Strictly hidden (`ATOM_ENABLED=false`). Zero public exposure. |
| **LANZAR Resume** | Professional canonical resume & profile builder concept | `software` | `planned` | `hidden` | `C:\Projects\lanzar\resume` (local only) | Yes (gated) | Remains unlisted and hidden. |
| **LANZAR Disk Cleanup** | Windows storage recovery, cache purger & large-file analyzer (`start.bat`, CLI, `localhost:4242`) | `internal-tool` | `development` | `internal` | `C:\Projects\disk-cleanup` | **Added (gated)** | Kept strictly `internal` pending Jon's release decision (§5.3). |
| **Pythos Blind Benchmark 50k** | Offline 50k-problem evaluation harness & grading suite for Pythos | `internal-tool` | `available` | `internal` | `C:\Projects\lanzar\pythos-blind-benchmark-50k` | No *(not a product)* | Internal QA/research harness only. |
| **Pythos-Tests** | Automated test suite directory for Pythos | `internal-tool` | `available` | `internal` | `C:\Projects\lanzar\Pythos-Tests` | No *(not a product)* | Internal test repo only. |
| **Pythos Staging (Railway)** | Non-production staging Railway deployment (`pythos-production-c45f.up.railway.app`) | `infrastructure` | `beta` | `internal` | Railway `pythos-staging` | No *(staging)* | Blocked from public URLs by `no-private-or-stale-urls`. |
| **Threadline C++ CLI (`tl/`)** | Disconnected prototype Visual Studio C++ CLI engine (`THREADLINE_CONTEXT.md`) | `internal-tool` | `development` | `internal` | `C:\Projects\lanzar\threadline\tl` | No *(sub-prototype)* | Node/SQLite powers the live app; C++ engine is unused. |
| **MF-LOGP_Development-** | Academic Python ML scripts & dataset for WPI octanol-water partition coefficient paper | `research` | `unknown` | `internal` | `C:\Projects\repos\MF-LOGP_Development-` | No *(needs confirmation)* | Do not expose publicly until relationship to ThermoPredict is confirmed (§5.4). |
| **Toolkit** | Planned utility/developer product referenced in `LANZAR_ID_COMMERCIAL_ROADMAP.md` | `software` | `planned` | `hidden` | Roadmap doc only (no repo) | No *(concept only)* | Zero repo/site exists; keep unlisted. |
| **Commerce** | Planned storefront/billing product referenced in `LANZAR_ID_COMMERCIAL_ROADMAP.md` | `platform` | `planned` | `hidden` | Roadmap doc only (no repo) | No *(concept only)* | Zero repo/site exists; keep unlisted. |
| **Legacy `homenetsolutions.netlify.app`** | Pre-rebrand Netlify alias for `IT` (`homenet-hudson`) | `service` | `retired` | `unlisted` | Netlify `homenetsolutions` | No *(stale alias)* | Blocked from public URLs by `no-private-or-stale-urls` (§5.6). |
| **Legacy `stirmycoffeeoldversion.netlify.app`** | Old archived Stir My Coffee Netlify deploy (Mar 2026) | `software` | `retired` | `unlisted` | Netlify `stirmycoffeeoldversion` | No *(stale archive)* | Blocked from public URLs by `no-private-or-stale-urls` (§5.6). |

*(Additional non-product directories inspected: `C:\Projects\lanzar\scripts` — internal migration/patch scripts; `C:\Projects\lanzar\website` — empty `.git` wrapper pointing to `lanzar-ai.git`; `C:\Projects\lanzar\checkpoints`, `threadline_backups`, `firebase-credentials`, `_docs\proposals`, `_docs\flyers`, `_images`, `C:\Projects\vcpkg` — operational/reference artifacts, not products.)*

---

## 3. Portfolio Reconciliation Findings

1. **Missing Offerings Added:**
   - **`The LANZAR Dispatch`** (live opt-in newsletter managed via `auth-api.lanzar.me/api/id/dispatch/*` inside `lanzar-id-mothership.js`) → added under **`hq`**.
   - **`Brand Identity & Design`** (advertised across `web.lanzar.me` and backed by `_docs\Graphic Design Pricing.docx`) → added under **`web-studio`**.
   - **`LANZAR Disk Cleanup`** (complete working local Windows utility in `C:\Projects\disk-cleanup`) → added strictly as **`internal` / `development`** (zero public leak).
2. **Wrong Building Assignment Fixed:**
   - **`Managed IT Support`** (`managed-it`) was previously under `hq`; reassigned to **`clients` (Operations Center)** matching Section D, with verified pricing from `IT/tech-pricing.html` (`$49`, `$250`, `$500/mo`, `$150/hr` one-time).
3. **Duplicate Pricing Eliminated:**
   - Removed the duplicated Managed IT pricing array from `client-portal` so Operations Center displays IT pricing exactly once under `managed-it`.
4. **Verified Links & Out-of-Scope Standalone Repo Issues Flagged (Untouched):**
   - **External URLs:** Every single public URL (15/15) returned **`200 OK`** via read-only `HEAD` checks.
   - **Out-of-scope issues observed in standalone repos (NOT modified on this branch):**
     - `C:\Projects\lanzar\AI\sitemap.xml`: typo `https://lanzar.ai/` instead of `https://ai.lanzar.me/` *(flagged by validator if ever imported)*.
     - `C:\Projects\lanzar\web`: broken relative image reference (`MED-2` noted in `LANZAR_ECOSYSTEM_AUDIT.md`).
     - `lanzar-tickets` Railway backend: Brevo API outbound IP `162.220.232.202` blocked (`HTTP 401`, noted in `LANZAR_ECOSYSTEM_MASTER_STATUS.md`).
     - `threadline.lanzar.me`: live frontend vs. local `lanzar-95ae3` migration staged in `LANZAR_ECOSYSTEM_MASTER_STATUS.md`.
     - `portal.lanzar.me`: 12 uncommitted local files (`src/sdk/`, `src/session/`, PCI-DSS refactor item noted in `LANZAR_ECOSYSTEM_MASTER_STATUS.md`).
     - Brand attribution badge (`powered-by-lanzar.png`): scheduled separately for Stage 7 across ecosystem repos.

---

## 4. Verified External URL Reachability (Read-Only `HEAD`)

| URL | HTTP Status | Referenced By |
| :--- | :---: | :--- |
| `https://lanzar.me` | `200 OK` | Canonical mothership |
| `https://pythos.lanzar.me` | `200 OK` | `pythos` |
| `https://web.lanzar.me` | `200 OK` | `web-studio`, `brand-identity` |
| `https://auth.lanzar.me` | `200 OK` | `lanzar-id`, `the-dispatch` |
| `https://auth-api.lanzar.me/.well-known/openid-configuration` | `200 OK` | `lanzar-id` (`docsUrl` + metadata link) |
| `https://threadline.lanzar.me` | `200 OK` | `threadline` |
| `https://portal.lanzar.me` | `200 OK` | `client-portal` |
| `https://tickets.lanzar.me` | `200 OK` | `support-tickets` |
| `https://ai.lanzar.me` | `200 OK` | `lanzar-ai` |
| `https://it.lanzar.me` | `200 OK` | `managed-it` |
| `https://it.lanzar.me/tech-pricing.html` | `200 OK` | `managed-it` (`docsUrl` + pricing link) |
| `https://predict.wpi.edu` | `200 OK` | `thermopredict` |
| `https://stirmycoffee.com` | `200 OK` | `stir-my-coffee` |
| `https://calendly.com/jonny-scott79/web-design-consultation` | `200 OK` | `web-studio`, `brand-identity` |
| `https://calendly.com/jonny-scott79/it-support-consultation` | `200 OK` | `managed-it` |

---

## 5. Unverified Items & Recommendations Requiring Jon's Input

1. **Web Services Pricing Reconciliation (`web/index.html` vs. `_docs/LANZAR-web-services-pricing.docx`):**
   - Live `web/index.html` shows: Landing Page `$500`, Business Website `$1,200`, Custom Solutions `$5,000`.
   - `_docs/LANZAR-web-services-pricing.docx` shows: Landing Pages `$350`, Custom Website Design `$500`, Website Redesigns `$1,000`, E-Commerce `$2,000`, Custom Web Apps `$5,000`, Backend `$1,500`, Feature/Module `$500`, SEO `$300`, Analytics `$200`, Security Review `$300`, Performance `$400`, Hosting Setup `$250`, On-Demand Support `$250/mo`, plus 12 add-ons.
   - *Action needed:* Confirm which price sheet is canonical before migrating Web Studio in Phase 1E.
2. **Graphic Design Pricing (`_docs/Graphic Design Pricing.docx`):**
   - Lists Simple `$50`, Standard `$85`, Complex `$150+`, Flyer `$125+`, Logo `$350+`, Branding package `$750+`.
   - *Action needed:* Confirm whether to publish these itemized prices under `brand-identity` in Web Studio or keep quote-based.
3. **`LANZAR Disk Cleanup` (`C:\Projects\disk-cleanup`):**
   - Complete local Windows utility currently tracked as `internal` / `development`.
   - *Action needed:* Confirm whether to keep strictly internal or plan a future public release under **LANZAR Labs**.
4. **`ThermoPredict` (`C:\Projects\WPI` empty) & `MF-LOGP_Development-`:**
   - Confirm whether `C:\Projects\repos\MF-LOGP_Development-` is the underlying academic model for ThermoPredict or a separate WPI reference repo. `ThermoPredict` stays limited to the verified WPI collaboration description and `BUILDING` status.
5. **Planned Roadmap Items & `Pythos` Nonprofit Transition:**
   - `Toolkit` and `Commerce` (from `LANZAR_ID_COMMERCIAL_ROADMAP.md`) have no repos yet — remain unlisted.
   - `Pythos_AI_Magnet_Podcast_Overview.docx` mentions `"Nonprofit Transition"` and `v1.8.31` with 17 Sim Lab models — confirm whether to update Pythos's public Mothership blurb with those details.
6. **Legacy Netlify Sites (`homenetsolutions.netlify.app`, `stirmycoffeeoldversion.netlify.app`):**
   - Confirm whether to decommission or redirect these legacy aliases in a later stage.
7. **New Buildings:** None recommended at this time — all 13 public products & services fit cleanly within the approved 7-facility architecture.

---

## 6. Automated Validation & Files Changed

### Files Changed on `redesign/atomic-orbital`
- `src/config/products/schema.ts` — added `'internal-tool'` category.
- `src/config/products/validator.ts` — added `public-destination-required` and `no-private-or-stale-urls` rules.
- `src/config/products/products.data.json` — added `brand-identity`, `the-dispatch`, and gated `lanzar-disk-cleanup`; reassigned `managed-it` to `clients` with verified pricing & links; deduplicated `client-portal`; enriched `web-studio`, `lanzar-hq`, `lanzar-id`, and `threadline`.
- `src/config/buildings/clients.ts` — updated Operations Center summary & highlights to cover Client Portal, Support Tickets, and Managed IT plans.
- `scripts/prerender-routes.mjs` — synced new validator rules and added `'LANZAR Disk Cleanup'` to `FORBIDDEN_TERMS`.
- `scripts/validate-portfolio.mjs` *(new)* — comprehensive portfolio validator + read-only `--check-urls` reachability checker.
- `package.json` — added `"validate:portfolio": "node scripts/validate-portfolio.mjs"`.
- `docs/LANZAR_PORTFOLIO_INVENTORY.md` *(new)* — this master inventory document.

### Final Automated Validation Summary
- `npm run typecheck`: **0 errors**
- `npm run build`: **Validated 16 entries against 8 buildings and 6 characters**; **emitted 8 static SEO routes**; **passed zero-leak audit**
- `node scripts/validate-portfolio.mjs --check-urls`: **RESULT: PASS (0 errors, 21 HTML files scanned, 14/14 unique registry external URLs `200 OK`, `LEAK_COUNT=0`)**
