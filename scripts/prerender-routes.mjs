/*
    prerender-routes.mjs

    Build-time Product Registry validator, static HTML SEO prerenderer, and
    zero-leak public HTML scanner for LANZAR Mothership.

    Responsibilities

    - Validate src/config/products/products.data.json before emitting HTML
    - Generate static crawlable HTML with exact titles, canonicals, OG/Twitter,
      JSON-LD, and semantic facility/product links for every public indexable route
    - Never overwrite legacy static pages (dist/about/, dist/blog.html, dist/blog/)
    - Fail the build if any hidden/development product leaks into emitted public HTML
*/

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const REGISTRY_PATH = path.join(ROOT_DIR, 'src', 'config', 'products', 'products.data.json');
const BUILDINGS_DIR = path.join(ROOT_DIR, 'src', 'config', 'buildings');
const CHARACTERS_PATH = path.join(ROOT_DIR, 'src', 'config', 'characters.ts');

// =====================================
// Helpers
// =====================================

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function readValidBuildingIds() {
  const files = fs.readdirSync(BUILDINGS_DIR).filter((f) => f.endsWith('.ts') && f !== 'types.ts' && f !== 'index.ts');
  const ids = [];
  for (const file of files) {
    const content = fs.readFileSync(path.join(BUILDINGS_DIR, file), 'utf8');
    const match = content.match(/\bid:\s*['"]([^'"]+)['"]/);
    if (match) ids.push(match[1]);
  }
  return ids;
}

function readValidCharacterIds() {
  const content = fs.readFileSync(CHARACTERS_PATH, 'utf8');
  const match = content.match(/export type CharacterId\s*=\s*([^;]+);/);
  if (!match) return [];
  return [...match[1].matchAll(/['"]([^'"]+)['"]/g)].map((m) => m[1]);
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
// 1. Validate Product Registry
// =====================================

function validateRegistry(products, validBuildingIds, validCharacterIds) {
  const errors = [];
  const seenIds = new Set();
  const seenRoutes = new Set();
  const buildingSet = new Set(validBuildingIds);
  const characterSet = new Set(validCharacterIds);

  for (const p of products) {
    if (!p.id || seenIds.has(p.id)) {
      errors.push(`[unique-id] Duplicate or missing product id: "${p.id}"`);
    }
    seenIds.add(p.id);

    const route = p.routing?.internalRoute ?? null;
    if (route !== null) {
      if (!route.startsWith('/')) {
        errors.push(`[route-format] (${p.id}) Internal route must start with "/": "${route}"`);
      } else if (seenRoutes.has(route)) {
        errors.push(`[unique-route] (${p.id}) Duplicate internal route: "${route}"`);
      }
      seenRoutes.add(route);
    }

    if (!buildingSet.has(p.buildingId)) {
      errors.push(`[valid-building] (${p.id}) Unknown buildingId: "${p.buildingId}"`);
    }

    if (p.characterId && !characterSet.has(p.characterId)) {
      errors.push(`[valid-character] (${p.id}) Unknown characterId: "${p.characterId}"`);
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
        errors.push(
          `[zero-leak-invariant] (${p.id}) Non-public or planned/development entry must disable nav/directory/sitemap/indexable flags.`
        );
      }
    }

    if (p.status === 'retired') {
      if (!p.routing?.retiredNotice && !p.routing?.retiredRedirectTo) {
        errors.push(`[retired-handling] (${p.id}) Retired product must define retiredNotice or retiredRedirectTo.`);
      }
      if (p.launchControls?.allowSitemap || p.seo?.indexable) {
        errors.push(`[retired-seo] (${p.id}) Retired product must set allowSitemap=false and indexable=false.`);
      }
    }

    if (p.pricing && !p.pricing.billingOperational && !String(p.pricing.billingNotice ?? '').trim()) {
      errors.push(`[billing-honesty] (${p.id}) billingOperational=false requires a non-empty billingNotice.`);
    }

    const isOperational =
      (p.status === 'available' || p.status === 'beta') &&
      ['software', 'platform', 'infrastructure'].includes(p.category);
    if (isOperational && !p.routing?.externalAppUrl) {
      errors.push(`[independent-app-url] (${p.id}) Operational ${p.category} entry must specify externalAppUrl.`);
    }

    const isPublicActive =
      p.visibility === 'public' &&
      p.status !== 'planned' &&
      p.status !== 'development' &&
      p.status !== 'retired';

    if (isPublicActive) {
      const hasDest =
        Boolean(p.routing?.internalRoute) ||
        Boolean(p.routing?.externalAppUrl) ||
        (p.links ?? []).length > 0;
      if (!hasDest) {
        errors.push(`[public-destination-required] (${p.id}) Public entry must define internalRoute, externalAppUrl, or links.`);
      }

      const forbiddenPatterns = [
        'localhost',
        '127.0.0.1',
        'railway.internal',
        'staging',
        'homenetsolutions.netlify.app',
        'stirmycoffeeoldversion.netlify.app',
        'lanzar.ai',
        '/admin'
      ];
      const urls = [
        p.routing?.externalAppUrl,
        p.routing?.canonicalUrl,
        p.routing?.docsUrl,
        ...(p.links ?? []).map((l) => l.href)
      ].filter(Boolean);
      for (const u of urls) {
        const lower = u.toLowerCase();
        for (const pat of forbiddenPatterns) {
          if (lower.includes(pat)) {
            errors.push(`[no-private-or-stale-urls] (${p.id}) Forbidden URL pattern "${pat}" in "${u}".`);
          }
        }
      }
    }
  }

  return errors;
}

// =====================================
// 2. HTML Prerendering Helpers
// =====================================

function replaceTag(html, regex, replacement) {
  return regex.test(html) ? html.replace(regex, replacement) : html;
}

function buildJsonLd(seo) {
  if (seo.jsonLdType === 'Organization') {
    return {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'LANZAR',
      url: 'https://lanzar.me/',
      description: seo.description,
      logo: 'https://lanzar.me/assets/svg/logo.svg',
      sameAs: ['https://pythos.lanzar.me', 'https://threadline.lanzar.me', 'https://ai.lanzar.me']
    };
  }
  if (seo.jsonLdType === 'SoftwareApplication') {
    return {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: seo.productName ?? seo.title,
      description: seo.description,
      url: seo.canonicalUrl,
      applicationCategory: 'Technology',
      publisher: { '@type': 'Organization', name: 'LANZAR', url: 'https://lanzar.me/' }
    };
  }
  return {
    '@context': 'https://schema.org',
    '@type': seo.jsonLdType,
    name: seo.productName ?? seo.title,
    description: seo.description,
    url: seo.canonicalUrl
  };
}

function renderSemanticBody(seo, primaryProduct, buildingProducts, directoryProducts) {
  const navLinks = directoryProducts
    .filter((p) => p.routing.internalRoute)
    .map((p) => `<a href="${escapeHtml(p.routing.internalRoute)}">${escapeHtml(p.name)}</a>`)
    .concat(['<a href="/about/">About LANZAR</a>', '<a href="/blog.html">Field Notes</a>'])
    .join(' · ');

  const itemsHtml = (primaryProduct ? buildingProducts : directoryProducts)
    .map((p) => {
      const extLink = p.routing.externalAppUrl
        ? ` <a href="${escapeHtml(p.routing.externalAppUrl)}">Launch ${escapeHtml(p.name)}</a>`
        : '';
      const highlights = (p.highlights ?? [])
        .map((h) => `<li>${escapeHtml(h)}</li>`)
        .join('');
      const pricing = p.pricing?.tiers?.length
        ? `<p>${escapeHtml(p.pricing.billingNotice ?? 'Pricing:')}</p><ul>${p.pricing.tiers
            .map((t) => `<li><strong>${escapeHtml(t.name)}</strong>: ${escapeHtml(t.price)} — ${escapeHtml(t.summary)}</li>`)
            .join('')}</ul>`
        : '';
      return `<article><h2>${escapeHtml(p.name)}</h2><p>${escapeHtml(p.description)}</p>${highlights ? `<ul>${highlights}</ul>` : ''}${pricing}${extLink}</article>`;
    })
    .join('\n');

  return `<main class="prerendered-shell" data-prerendered="true">
<h1>${escapeHtml(primaryProduct ? `${primaryProduct.name} — ${primaryProduct.tagline}` : 'LANZAR — Launch Bigger.')}</h1>
<p>${escapeHtml(seo.description)}</p>
<nav aria-label="LANZAR Ecosystem">${navLinks}</nav>
${itemsHtml}
</main>`;
}

function renderRouteHtml(template, seo, bodyHtml) {
  let html = template;
  html = replaceTag(html, /<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(seo.title)}</title>`);
  html = replaceTag(
    html,
    /<meta\s+name="description"[\s\S]*?\/>/i,
    `<meta name="description" content="${escapeHtml(seo.description)}" />`
  );
  html = replaceTag(
    html,
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/i,
    `<link rel="canonical" href="${escapeHtml(seo.canonicalUrl)}" />`
  );
  html = replaceTag(
    html,
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/i,
    `<meta property="og:title" content="${escapeHtml(seo.title)}" />`
  );
  html = replaceTag(
    html,
    /<meta\s+property="og:description"[\s\S]*?\/>/i,
    `<meta property="og:description" content="${escapeHtml(seo.description)}" />`
  );
  html = replaceTag(
    html,
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/i,
    `<meta property="og:url" content="${escapeHtml(seo.canonicalUrl)}" />`
  );
  html = replaceTag(
    html,
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/i,
    `<meta name="twitter:title" content="${escapeHtml(seo.title)}" />`
  );
  html = replaceTag(
    html,
    /<meta\s+name="twitter:description"[\s\S]*?\/>/i,
    `<meta name="twitter:description" content="${escapeHtml(seo.description)}" />`
  );

  const jsonLdScript = `<script type="application/ld+json" id="lanzar-route-jsonld">${JSON.stringify(
    buildJsonLd(seo)
  )}</script>`;
  html = html.replace('</head>', `    ${jsonLdScript}\n  </head>`);
  html = html.replace('<div id="root"></div>', `<div id="root">${bodyHtml}</div>`);
  return html;
}

// =====================================
// 3. Execute Build Pipeline
// =====================================

const products = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8'));
const validBuildings = readValidBuildingIds();
const validCharacters = readValidCharacterIds();

const validationErrors = validateRegistry(products, validBuildings, validCharacters);
if (validationErrors.length > 0) {
  console.error('\n[ProductRegistry] Build validation FAILED:');
  for (const err of validationErrors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}
console.log(
  `[ProductRegistry] Validated ${products.length} entries against ${validBuildings.length} buildings and ${validCharacters.length} characters.`
);

const indexHtmlPath = path.join(DIST_DIR, 'index.html');
if (!fs.existsSync(indexHtmlPath)) {
  console.error('[Prerender] dist/index.html not found. Run vite build first.');
  process.exit(1);
}
const template = fs.readFileSync(indexHtmlPath, 'utf8');

const directoryProducts = products.filter(
  (p) => isProductPublic(p) && p.status !== 'retired' && p.launchControls?.allowDirectory
);

// Protected legacy static paths we must NEVER overwrite
const PROTECTED_PREFIXES = ['about', 'blog', 'blog.html'];

const emittedFiles = [];

// Root route '/'
const homeSeo = {
  title: 'LANZAR | Launch Bigger.',
  description:
    'LANZAR builds bespoke websites, engineered software, AI tools, and digital systems inside an interactive Atomic Age world.',
  canonicalUrl: 'https://lanzar.me/',
  indexable: true,
  jsonLdType: 'Organization'
};
fs.writeFileSync(
  indexHtmlPath,
  renderRouteHtml(template, homeSeo, renderSemanticBody(homeSeo, null, [], directoryProducts)),
  'utf8'
);
emittedFiles.push(indexHtmlPath);

// Public indexable internal product routes
for (const product of products) {
  const isIndexable =
    isProductPublic(product) &&
    product.status !== 'retired' &&
    product.seo?.indexable &&
    product.launchControls?.allowSitemap &&
    Boolean(product.routing?.internalRoute);

  if (!isIndexable) continue;

  const slug = product.routing.internalRoute.replace(/^\/+|\/+$/g, '');
  if (!slug || PROTECTED_PREFIXES.some((prefix) => slug === prefix || slug.startsWith(`${prefix}/`))) {
    console.warn(`[Prerender] Skipping protected legacy path: /${slug}`);
    continue;
  }

  const outDir = path.join(DIST_DIR, slug);
  const outFile = path.join(outDir, 'index.html');
  fs.mkdirSync(outDir, { recursive: true });

  const buildingProducts = directoryProducts.filter((p) => p.buildingId === product.buildingId);
  const seo = {
    title: product.seo.title,
    description: product.seo.description,
    canonicalUrl: product.routing.canonicalUrl ?? `https://lanzar.me/${slug}`,
    indexable: true,
    jsonLdType: product.seo.jsonLdType,
    productName: product.name
  };

  fs.writeFileSync(
    outFile,
    renderRouteHtml(template, seo, renderSemanticBody(seo, product, buildingProducts, directoryProducts)),
    'utf8'
  );
  emittedFiles.push(outFile);
}

// =====================================
// 4. Post-Emit Zero-Leak Audit
// =====================================

const FORBIDDEN_TERMS = ['LANZAR ATOM', 'LANZAR Reach', 'LANZAR Resume', 'LANZAR Disk Cleanup'];
const leaks = [];
for (const file of emittedFiles) {
  const html = fs.readFileSync(file, 'utf8');
  for (const term of FORBIDDEN_TERMS) {
    if (html.toLowerCase().includes(term.toLowerCase())) {
      leaks.push(`${path.relative(DIST_DIR, file)} contains forbidden unreleased term "${term}"`);
    }
  }
}

if (leaks.length > 0) {
  console.error('\n[LeakAudit] Build FAILED — hidden/development products leaked into public HTML:');
  for (const leak of leaks) {
    console.error(`  - ${leak}`);
  }
  process.exit(1);
}

console.log(
  `[Prerender] Emitted ${emittedFiles.length} static SEO routes & passed zero-leak audit:\n  ${emittedFiles
    .map((f) => path.relative(DIST_DIR, f))
    .join(', ')}`
);
