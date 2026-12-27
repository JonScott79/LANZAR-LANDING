# LANZAR Complete Product & Service Portfolio Inventory

**Date:** December 26, 2026  
**Repository:** `C:\Projects\lanzar\homepage` (`JonScott79/LANZAR-LANDING`)  
**Branch:** `redesign/atomic-orbital` *(no push, no merge to `main`, no deploy, no edits to standalone repos or live Netlify sites)*  
**Scope Audited:** `C:\Projects\lanzar\`, `C:\Projects\stir-my-coffee\`, `C:\Projects\WPI\`, `C:\Projects\repos\`, `C:\Projects\disk-cleanup\`, `_docs\`, `git remotes`, Netlify project metadata, live `https://pythos.lanzar.me/`, and read-only HTTP `HEAD`/`GET` checks.

---

## 1. Executive Reconciliation Summary

| Metric | Count | Details |
| :--- | ---: | :--- |
| **Total LANZAR Portfolio Items Cataloged** | **24** | 13 public offerings + 11 hidden, internal, planned, supporting, or legacy items *(plus 1 external non-LANZAR research reference in §3)* |
| **Registry Entries (`products.data.json`)** | **16** | **13 public** + **3 strictly gated** (`atom`, `lanzar-resume`, `lanzar-disk-cleanup`) |
| **Visible World Facilities** | **7** | HQ, Web Studio, Pythos Observatory, LANZAR ID Complex, Threadline, Operations Center, LANZAR Labs *(+1 unlabelled gated slot)* |
| **Missing Public Items Added to Registry** | **2** | `brand-identity` (`web-studio`, **`Custom Quote`**), `the-dispatch` (`hq`) |
| **Hidden Future Free Utility Classified** | **1** | `lanzar-disk-cleanup` (`software`, free/no monetization, `development`, `hidden`, assigned to `labs`) |
| **Building Reassignments Fixed** | **1** | `managed-it` moved from `hq` → **`clients` (Operations Center)** |
| **Duplicate Pricing Blocks Removed** | **1** | Removed duplicated IT plans from `client-portal`; owned exclusively by `managed-it` |
| **Verified Public External URLs (`200 OK`)** | **15 / 15** | Checked via read-only `HEAD` in `validate-portfolio.mjs --check-urls` (zero forms, accounts, tickets, or transactions) |
| **Public Output Leak Count (`dist/**/*.html`)** | **0** | Zero occurrences of `LANZAR ATOM`, `LANZAR Reach`, `LANZAR Resume`, `LANZAR Disk Cleanup`, or `/atom` |

---

## 2. Master Portfolio Inventory

### 2.1 Public Products & Services (13 — All Registered in `products.data.json`)

| Name | Description & Actual Purpose | Category | Lifecycle | Visibility | Live URL / Destination | Source Repo / Dir | Official Pricing | Building | Internal Route | Ext. Link | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| **PYTHOS** | Free AI math & physics tutor: Socratic guidance, Study Hub (Worksheet Mode, SymPy CAS-Verified Drills, Adaptive Mastery Map), conditional symbolic equivalence & CAS verification, 2D graphing & physics simulations, Pythos for Education | `software` | `available` | `public` | `https://pythos.lanzar.me` + `https://pythos.lanzar.me/education/` | `C:\Projects\lanzar\pythos` (`package.json` `v2.1.1`, live JSON-LD `v2.1.0`, PFEL v2.0) | Free (zero paywalls) | `pythos` (Pythos Observatory) | `/pythos` | Yes | Updated from authoritative repo + live site |
| **LANZAR Web Studio** | Custom websites, web apps, hosting, SEO & performance | `service` | `available` | `public` | `https://web.lanzar.me` | `C:\Projects\lanzar\web` (`JonScott79/build.me`) | **Authoritative:** Landing `$500` · Business `$1,200` · Custom Apps `$5,000` *(older `.docx` excluded — see §6.1)* | `web-studio` (Web Studio) | `/web` | Optional (`web.lanzar.me`) | Authoritative pricing locked |
| **Brand Identity & Design** | Cohesive visual systems, branding & custom graphics alongside Web Studio | `service` | `available` | `public` | `https://web.lanzar.me` | `C:\Projects\lanzar\web` | **Custom Quote** *(older `$50`–`$750+` `.docx` excluded)* | `web-studio` (Web Studio) | `null` | Yes (`web.lanzar.me`) | Added w/ `Custom Quote` |
| **LANZAR Headquarters** | Veteran-owned company story (10 chapters), Field Notes (7 essays), founder contact & archive | `company` | `available` | `public` | `/about/`, `/blog.html` | `C:\Projects\lanzar\homepage` (`JonScott79/LANZAR-LANDING`) | N/A | `hq` (LANZAR HQ) | `/hq` | No | Updated (`mailto:` / `tel:`) |
| **The LANZAR Dispatch** | Official opt-in engineering & launch updates newsletter managed in LANZAR ID | `company` | `available` | `public` | `https://auth.lanzar.me` *(pref toggle)* | Managed exclusively on `auth.lanzar.me` *(unreferenced legacy `public/js/lanzar-id-mothership.js` removed in Phase 1H.2)* | Free (opt-in) | `hq` (LANZAR HQ) | `null` | Yes (`auth.lanzar.me`) | Added |
| **LANZAR ID** | Multi-tenant OIDC authentication server (RS256 JWKS, PKCE `S256`, RTR, TOTP MFA) + Developer Console | `infrastructure` | `available` | `public` | `https://auth.lanzar.me` + `https://auth-api.lanzar.me/.well-known/openid-configuration` | `C:\Projects\lanzar\auth` (`JonScott79/LANZAR-Auth`) | Planned: `$0` / `$29.99` / `$99.99` / `$299.99` / Custom *(live billing NOT active)* | `lanzar-id` (LANZAR ID Complex) | `/id` | Yes | Updated (OIDC discovery link) |
| **Threadline** | Local-first forensic chat timeline engine (v0.3.0): SMS/MMS XML, WhatsApp, HTML, Email/MBOX, ZIP, SQLite WAL/FTS5, portable `.tl` case files | `software` | `beta` | `public` | `https://threadline.lanzar.me` | `C:\Projects\lanzar\threadline\website` (`JonScott79/threadline`) | None published | `threadline` (Threadline Facility) | `/threadline` | Yes | Updated (v0.3.0 verified) |
| **Client Portal** | Client account dashboard: organization, locations, equipment registry, authorized users, Stripe billing | `platform` | `available` | `public` | `https://portal.lanzar.me` | `C:\Projects\lanzar\portal` (`JonScott79/lanzar-portal`) | N/A *(deduplicated; IT plans owned by `managed-it`)* | `clients` (Operations Center) | `/clients` | Yes | Deduplicated |
| **Support Tickets** | 5-stage diagnostic ticket intake for Managed IT, Web Services & Threadline App Support | `platform` | `available` | `public` | `https://tickets.lanzar.me` | `C:\Projects\lanzar\tickets\website` (`JonScott79/lanzar-tickets`) | N/A | `clients` (Operations Center, `characterId: null`) | `null` | Yes | Stella removed (`characterId: null`) |
| **Managed IT Support** | Local Boston–Worcester home & small business IT plans + one-time troubleshooting | `service` | `available` | `public` | `https://it.lanzar.me` (`tech-pricing.html`) | `C:\Projects\lanzar\IT` (`JonScott79/homenet-hudson`) | `$49/mo` (1 hr), `$250/mo` (2 hrs), `$500/mo` (5 hrs), `$150/hr` one-time | `clients` (Operations Center) | `null` | Yes | Reassigned from `hq` + verified pricing |
| **LANZAR AI** | Dual-persona engineering workbench (Penny & Pete), 3-tier memory & 8 canonical instruments | `software` | `beta` | `public` | `https://ai.lanzar.me` | `C:\Projects\lanzar\AI` (`JonScott79/lanzar-ai`) | None published | `labs` (LANZAR Labs) | `/labs` | Yes | Verified |
| **ThermoPredict** | AI-powered chemical prediction platform developed in collaboration with WPI | `research` | `beta` (`BUILDING`) | `public` | `https://predict.wpi.edu` | `web/index.html` (`C:\Projects\WPI` empty locally) | Free / academic | `labs` (LANZAR Labs) | `null` | Yes | Minimal verified copy kept |
| **Stir My Coffee™** | Community-powered coffee accountability platform (19,000+ nationwide locations, Patrol Map, Coffeenomics, Android/Capacitor app) | `software` | `available` | `public` | `https://stirmycoffee.com` | `C:\Projects\stir-my-coffee` (`JonScott79/stir-my-coffee-live`) | Free community app | `labs` (LANZAR Labs) | `null` | Yes | Verified |

> **Pythos Authoritative Source Note:** `Pythos_AI_Magnet_Podcast_Overview.docx` is explicitly **not approved** and **not used** anywhere in the registry or website (no reference to unapproved versions, model counts, podcast material, or any nonprofit transition). Minor informational note: live `https://pythos.lanzar.me/` JSON-LD currently states `softwareVersion: "2.1.0"` while repo `package.json` and `changelog.html` are at **`v2.1.1`** (standalone Pythos repo left untouched).

### 2.2 Hidden, Internal, Planned, Supporting & Legacy Items (11 — Zero Public Exposure)

| Name | Description & Actual Purpose | Category | Lifecycle | Visibility | Source / Target | In Registry? | Notes / Handling |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| **LANZAR ATOM** *(incl. ATOM Reach, Newsletter, Campaigns, Analytics, Platform Ops)* | Modular local marketing, outreach, newsletter & analytics engine | `platform` | `development` | `hidden` | `C:\Projects\lanzar\atom` (`localhost:5179` / `:5180` only) | Yes (gated) | Strictly hidden (`ATOM_ENABLED=false`). Zero public exposure. |
| **LANZAR Resume** | Professional canonical resume & profile builder concept | `software` | `planned` | `hidden` | `C:\Projects\lanzar\resume` (local only) | Yes (gated) | Remains unlisted and hidden. |
| **LANZAR Disk Cleanup** | Free, non-monetized Windows storage recovery, cache purger & large-file analyzer utility | `software` | `development` | `hidden` | `C:\Projects\disk-cleanup` | Yes (gated) | Approved as a future **free utility under LANZAR Labs**. **Must stay hidden** until release checklist (§4) passes. |
| **Pythos Blind Benchmark 50k** | Offline 50k-problem evaluation harness & grading suite for Pythos | `internal-tool` | `available` | `internal` | `C:\Projects\lanzar\pythos-blind-benchmark-50k` | No *(not a product)* | Internal QA/research harness only. |
| **Pythos-Tests** | Automated test suite directory for Pythos | `internal-tool` | `available` | `internal` | `C:\Projects\lanzar\Pythos-Tests` | No *(not a product)* | Internal test repo only. |
| **Pythos Staging (Railway)** | Non-production staging Railway deployment (`pythos-production-c45f.up.railway.app`) | `infrastructure` | `beta` | `internal` | Railway `pythos-staging` | No *(staging)* | Blocked from public URLs by `no-private-or-stale-urls`. |
| **Threadline C++ CLI (`tl/`)** | Disconnected prototype Visual Studio C++ CLI engine (`THREADLINE_CONTEXT.md`) | `internal-tool` | `development` | `internal` | `C:\Projects\lanzar\threadline\tl` | No *(sub-prototype)* | Node/SQLite powers the live app; C++ engine is unused. |
| **Toolkit** | Planned utility/developer product referenced in `LANZAR_ID_COMMERCIAL_ROADMAP.md` | `software` | `planned` | `hidden` | Roadmap doc only (no repo) | No *(concept only)* | Zero repo/site exists; keep unlisted. |
| **Commerce** | Planned storefront/billing product referenced in `LANZAR_ID_COMMERCIAL_ROADMAP.md` | `platform` | `planned` | `hidden` | Roadmap doc only (no repo) | No *(concept only)* | Zero repo/site exists; keep unlisted. |
| **Legacy `homenetsolutions.netlify.app`** | Pre-rebrand Netlify alias for `IT` (`homenet-hudson`) | `service` | `retired` | `unlisted` | Netlify `ccab4c6b-2038-44cb-a7e3-6660bb970e14` | No *(stale alias)* | Safe retirement audit complete (§5) — awaiting final delete execution approval. |
| **Legacy `stirmycoffeeoldversion.netlify.app`** | Old archived Stir My Coffee Netlify deploy (Mar 2026) | `software` | `retired` | `unlisted` | Netlify `1ba365bb-3835-4dfc-b421-c9a841c3d7a3` | No *(stale archive)* | Safe retirement audit complete (§5) — awaiting final delete execution approval. |

*(Non-product utility/reference directories inspected: `C:\Projects\lanzar\scripts`, `C:\Projects\lanzar\website` (empty `.git` wrapper), `checkpoints`, `threadline_backups`, `firebase-credentials`, `_docs\proposals`, `_docs\flyers`, `_images`, `C:\Projects\vcpkg`.)*

---

## 3. External Research References (Not LANZAR-Owned Software)

| Reference | Attribution & Ownership | Relationship to LANZAR Ecosystem | Local Repo | Policy |
| :--- | :--- | :--- | :--- | :--- |
| **MF-LOGP (`MF-LOGP_Development-`)** | **Worcester Polytechnic Institute (WPI)** — chemical engineering research model authored by **Dr. Andrew Teixeira** (`arteixeira@wpi.edu`) and **David Kenney** (`dhkenney@wpi.edu`). **NOT authored, developed, or owned by LANZAR or Jon Scott.** | External WPI research reference associated with the broader ThermoPredict (`predict.wpi.edu`) academic context. | `C:\Projects\repos\MF-LOGP_Development-` | Excluded from LANZAR's proprietary product inventory (`products.data.json`). Do not claim ownership or publish technical specifications/performance metrics without an approved source. |

---

## 4. `LANZAR Disk Cleanup` Release Readiness Requirements

Approved classification: **Free utility · Zero monetization · Building: `labs` (LANZAR Labs) · Status: `development` · Visibility: `hidden`**.

Before flipping `visibility: "public"` and `status: "available"`, verify all four gates:
1. **Packaging:** Signed/reproducible installer or portable build artifact (no dev-server-only `start.bat` requirement).
2. **Security Review:** Audit deletion allowlists, symlink/junction traversal safety, dry-run accuracy, and privilege boundaries.
3. **Documentation:** Concise user guide, supported Windows versions, safety disclosures, and recovery guidance.
4. **Distribution Channel:** Dedicated download host/release page verified `200 OK` (no `localhost:4242` links).

---

## 5. Legacy Netlify Alias Dependency Audit & Retirement Plan

Read-only audit executed via Netlify MCP (`get-project`), direct HTTP `GET` checks (`MaximumRedirection 0`), and repository-wide scans across all 11 LANZAR/Stir My Coffee repos plus `auth-backend/clients.js`:

| Audit Check | `homenetsolutions.netlify.app` | `stirmycoffeeoldversion.netlify.app` |
| :--- | :--- | :--- |
| **Netlify Site ID** | `ccab4c6b-2038-44cb-a7e3-6660bb970e14` | `1ba365bb-3835-4dfc-b421-c9a841c3d7a3` |
| **Active Deploy ID** | `6ae60e139dd066fd2fa7a97b` (`ready`) | `69ba0be7d9a5dd70672be7f1` (`ready`) |
| **Live HTTP Status (No Redirect)** | `HTTP 200` (stale duplicate IT site) | `HTTP 200` (stale Mar 2026 Stir My Coffee site) |
| **Custom Domains Attached** | **None** (`it.lanzar.me` is on separate site `lanzarit` `bc777500-f555-4fb2-a79b-1806ff328663`) | **None** (`stirmycoffee.com` is on separate site `stir-my-coffee-live` `b0eff464-ccf6-46ad-bf96-19192ce5bab3`) |
| **Active Redirects** | None | None |
| **Netlify Forms** | `not enabled` | `not enabled` |
| **Code / OAuth / Callback / API Refs** | **0** *(only in `validator.ts` blocklist)* | **0** *(only in `validator.ts` blocklist)* |
| **Impact on `it.lanzar.me`, `stirmycoffee.com`, DNS, SSL, or GitHub repos** | **None** | **None** |

- **Recommendation:** **SAFE TO RETIRE.** Neither alias has any production dependency, custom domain, redirect, form, or OAuth callback.
- **Exact Production Action Required (NOT executed in this task — held for explicit final go-ahead):** Delete Netlify sites `ccab4c6b-2038-44cb-a7e3-6660bb970e14` (`homenetsolutions`) and `1ba365bb-3835-4dfc-b421-c9a841c3d7a3` (`stirmycoffeeoldversion`) in the Netlify Dashboard (or via Netlify API).
- **Expected Consequence:** Both stale `.netlify.app` URLs stop serving duplicate outdated copies (return `404`). Live production sites (`it.lanzar.me`, `stirmycoffee.com`), DNS, SSL certificates, and GitHub repositories (`JonScott79/homenet-hudson`, `JonScott79/stir-my-coffee-live`) are completely unaffected.

---

## 6. Pricing Reconciliation Notes & Discrepancies

### 6.1 Web Studio Pricing (Resolved)
- **Authoritative Public Pricing (published & locked):**
  - Landing Page — **Starting at `$500`**
  - Business Website — **Starting at `$1,200`**
  - Custom Solutions & Applications — **Starting at `$5,000`**
- **Conflicting Older Internal Document (NOT published; retained for future reconciliation):**
  - `C:\Projects\lanzar\_docs\LANZAR-web-services-pricing.docx` lists older conflicting tiers (`Landing Pages $350`, `Custom Website Design $500`, `Website Redesigns $1,000`, `E-Commerce $2,000`, `Custom Web Apps $5,000`, `Backend $1,500`, `On-Demand Support $250/mo`, plus add-ons). Do **not** publish until reconciled separately.

### 6.2 Brand Identity & Design Pricing (Resolved)
- **Authoritative Public Display:** **`Custom Quote`**
- **Excluded Older Draft:** `C:\Projects\lanzar\_docs\Graphic Design Pricing.docx` (`$50`–`$750+`) is **not** published.

---

## 7. SwiftShader `/clients` Dark Canvas Investigation

- **Finding:** **Headless multi-context SwiftShader swap-buffer timing artifact — NOT a WebGL, shader, camera, or initialization defect.**
- **Empirical Evidence:**
  1. **Native Desktop Google Chrome (`--headless=new --window-size=1440,900 --virtual-time-budget=6000`):** Captured `native_clients_check.png` (`761,233` bytes) — full 3D Atomic Age planet, glowing cyan **`PORTAL`** Operations Center, all 7 buildings, monorail, shuttle, clouds, moon, aero-speeder, and retro rocket rendered vividly with crisp detail.
  2. **Isolated Single-Context WebView Session (`/clients` → `/hq` → `/?focus=web-studio` → `/clients` + `Directory` open/`Escape` + `2.5s` wait):** Rendered cleanly on both initial load and post-transition capture (`final_step_4.png` — zoomed directly onto the glowing cyan `PORTAL` building with the retro rocket passing overhead, `0` console/WebGL errors).
  3. **Technical Mechanism:** Three.js `WebGLRenderer` uses the standard `preserveDrawingBuffer: false` default for GPU performance; under heavy concurrent headless SwiftShader rendering, capturing a screenshot between composited frame swaps can occasionally sample a cleared backbuffer frame even when rendering is healthy.
- **Action Taken:** **None — working rendering architecture left untouched.**

---

## 8. Verified External URL Reachability (Read-Only `HEAD`)

All **15** unique external URLs in `products.data.json` return **`HTTP 200 OK`** via `node scripts/validate-portfolio.mjs --check-urls`:
- `https://ai.lanzar.me` (`200 OK`)
- `https://auth-api.lanzar.me/.well-known/openid-configuration` (`200 OK`)
- `https://auth.lanzar.me` (`200 OK`)
- `https://calendly.com/jonny-scott79/it-support-consultation` (`200 OK`)
- `https://calendly.com/jonny-scott79/web-design-consultation` (`200 OK`)
- `https://it.lanzar.me` (`200 OK`)
- `https://it.lanzar.me/tech-pricing.html` (`200 OK`)
- `https://portal.lanzar.me` (`200 OK`)
- `https://predict.wpi.edu` (`200 OK`)
- `https://pythos.lanzar.me` (`200 OK`)
- `https://pythos.lanzar.me/education/` (`200 OK`)
- `https://stirmycoffee.com` (`200 OK`)
- `https://threadline.lanzar.me` (`200 OK`)
- `https://tickets.lanzar.me` (`200 OK`)
- `https://web.lanzar.me` (`200 OK`)

---

## 9. Unresolved Items Requiring Future Input (Outside Current Branch Scope)

1. **Legacy Netlify Site Deletion Go-Ahead:** Confirm if you'd like me to delete `homenetsolutions` (`ccab4c6b-2038-44cb-a7e3-6660bb970e14`) and `stirmycoffeeoldversion` (`1ba365bb-3835-4dfc-b421-c9a841c3d7a3`) directly, or if you prefer deleting them manually in the Netlify Dashboard.
2. **Pythos Standalone Repo JSON-LD Sync:** Live `https://pythos.lanzar.me/` JSON-LD reports `2.1.0` while `package.json` and `changelog.html` report `2.1.1` (standalone repo untouched).
3. **`ThermoPredict` Approved Specs:** `C:\Projects\WPI` remains empty locally; supply approved copy/specs before expanding its Phase 1G Chemistry Bay exhibit.
4. **Standalone Repo Issues Previously Flagged (Untouched):** `AI/sitemap.xml` `https://lanzar.ai/` typo, `web` `MED-2` image reference, `tickets` Brevo outbound IP block (`162.220.232.202`), `threadline` Firebase project migration (`lanzar-95ae3`), `portal` uncommitted local work, and Stage 7 `powered-by-lanzar.png` rollout.
5. **Phase 1C Character Concept Library Blocker:** `gemini-nano-banana-3` returned `HTTP 503` on our latest Pythos-only check (`2026-12-26T17:13:05Z`).
