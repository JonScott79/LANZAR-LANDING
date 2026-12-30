/*
    audit-phase1h.mjs

    Comprehensive Phase 1H SEO, canonical, JSON-LD, redirect, internal-link,
    error-page hygiene, asset integrity, and bundle-size audit for LANZAR Mothership.

    Exits non-zero on any defect.
*/

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const SITEMAP_PATH = path.join(ROOT_DIR, 'public', 'sitemap.xml');
const NETLIFY_TOML_PATH = path.join(ROOT_DIR, 'netlify.toml');

const errors = [];
const warnings = [];

// =====================================
// Helpers
// =====================================

function urlToDistFile(loc) {
  const url = new URL(loc);
  const rel = url.pathname.replace(/^\/+|\/+$/g, '');
  return rel ? path.join(DIST_DIR, rel, 'index.html') : path.join(DIST_DIR, 'index.html');
}

function urlToPathKey(loc) {
  const url = new URL(loc);
  return url.pathname === '/' ? '/' : url.pathname.replace(/\/+$/, '');
}

function extractAttr(html, regex) {
  const m = html.match(regex);
  return m ? m[1].trim() : null;
}

function parseNetlifyRedirects(toml) {
  const blocks = toml.split(/\[\[redirects\]\]/g).slice(1);
  return blocks
    .map((b) => {
      const from = b.match(/from\s*=\s*"([^"]+)"/)?.[1];
      const to = b.match(/to\s*=\s*"([^"]+)"/)?.[1];
      const status = Number(b.match(/status\s*=\s*(\d+)/)?.[1] ?? 0);
      const force = /force\s*=\s*true/.test(b);
      return from && to ? { from, to, status, force } : null;
    })
    .filter(Boolean);
}

// =====================================
// 1. Parse Sitemap & Verify All 51 Routes
// =====================================

if (!fs.existsSync(DIST_DIR)) {
  console.error('[Audit] dist/ missing. Run npm run build first.');
  process.exit(1);
}

const sitemapXml = fs.readFileSync(SITEMAP_PATH, 'utf8');
const locs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
const uniqueLocs = new Set(locs);

if (locs.length !== 55 || uniqueLocs.size !== 55) {
  errors.push(`[sitemap] Expected 55 unique <loc> entries, found ${locs.length} (${uniqueLocs.size} unique)`);
}

const validPathKeys = new Set();
for (const loc of locs) {
  if (!loc.startsWith('https://lanzar.me/')) {
    errors.push(`[sitemap-origin] Non-canonical origin in sitemap: ${loc}`);
  }
  const u = new URL(loc);
  if (u.pathname !== '/' && !u.pathname.endsWith('/')) {
    errors.push(`[sitemap-trailing-slash] Non-root sitemap URL must end with "/": ${loc}`);
  }
  validPathKeys.add(urlToPathKey(loc));
}

const netlifyToml = fs.readFileSync(NETLIFY_TOML_PATH, 'utf8');
const redirects = parseNetlifyRedirects(netlifyToml);
const redirect301s = redirects.filter((r) => r.status === 301);
const redirectFromSet = new Set(redirect301s.map((r) => r.from.replace(/\/+$/, '') || '/'));
const notFoundFallback = redirects.find((r) => r.from === '/*' && r.to === '/404.html' && r.status === 404);

if (redirect301s.length < 11) {
  errors.push(`[redirects] Expected at least 11 canonical 301 redirects (plus Netlify native /about -> /about/), found ${redirect301s.length}`);
}
if (!notFoundFallback || notFoundFallback.force) {
  errors.push('[redirects] Missing non-forced 404 fallback (/* -> /404.html status=404 force=false)');
}
for (const r of redirect301s) {
  const targetKey = r.to === '/' ? '/' : r.to.replace(/\/+$/, '');
  if (!validPathKeys.has(targetKey)) {
    errors.push(`[redirect-target] 301 redirect "${r.from}" -> "${r.to}" does not resolve to an emitted sitemap route`);
  }
}

const seenTitles = new Map();
const seenDescs = new Map();
const brokenLinks = [];
let jsonLdValidCount = 0;
let internalLinksChecked = 0;

for (const loc of locs) {
  const file = urlToDistFile(loc);
  const relFile = path.relative(ROOT_DIR, file);
  if (!fs.existsSync(file)) {
    errors.push(`[missing-html] ${loc} -> missing ${relFile}`);
    continue;
  }

  const html = fs.readFileSync(file, 'utf8');

  // Exact canonical check
  const canonical = extractAttr(html, /<link\s+rel="canonical"\s+href="([^"]+)"\s*\/?>/i);
  if (canonical !== loc) {
    errors.push(`[canonical-mismatch] ${relFile}: expected "${loc}", got "${canonical}"`);
  }

  // Unique <title>
  const title = extractAttr(html, /<title>([^<]+)<\/title>/i);
  if (!title) {
    errors.push(`[missing-title] ${relFile}`);
  } else if (seenTitles.has(title)) {
    errors.push(`[duplicate-title] "${title}" shared by ${seenTitles.get(title)} and ${relFile}`);
  } else {
    seenTitles.set(title, relFile);
  }

  // Unique <meta name="description">
  const desc = extractAttr(html, /<meta\s+name="description"\s+content="([^"]+)"\s*\/?>/i);
  if (!desc) {
    errors.push(`[missing-description] ${relFile}`);
  } else if (seenDescs.has(desc)) {
    errors.push(`[duplicate-description] ${relFile} shares description with ${seenDescs.get(desc)}`);
  } else {
    seenDescs.set(desc, relFile);
  }

  // Robots directive
  const robots = extractAttr(html, /<meta\s+name="robots"\s+content="([^"]+)"\s*\/?>/i);
  if (robots !== 'index, follow') {
    errors.push(`[robots] ${relFile}: expected "index, follow", got "${robots}"`);
  }

  // Open Graph & Twitter tags
  const requiredMeta = [
    ['og:title', /<meta\s+property="og:title"\s+content="([^"]+)"/i],
    ['og:description', /<meta\s+property="og:description"\s+content="([^"]+)"/i],
    ['og:url', /<meta\s+property="og:url"\s+content="([^"]+)"/i],
    ['og:image', /<meta\s+property="og:image"\s+content="([^"]+)"/i],
    ['twitter:title', /<meta\s+name="twitter:title"\s+content="([^"]+)"/i],
    ['twitter:description', /<meta\s+name="twitter:description"\s+content="([^"]+)"/i]
  ];
  for (const [label, regex] of requiredMeta) {
    if (!extractAttr(html, regex)) {
      errors.push(`[missing-meta] ${relFile} missing ${label}`);
    }
  }

  // JSON-LD parse & schema check
  const jsonLdRaw = extractAttr(
    html,
    /<script\s+type="application\/ld\+json"\s+id="lanzar-route-jsonld">([\s\S]*?)<\/script>/i
  );
  if (!jsonLdRaw) {
    errors.push(`[missing-jsonld] ${relFile}`);
  } else {
    try {
      const parsed = JSON.parse(jsonLdRaw);
      if (parsed['@context'] !== 'https://schema.org' || !parsed['@type']) {
        errors.push(`[invalid-jsonld] ${relFile} missing @context or @type`);
      } else {
        jsonLdValidCount++;
      }
    } catch (err) {
      errors.push(`[jsonld-parse] ${relFile}: ${err.message}`);
    }
  }

  // Exact single <h1>
  const h1Matches = html.match(/<h1(\s|>)/gi) ?? [];
  if (h1Matches.length !== 1) {
    errors.push(`[h1-count] ${relFile}: expected 1 <h1>, found ${h1Matches.length}`);
  }

  // Internal link integrity (check only <a href="/..."> inside prerendered body)
  const mainHtml = html.match(/<main[\s\S]*?<\/main>/i)?.[0] ?? '';
  const hrefs = [...mainHtml.matchAll(/href="(\/[^"#?]*)"/gi)].map((m) => m[1]);
  for (const href of hrefs) {
    internalLinksChecked++;
    const key = href === '/' ? '/' : href.replace(/\/+$/, '');
    if (!validPathKeys.has(key) && !redirectFromSet.has(key)) {
      brokenLinks.push(`${relFile} -> ${href}`);
    }
  }
}

if (brokenLinks.length > 0) {
  for (const b of brokenLinks) {
    errors.push(`[broken-internal-link] ${b}`);
  }
}

// =====================================
// 2. Error Page Hygiene & Required Static Assets
// =====================================

for (const errPage of ['404.html', '500.html', 'errors.html']) {
  const f = path.join(DIST_DIR, errPage);
  if (!fs.existsSync(f)) {
    errors.push(`[missing-error-page] dist/${errPage}`);
    continue;
  }
  const html = fs.readFileSync(f, 'utf8');
  if (!/name="robots"\s+content="noindex/i.test(html)) {
    errors.push(`[error-robots] dist/${errPage} missing noindex robots meta`);
  }
  if (/href="index\.html"/i.test(html) || /src="assets\//i.test(html)) {
    errors.push(`[error-relative-path] dist/${errPage} contains fragile relative path`);
  }
}

const requiredAssets = [
  'robots.txt',
  'sitemap.xml',
  'site.webmanifest',
  'assets/city/lanzar-city-master.jpg',
  'assets/svg/favicon.svg',
  'assets/svg/logo.svg'
];
for (const asset of requiredAssets) {
  if (!fs.existsSync(path.join(DIST_DIR, asset))) {
    errors.push(`[missing-asset] dist/${asset}`);
  }
}

// =====================================
// 3. Bundle Size Telemetry
// =====================================

const assetsDir = path.join(DIST_DIR, 'assets');
const chunks = fs
  .readdirSync(assetsDir)
  .filter((f) => /\.(js|css)$/.test(f))
  .map((f) => {
    const raw = fs.readFileSync(path.join(assetsDir, f));
    const gz = zlib.gzipSync(raw);
    return {
      file: f,
      rawKB: raw.length / 1024,
      gzKB: gz.length / 1024
    };
  })
  .sort((a, b) => b.rawKB - a.rawKB);

// Zero-leak scan across client JS bundles
const FORBIDDEN_JS_PATTERNS = [
  { label: 'LANZAR ATOM', regex: /\blanzar atom\b/i },
  { label: 'ATOM / Reach', regex: /atom\s*\/\s*reach/i },
  { label: 'LANZAR Reach', regex: /\blanzar reach\b/i },
  { label: 'LANZAR Resume', regex: /\blanzar resume\b/i },
  { label: 'LANZAR Disk Cleanup', regex: /\blanzar disk cleanup\b/i },
  { label: 'lanzar-disk-cleanup', regex: /lanzar-disk-cleanup/i },
  { label: 'lanzar-resume', regex: /lanzar-resume/i },
  { label: '/atom', regex: /\/atom(?=["'/\s?#]|$)/i }
];
for (const c of chunks) {
  if (!c.file.endsWith('.js')) continue;
  const content = fs.readFileSync(path.join(assetsDir, c.file), 'utf8');
  for (const pat of FORBIDDEN_JS_PATTERNS) {
    if (pat.regex.test(content)) {
      errors.push(`[js-leak] dist/assets/${c.file} contains forbidden hidden term "${pat.label}"`);
    }
  }
}

// Also verify legacy script is gone
if (fs.existsSync(path.join(DIST_DIR, 'js', 'lanzar-id-mothership.js'))) {
  errors.push('[legacy-script] dist/js/lanzar-id-mothership.js must not exist');
}

// =====================================
// Report
// =====================================

console.log('=== PHASE 1H SEO, REDIRECT & BUNDLE AUDIT ===');
console.log(`Sitemap canonical URLs : ${locs.length}`);
console.log(`Unique <title> count   : ${seenTitles.size}/${locs.length}`);
console.log(`Unique <meta desc>     : ${seenDescs.size}/${locs.length}`);
console.log(`Valid JSON-LD scripts  : ${jsonLdValidCount}/${locs.length}`);
console.log(`Canonical 301 rules    : ${redirect301s.length}`);
console.log(`Internal links checked : ${internalLinksChecked}`);

console.log('\nBundle Chunks (uncompressed / gzip):');
for (const c of chunks) {
  console.log(`  - ${c.file.padEnd(42)} ${c.rawKB.toFixed(2).padStart(7)} kB  |  ${c.gzKB.toFixed(2).padStart(6)} kB gz`);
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

console.log('\nRESULT: PASS (0 errors)');
