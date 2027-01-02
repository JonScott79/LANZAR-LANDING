/*
    validate-portfolio.mjs

    Comprehensive automated portfolio & link validator for LANZAR Mothership.

    Responsibilities

    - Validate every Product Registry rule against src/config/buildings/ and characters.ts
    - Verify every public routed entry matches a <Route> in src/App.tsx and emitted dist/ HTML
    - Detect unintended duplicate primary external URLs while reporting intentional shared links
    - Scan all emitted HTML files under dist/ to prove zero leaks of hidden/internal/dev entries
    - Verify every public directory entry maps to an enabled visible building
    - With --check-urls, run read-only HTTP HEAD checks (GET fallback on 405 only) on all https:// URLs
*/

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const REGISTRY_PATH = path.join(ROOT_DIR, 'src', 'config', 'products', 'products.data.json');
const PRIVATE_REGISTRY_PATH = path.join(ROOT_DIR, 'src', 'config', 'products', 'products.private.json');
const BUILDINGS_DIR = path.join(ROOT_DIR, 'src', 'config', 'buildings');
const CHARACTERS_PATH = path.join(ROOT_DIR, 'src', 'config', 'characters.ts');
const APP_TSX_PATH = path.join(ROOT_DIR, 'src', 'App.tsx');

const CHECK_URLS = process.argv.includes('--check-urls');

const FORBIDDEN_PUBLIC_URL_PATTERNS = [
  'localhost',
  '127.0.0.1',
  'railway.internal',
  'staging',
  'homenetsolutions.netlify.app',
  'stirmycoffeeoldversion.netlify.app',
  'lanzar.ai',
  '/admin'
];

const FORBIDDEN_LEAK_PATTERNS = [
  { label: 'LANZAR ATOM', regex: /\blanzar atom\b/i },
  { label: 'ATOM / Reach', regex: /atom\s*\/\s*reach/i },
  { label: 'LANZAR Reach', regex: /\blanzar reach\b/i },
  { label: 'LANZAR Resume', regex: /\blanzar resume\b/i },
  { label: 'LANZAR Disk Cleanup', regex: /\blanzar disk cleanup\b/i },
  { label: 'lanzar-disk-cleanup', regex: /lanzar-disk-cleanup/i },
  { label: 'lanzar-resume', regex: /lanzar-resume/i },
  { label: '/atom', regex: /\/atom(?=["'/\s?#]|$)/i },
  { label: 'signInWithCustomToken', regex: /signinwithcustomtoken/i },
  { label: 'lanzar-95ae3', regex: /lanzar-95ae3/i },
  { label: 'MF-LOGP', regex: /mf-logp/i },
  { label: 'threadline.railway.internal', regex: /threadline\.railway\.internal/i }
];

// =====================================
// Helpers
// =====================================

function readBuildings() {
  const files = fs
    .readdirSync(BUILDINGS_DIR)
    .filter((f) => f.endsWith('.ts') && f !== 'types.ts' && f !== 'index.ts');
  const map = new Map();
  for (const file of files) {
    const content = fs.readFileSync(path.join(BUILDINGS_DIR, file), 'utf8');
    const idMatch = content.match(/\bid:\s*['"]([^'"]+)['"]/);
    const flagMatch = content.match(/\bfeatureFlag:\s*['"]([^'"]+)['"]/);
    if (idMatch) {
      map.set(idMatch[1], {
        id: idMatch[1],
        featureFlag: flagMatch ? flagMatch[1] : null,
        file
      });
    }
  }
  return map;
}

function readCharacterIds() {
  const content = fs.readFileSync(CHARACTERS_PATH, 'utf8');
  const match = content.match(/export type CharacterId\s*=\s*([^;]+);/);
  if (!match) return [];
  return [...match[1].matchAll(/['"]([^'"]+)['"]/g)].map((m) => m[1]);
}

function readAppRoutes() {
  const content = fs.readFileSync(APP_TSX_PATH, 'utf8');
  return new Set([...content.matchAll(/<Route\s+path="([^"]+)"/g)].map((m) => m[1]));
}

function walkHtmlFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkHtmlFiles(full));
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      results.push(full);
    }
  }
  return results;
}

function isProductPublic(entry) {
  if (entry.visibility !== 'public') return false;
  if (entry.status === 'planned' || entry.status === 'development') return false;
  if (entry.launchControls?.featureFlag === 'ATOM_ENABLED' && process.env.VITE_ENABLE_ATOM !== 'true') {
    return false;
  }
  return true;
}

// =====================================
// Run Checks
// =====================================

const rawPublicProducts = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8'));
const rawPrivateProducts = fs.existsSync(PRIVATE_REGISTRY_PATH)
  ? JSON.parse(fs.readFileSync(PRIVATE_REGISTRY_PATH, 'utf8'))
  : [];
const products = [...rawPublicProducts, ...rawPrivateProducts];
const buildings = readBuildings();
const characterIds = new Set(readCharacterIds());
const appRoutes = readAppRoutes();

const errors = [];
const warnings = [];
const info = [];

const seenIds = new Set();
const seenRoutes = new Set();
const externalAppOwners = new Map();

for (const p of products) {
  if (!p.id || seenIds.has(p.id)) {
    errors.push(`[unique-id] Missing or duplicate id: "${p.id}"`);
  }
  seenIds.add(p.id);

  const building = buildings.get(p.buildingId);
  if (!building) {
    errors.push(`[valid-building] (${p.id}) Unknown buildingId "${p.buildingId}"`);
  }

  if (p.characterId && !characterIds.has(p.characterId)) {
    errors.push(`[valid-character] (${p.id}) Unknown characterId "${p.characterId}"`);
  }

  const route = p.routing?.internalRoute ?? null;
  if (route !== null) {
    if (!route.startsWith('/')) {
      errors.push(`[route-format] (${p.id}) Invalid route "${route}"`);
    } else if (seenRoutes.has(route)) {
      errors.push(`[unique-route] (${p.id}) Duplicate route "${route}"`);
    }
    seenRoutes.add(route);

    if (isProductPublic(p) && !appRoutes.has(route)) {
      errors.push(`[app-route-match] (${p.id}) Internal route "${route}" missing explicit <Route> in src/App.tsx`);
    }

    if (isProductPublic(p) && p.seo?.indexable && p.launchControls?.allowSitemap) {
      const slug = route.replace(/^\/+|\/+$/g, '');
      const distFile = path.join(DIST_DIR, slug, 'index.html');
      if (!fs.existsSync(distFile)) {
        errors.push(`[dist-html] (${p.id}) Expected prerendered file missing: ${path.relative(ROOT_DIR, distFile)}`);
      } else {
        const html = fs.readFileSync(distFile, 'utf8');
        const expectedCanonical = p.routing.canonicalUrl ?? (route === '/' ? 'https://lanzar.me/' : `https://lanzar.me${route.endsWith('/') ? route : route + '/'}`);
        if (!html.includes(`rel="canonical" href="${expectedCanonical}"`)) {
          errors.push(`[canonical-mismatch] (${p.id}) ${path.relative(ROOT_DIR, distFile)} missing canonical "${expectedCanonical}"`);
        }
      }
    }
  }

  const unreleased =
    p.visibility !== 'public' || p.status === 'planned' || p.status === 'development';
  if (unreleased) {
    if (
      p.launchControls?.allowPublicNav ||
      p.launchControls?.allowDirectory ||
      p.launchControls?.allowSitemap ||
      p.seo?.indexable
    ) {
      errors.push(`[zero-leak-invariant] (${p.id}) Unreleased/hidden entry exposes public flags`);
    }
  }

  if (p.status === 'retired') {
    if (!p.routing?.retiredNotice && !p.routing?.retiredRedirectTo) {
      errors.push(`[retired-handling] (${p.id}) Retired product missing retiredNotice or retiredRedirectTo`);
    }
    if (p.launchControls?.allowSitemap || p.seo?.indexable) {
      errors.push(`[retired-seo] (${p.id}) Retired product must not be indexable or in sitemap`);
    }
  }

  if (p.pricing && !p.pricing.billingOperational && !String(p.pricing.billingNotice ?? '').trim()) {
    errors.push(`[billing-honesty] (${p.id}) Non-operational billing requires billingNotice`);
  }

  if (isProductPublic(p) && p.status !== 'retired') {
    const hasDest =
      Boolean(p.routing?.internalRoute) ||
      Boolean(p.routing?.externalAppUrl) ||
      (p.links ?? []).length > 0;
    if (!hasDest) {
      errors.push(`[public-destination-required] (${p.id}) Public entry lacks destination`);
    }

    if (p.launchControls?.allowDirectory && building?.featureFlag === 'ATOM_ENABLED') {
      errors.push(`[directory-building-gated] (${p.id}) Public directory entry assigned to hidden building "${p.buildingId}"`);
    }

    const isOperational = ['software', 'platform', 'infrastructure'].includes(p.category);
    if (isOperational && !p.routing?.externalAppUrl) {
      errors.push(`[independent-app-url] (${p.id}) Operational ${p.category} entry missing externalAppUrl`);
    }

    const urls = [
      p.routing?.externalAppUrl,
      p.routing?.canonicalUrl,
      p.routing?.docsUrl,
      ...(p.links ?? []).map((l) => l.href)
    ].filter(Boolean);

    for (const u of urls) {
      const lower = u.toLowerCase();
      for (const pat of FORBIDDEN_PUBLIC_URL_PATTERNS) {
        if (lower.includes(pat)) {
          errors.push(`[no-private-or-stale-urls] (${p.id}) Forbidden pattern "${pat}" in "${u}"`);
        }
      }
    }

    if (p.routing?.externalAppUrl) {
      const key = p.routing.externalAppUrl.replace(/\/+$/, '');
      const list = externalAppOwners.get(key) ?? [];
      list.push(p.id);
      externalAppOwners.set(key, list);
    }
  }
}

// Report shared externalAppUrls cleanly as info (e.g. web-studio & brand-identity both pointing to web.lanzar.me)
for (const [url, owners] of externalAppOwners.entries()) {
  if (owners.length > 1) {
    info.push(`[shared-external-url] ${url} -> shared by [${owners.join(', ')}]`);
  }
}

// Verify all Phase 1D HQ routes, 10 story chapters, 7 Field Notes essays (no duplicate TRANSMISSION 004!), and sitemap.xml
const storyChapters = JSON.parse(
  fs.readFileSync(path.join(ROOT_DIR, 'src', 'data', 'hqStoryChapters.json'), 'utf8')
);
const fieldNotes = JSON.parse(
  fs.readFileSync(path.join(ROOT_DIR, 'src', 'data', 'hqFieldNotes.json'), 'utf8')
);

if (storyChapters.length !== 10) {
  errors.push(`[hq-story-count] Expected 10 story chapters, found ${storyChapters.length}`);
}
for (const ch of storyChapters) {
  const f = path.join(DIST_DIR, 'about', ch.slug, 'index.html');
  if (!fs.existsSync(f)) {
    errors.push(`[hq-story-html] Missing prerendered chapter: ${path.relative(ROOT_DIR, f)}`);
  } else {
    const html = fs.readFileSync(f, 'utf8');
    if (!html.includes(`rel="canonical" href="${ch.canonicalUrl}"`)) {
      errors.push(`[hq-story-canonical] ${ch.slug} missing canonical ${ch.canonicalUrl}`);
    }
  }
}

if (fieldNotes.length !== 7) {
  errors.push(`[hq-blog-count] Expected 7 Field Notes essays, found ${fieldNotes.length}`);
}
const seenTransmissions = new Set();
for (const note of fieldNotes) {
  if (seenTransmissions.has(note.transmissionLabel)) {
    errors.push(`[hq-duplicate-transmission] Duplicate label "${note.transmissionLabel}" on ${note.slug}`);
  }
  seenTransmissions.add(note.transmissionLabel);
  const f = path.join(DIST_DIR, 'blog', note.slug, 'index.html');
  if (!fs.existsSync(f)) {
    errors.push(`[hq-blog-html] Missing prerendered essay: ${path.relative(ROOT_DIR, f)}`);
  } else {
    const html = fs.readFileSync(f, 'utf8');
    if (!html.includes(`rel="canonical" href="${note.canonicalUrl}"`)) {
      errors.push(`[hq-blog-canonical] ${note.slug} missing canonical ${note.canonicalUrl}`);
    }
    if (!html.includes('"@type":"Article"')) {
      errors.push(`[hq-blog-jsonld] ${note.slug} missing Article JSON-LD`);
    }
    if (!html.includes(`<h1>`)) {
      errors.push(`[hq-blog-h1] ${note.slug} missing semantic <h1>`);
    }
  }
}

for (const hqExtra of ['about/index.html', 'blog/index.html', 'contact/index.html', 'privacy/index.html', 'terms/index.html']) {
  const f = path.join(DIST_DIR, hqExtra);
  if (!fs.existsSync(f)) {
    errors.push(`[hq-route-html] Missing prerendered HQ page: dist/${hqExtra}`);
  }
}

// Verify Phase 1E Web Studio prerendered routes, official pricing, portfolio links, and Calendly
const webStudioChecks = [
  { file: 'services/index.html', canonical: 'https://lanzar.me/services/', mustInclude: ['Custom Website Design', 'Custom Quote'] },
  {
    file: 'web/portfolio/index.html',
    canonical: 'https://lanzar.me/web/portfolio/',
    mustInclude: ['lanzar.me', 'threadline.lanzar.me', 'predict.wpi.edu', 'stirmycoffee.com', 'it.lanzar.me']
  },
  {
    file: 'web/pricing/index.html',
    canonical: 'https://lanzar.me/web/pricing/',
    mustInclude: ['$500', '$1,200', '$5,000', 'Custom Quote']
  },
  { file: 'web/brief/index.html', canonical: 'https://lanzar.me/web/brief/', mustInclude: ['SaaS Trap', 'Architecture'] },
  { file: 'web/meet-jon/index.html', canonical: 'https://lanzar.me/web/meet-jon/', mustInclude: ['Meet Jon'] },
  {
    file: 'web/consultation/index.html',
    canonical: 'https://lanzar.me/web/consultation/',
    mustInclude: ['https://calendly.com/jonny-scott79/web-design-consultation', 'jon@lanzar.me', '(508) 571-8819']
  }
];

for (const chk of webStudioChecks) {
  const f = path.join(DIST_DIR, chk.file);
  if (!fs.existsSync(f)) {
    errors.push(`[ws-route-html] Missing prerendered Web Studio page: dist/${chk.file}`);
    continue;
  }
  const html = fs.readFileSync(f, 'utf8');
  if (!html.includes(`rel="canonical" href="${chk.canonical}"`)) {
    errors.push(`[ws-canonical] dist/${chk.file} missing canonical ${chk.canonical}`);
  }
  if (!html.includes('<h1>')) {
    errors.push(`[ws-h1] dist/${chk.file} missing semantic <h1>`);
  }
  for (const token of chk.mustInclude) {
    if (!html.includes(token)) {
      errors.push(`[ws-content] dist/${chk.file} missing expected content "${token}"`);
    }
  }
}

// Verify Phase 1F LANZAR ID Complex prerendered routes, exact pricing banner/tiers/limits, live OIDC URLs, and no unverified claims
const lanzarIdChecks = [
  {
    file: 'id/auth-server/index.html',
    canonical: 'https://lanzar.me/id/auth-server/',
    mustInclude: ['https://auth.lanzar.me', 'My LANZAR', 'Developer Console']
  },
  {
    file: 'id/developers/index.html',
    canonical: 'https://lanzar.me/id/developers/',
    mustInclude: [
      'https://auth-api.lanzar.me/.well-known/openid-configuration',
      'https://auth-api.lanzar.me/.well-known/jwks.json',
      'PKCE S256'
    ]
  },
  {
    file: 'id/pricing/index.html',
    canonical: 'https://lanzar.me/id/pricing/',
    mustInclude: [
      'LIVE COMMERCIAL BILLING — SELF-SERVICE SIGNUP &amp; STRIPE CHECKOUT ACTIVE',
      '$0',
      '$29.99',
      '$99.99',
      '$299.99',
      'Custom',
      '1,000 MAU',
      '10,000 MAU',
      '50,000 MAU',
      '250,000 MAU',
      '10,000,000 MAU'
    ]
  },
  {
    file: 'id/documentation/index.html',
    canonical: 'https://lanzar.me/id/documentation/',
    mustInclude: [
      'https://auth-api.lanzar.me/.well-known/openid-configuration',
      'https://auth-api.lanzar.me/oauth/authorize',
      'https://auth-api.lanzar.me/oauth/token',
      'https://auth-api.lanzar.me/oauth/userinfo',
      'https://auth-api.lanzar.me/.well-known/jwks.json',
      'RS256',
      'S256'
    ]
  },
  {
    file: 'id/my-account/index.html',
    canonical: 'https://lanzar.me/id/my-account/',
    mustInclude: ['https://auth.lanzar.me/account', 'RFC 6238']
  },
  {
    file: 'id/security/index.html',
    canonical: 'https://lanzar.me/id/security/',
    mustInclude: ['Transparency Notice', 'AES-256-GCM', 'RS256']
  }
];

for (const chk of lanzarIdChecks) {
  const f = path.join(DIST_DIR, chk.file);
  if (!fs.existsSync(f)) {
    errors.push(`[id-route-html] Missing prerendered LANZAR ID page: dist/${chk.file}`);
    continue;
  }
  const html = fs.readFileSync(f, 'utf8');
  if (!html.includes(`rel="canonical" href="${chk.canonical}"`)) {
    errors.push(`[id-canonical] dist/${chk.file} missing canonical ${chk.canonical}`);
  }
  if (!html.includes('<h1>')) {
    errors.push(`[id-h1] dist/${chk.file} missing semantic <h1>`);
  }
  for (const token of chk.mustInclude) {
    if (!html.includes(token)) {
      errors.push(`[id-content] dist/${chk.file} missing expected content "${token}"`);
    }
  }
}

// Verify Phase 1G prerendered routes (Threadline, Operations Center, LANZAR Labs)
const phase1gChecks = [
  {
    file: 'threadline/engine/index.html',
    canonical: 'https://lanzar.me/threadline/engine/',
    mustInclude: ['SQLite', 'FTS5', 'WhatsApp', 'https://threadline.lanzar.me']
  },
  {
    file: 'threadline/cases/index.html',
    canonical: 'https://lanzar.me/threadline/cases/',
    mustInclude: ['.tl', 'SHA-256', 'PDF', 'JSON']
  },
  {
    file: 'threadline/launch/index.html',
    canonical: 'https://lanzar.me/threadline/launch/',
    mustInclude: ['v0.3.0', 'https://threadline.lanzar.me']
  },
  {
    file: 'clients/portal/index.html',
    canonical: 'https://lanzar.me/clients/portal/',
    mustInclude: ['https://portal.lanzar.me', 'Equipment', 'LANZAR ID']
  },
  {
    file: 'support/index.html',
    canonical: 'https://lanzar.me/support/',
    mustInclude: ['https://tickets.lanzar.me', 'Managed IT Support', 'Web Services', 'Threadline App Support']
  },
  {
    file: 'clients/it-plans/index.html',
    canonical: 'https://lanzar.me/clients/it-plans/',
    mustInclude: ['$49/mo', '$250/mo', '$500/mo', '$150/hr', 'https://it.lanzar.me']
  },
  {
    file: 'labs/ai/index.html',
    canonical: 'https://lanzar.me/labs/ai/',
    mustInclude: ['https://ai.lanzar.me', 'Penelope', 'Peter', 'Equation Solver', 'Diagram Studio']
  },
  {
    file: 'labs/thermopredict/index.html',
    canonical: 'https://lanzar.me/labs/thermopredict/',
    mustInclude: ['Worcester Polytechnic Institute', 'BUILDING', 'https://predict.wpi.edu']
  },
  {
    file: 'coffee/index.html',
    canonical: 'https://lanzar.me/coffee/',
    mustInclude: ['19,000+', 'https://stirmycoffee.com', 'Patrol Map', 'Coffee Police Precinct']
  },
  {
    file: 'coffee/patrol-map/index.html',
    canonical: 'https://lanzar.me/coffee/patrol-map/',
    mustInclude: ['19,000+', 'https://stirmycoffee.com/map.html', 'No Account Required']
  },
  {
    file: 'coffee/coffeenomics/index.html',
    canonical: 'https://lanzar.me/coffee/coffeenomics/',
    mustInclude: ['Coffeenomics', 'https://stirmycoffee.com/coffeenomics.html', 'Massachusetts']
  },
  {
    file: 'coffee/rankings/index.html',
    canonical: 'https://lanzar.me/coffee/rankings/',
    mustInclude: ['Penguin Patrol', 'https://stirmycoffee.com/rankings.html', 'April 2026']
  }
];

for (const chk of phase1gChecks) {
  const f = path.join(DIST_DIR, chk.file);
  if (!fs.existsSync(f)) {
    errors.push(`[p1g-route-html] Missing prerendered Phase 1G page: dist/${chk.file}`);
    continue;
  }
  const html = fs.readFileSync(f, 'utf8');
  if (!html.includes(`rel="canonical" href="${chk.canonical}"`)) {
    errors.push(`[p1g-canonical] dist/${chk.file} missing canonical ${chk.canonical}`);
  }
  if (!html.includes('<h1>')) {
    errors.push(`[p1g-h1] dist/${chk.file} missing semantic <h1>`);
  }
  for (const token of chk.mustInclude) {
    if (!html.includes(token)) {
      errors.push(`[p1g-content] dist/${chk.file} missing expected content "${token}"`);
    }
  }
}

const sitemapPath = path.join(ROOT_DIR, 'public', 'sitemap.xml');
if (fs.existsSync(sitemapPath)) {
  const sm = fs.readFileSync(sitemapPath, 'utf8');
  const locCount = (sm.match(/<loc>/g) ?? []).length;
  if (locCount !== 58) {
    errors.push(`[sitemap-count] Expected 58 canonical URLs in public/sitemap.xml, found ${locCount}`);
  }
  for (const pat of FORBIDDEN_LEAK_PATTERNS) {
    if (pat.regex.test(sm)) {
      errors.push(`[sitemap-leak] public/sitemap.xml contains forbidden term "${pat.label}"`);
    }
  }
}

// Full dist HTML + client JS bundle zero-leak scan
const htmlFiles = walkHtmlFiles(DIST_DIR);
const jsAssetsDir = path.join(DIST_DIR, 'assets');
const jsFiles = fs.existsSync(jsAssetsDir)
  ? fs
      .readdirSync(jsAssetsDir)
      .filter((f) => f.endsWith('.js'))
      .map((f) => path.join(jsAssetsDir, f))
  : [];

if (htmlFiles.length === 0) {
  warnings.push('[dist-missing] No HTML files found in dist/. Run npm run build first.');
} else {
  for (const file of [...htmlFiles, ...jsFiles]) {
    const content = fs.readFileSync(file, 'utf8');
    for (const pat of FORBIDDEN_LEAK_PATTERNS) {
      if (pat.regex.test(content)) {
        const kind = file.endsWith('.js') ? 'js-leak' : 'html-leak';
        errors.push(`[${kind}] ${path.relative(ROOT_DIR, file)} contains forbidden term "${pat.label}"`);
      }
    }
  }
}

// Optional read-only HTTP HEAD reachability verification (--check-urls)
const urlResults = [];
if (CHECK_URLS) {
  const uniqueUrls = new Set();
  for (const p of products) {
    if (!isProductPublic(p) || p.status === 'retired') continue;
    for (const u of [
      p.routing?.externalAppUrl,
      p.routing?.docsUrl,
      ...(p.links ?? []).map((l) => l.href)
    ]) {
      if (u && /^https:\/\//i.test(u)) {
        uniqueUrls.add(u);
      }
    }
  }

  for (const url of [...uniqueUrls].sort()) {
    try {
      let res = await fetch(url, { method: 'HEAD', redirect: 'follow', signal: AbortSignal.timeout(10000) });
      if (res.status === 405) {
        res = await fetch(url, { method: 'GET', redirect: 'follow', signal: AbortSignal.timeout(10000) });
      }
      const ok = res.status >= 200 && res.status < 400;
      urlResults.push({ url, status: res.status, ok });
      if (!ok) {
        errors.push(`[url-unreachable] ${url} returned HTTP ${res.status}`);
      }
    } catch (err) {
      urlResults.push({ url, status: 'ERR', ok: false, error: err.message });
      errors.push(`[url-error] ${url} failed: ${err.message}`);
    }
  }
}

// =====================================
// Print Report
// =====================================

const publicProducts = products.filter((p) => isProductPublic(p) && p.status !== 'retired');
const hiddenProducts = products.filter((p) => !isProductPublic(p));

console.log('=== LANZAR PORTFOLIO VALIDATION REPORT ===');
console.log(`Registry entries : ${products.length} (${publicProducts.length} public, ${hiddenProducts.length} hidden/internal/planned/dev)`);
console.log(`Buildings        : ${buildings.size}`);
console.log(`Characters       : ${characterIds.size}`);
console.log(`HTML files scanned: ${htmlFiles.length}`);
console.log(`JS bundles scanned: ${jsFiles.length}`);

if (info.length > 0) {
  console.log('\nInfo:');
  for (const line of info) console.log(`  - ${line}`);
}

if (urlResults.length > 0) {
  console.log('\nLive External URL Checks (Read-Only HEAD):');
  for (const r of urlResults) {
    console.log(`  - ${r.status} ${r.ok ? 'OK' : 'FAIL'} -> ${r.url}${r.error ? ` (${r.error})` : ''}`);
  }
}

if (warnings.length > 0) {
  console.log('\nWarnings:');
  for (const w of warnings) console.log(`  - ${w}`);
}

if (errors.length > 0) {
  console.error('\nERRORS:');
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log('\nRESULT: PASS (0 errors, LEAK_COUNT=0)');
