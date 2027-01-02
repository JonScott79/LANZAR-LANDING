/*
    prerender-routes.mjs

    Build-time Product Registry validator, static HTML SEO prerenderer, and
    zero-leak public HTML scanner for LANZAR Mothership.

    Responsibilities

    - Validate src/config/products/products.data.json before emitting HTML
    - Generate static crawlable HTML with exact titles, canonicals, OG/Twitter,
      JSON-LD, and semantic facility/product links for every public indexable route
    - Prerender all Phase 1D HQ routes: /hq, /about/, all 10 /about/:slug chapters,
      /blog, all 7 /blog/:slug essays (with Article JSON-LD & sequential 001-007),
      /contact, /privacy (Draft), and /terms (Draft)
    - Fail the build if any hidden/development product leaks into emitted public HTML
*/

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const REGISTRY_PATH = path.join(ROOT_DIR, 'src', 'config', 'products', 'products.data.json');
const PRIVATE_REGISTRY_PATH = path.join(ROOT_DIR, 'src', 'config', 'products', 'products.private.json');
const STORY_PATH = path.join(ROOT_DIR, 'src', 'data', 'hqStoryChapters.json');
const NOTES_PATH = path.join(ROOT_DIR, 'src', 'data', 'hqFieldNotes.json');
const POLICIES_PATH = path.join(ROOT_DIR, 'src', 'data', 'hqPolicies.json');
const PYTHOS_PATH = path.join(ROOT_DIR, 'src', 'data', 'pythosData.json');
const WEB_STUDIO_PATH = path.join(ROOT_DIR, 'src', 'data', 'webStudioData.json');
const LANZAR_ID_PATH = path.join(ROOT_DIR, 'src', 'data', 'lanzarIdData.json');
const PHASE1G_PATH = path.join(ROOT_DIR, 'src', 'data', 'phase1gFacilitiesData.json');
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
  const files = fs
    .readdirSync(BUILDINGS_DIR)
    .filter((f) => f.endsWith('.ts') && f !== 'types.ts' && f !== 'index.ts');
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

function writeOutHtml(relPath, html) {
  const outFile = path.join(DIST_DIR, relPath);
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, html, 'utf8');
  return outFile;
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
// 2. HTML & JSON-LD Prerendering Helpers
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
  if (seo.jsonLdType === 'Article') {
    return {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: seo.productName ?? seo.title,
      description: seo.description,
      author: {
        '@type': 'Organization',
        name: 'LANZAR',
        url: 'https://lanzar.me/'
      },
      publisher: {
        '@type': 'Organization',
        name: 'LANZAR',
        url: 'https://lanzar.me/',
        logo: {
          '@type': 'ImageObject',
          url: 'https://lanzar.me/assets/svg/logo.svg'
        }
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': seo.canonicalUrl
      }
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

function renderBlocksHtml(blocks) {
  return blocks
    .map((b) => {
      if (b.type === 'h2') return `<h2>${escapeHtml(b.text)}</h2>`;
      if (b.type === 'closing') {
        const inner = b.lines ? b.lines.map(escapeHtml).join('<br />') : escapeHtml(b.text);
        return `<p class="closing"><strong>${inner}</strong></p>`;
      }
      if (b.parts) {
        const inner = b.parts
          .map((part) => {
            if (part.href) return `<a href="${escapeHtml(part.href)}">${escapeHtml(part.text)}</a>`;
            if (part.strong) return `<strong>${escapeHtml(part.text)}</strong>`;
            if (part.em) return `<em>${escapeHtml(part.text)}</em>`;
            return escapeHtml(part.text);
          })
          .join('');
        return `<p>${inner}</p>`;
      }
      if (b.strong) return `<p><strong>${escapeHtml(b.text)}</strong></p>`;
      if (b.em) return `<p><em>${escapeHtml(b.text)}</em></p>`;
      return `<p>${escapeHtml(b.text)}</p>`;
    })
    .join('\n');
}

function toTrailingSlashHref(href) {
  if (!href || href === '/' || !href.startsWith('/') || href.includes('#') || href.includes('?')) return href;
  return href.endsWith('/') ? href : `${href}/`;
}

function renderNavBar(directoryProducts) {
  return directoryProducts
    .filter((p) => p.launchControls?.allowPublicNav && p.routing.internalRoute)
    .map((p) => `<a href="${escapeHtml(toTrailingSlashHref(p.routing.internalRoute))}">${escapeHtml(p.name)}</a>`)
    .concat([
      '<a href="/about/">About LANZAR</a>',
      '<a href="/blog/">Field Notes</a>',
      '<a href="/contact/">Contact</a>',
      '<a href="/privacy/">Privacy</a>',
      '<a href="/terms/">Terms</a>'
    ])
    .join(' · ');
}

function renderSemanticBody(seo, primaryProduct, buildingProducts, directoryProducts) {
  const navLinks = renderNavBar(directoryProducts);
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
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/>/i,
    `<meta property="og:type" content="${seo.jsonLdType === 'Article' ? 'article' : 'website'}" />`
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

const publicProducts = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8'));
const privateProducts = fs.existsSync(PRIVATE_REGISTRY_PATH)
  ? JSON.parse(fs.readFileSync(PRIVATE_REGISTRY_PATH, 'utf8'))
  : [];
const products = [...publicProducts, ...privateProducts];
const storyChapters = JSON.parse(fs.readFileSync(STORY_PATH, 'utf8'));
const fieldNotes = JSON.parse(fs.readFileSync(NOTES_PATH, 'utf8'));
const policies = JSON.parse(fs.readFileSync(POLICIES_PATH, 'utf8'));
const pythosData = JSON.parse(fs.readFileSync(PYTHOS_PATH, 'utf8'));
const webStudio = JSON.parse(fs.readFileSync(WEB_STUDIO_PATH, 'utf8'));
const lanzarId = JSON.parse(fs.readFileSync(LANZAR_ID_PATH, 'utf8'));
const phase1g = JSON.parse(fs.readFileSync(PHASE1G_PATH, 'utf8'));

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
const navHtml = renderNavBar(directoryProducts);
const emittedFiles = [];

// 3A. Root '/'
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

// 3B. Public indexable product routes (/pythos, /web, /hq, /id, /threadline, /clients, /labs)
for (const product of products) {
  const isIndexable =
    isProductPublic(product) &&
    product.status !== 'retired' &&
    product.seo?.indexable &&
    product.launchControls?.allowSitemap &&
    Boolean(product.routing?.internalRoute);

  if (!isIndexable) continue;
  const slug = product.routing.internalRoute.replace(/^\/+|\/+$/g, '');
  if (!slug) continue;

  const buildingProducts = directoryProducts.filter((p) => p.buildingId === product.buildingId);
  const seo = {
    title: product.seo.title,
    description: product.seo.description,
    canonicalUrl: product.routing.canonicalUrl ?? `https://lanzar.me/${slug}`,
    indexable: true,
    jsonLdType: product.seo.jsonLdType,
    productName: product.name
  };

  emittedFiles.push(
    writeOutHtml(
      path.join(slug, 'index.html'),
      renderRouteHtml(template, seo, renderSemanticBody(seo, product, buildingProducts, directoryProducts))
    )
  );
}

// 3C. HQ Story Archive (/about/ + all 10 /about/:slug chapters)
const chapterLinksHtml = storyChapters
  .map((c) => `<li><a href="${escapeHtml(c.route)}">${escapeHtml(c.numberLabel)} — ${escapeHtml(c.title)}</a></li>`)
  .join('\n');

const aboutRootSeo = {
  title: 'About LANZAR | The Future They Imagined',
  description:
    'Read all 10 chapters of The Future They Imagined — the story behind LANZAR, our Atomic Age vision, and the veteran-owned company building tomorrow.',
  canonicalUrl: 'https://lanzar.me/about/',
  indexable: true,
  jsonLdType: 'CollectionPage',
  productName: 'About LANZAR'
};
emittedFiles.push(
  writeOutHtml(
    path.join('about', 'index.html'),
    renderRouteHtml(
      template,
      aboutRootSeo,
      `<main class="prerendered-shell" data-prerendered="true">
<h1>THE FUTURE THEY IMAGINED</h1>
<p>${escapeHtml(aboutRootSeo.description)}</p>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<nav aria-label="Story Chapters"><ol>${chapterLinksHtml}</ol></nav>
<article>${renderBlocksHtml(storyChapters[0].blocks)}</article>
</main>`
    )
  )
);

for (const chapter of storyChapters) {
  const seo = {
    title: `${chapter.title} | About LANZAR`,
    description: chapter.summary,
    canonicalUrl: chapter.canonicalUrl,
    indexable: true,
    jsonLdType: 'CollectionPage',
    productName: chapter.title
  };
  emittedFiles.push(
    writeOutHtml(
      path.join('about', chapter.slug, 'index.html'),
      renderRouteHtml(
        template,
        seo,
        `<main class="prerendered-shell" data-prerendered="true">
<p>CHAPTER ${escapeHtml(chapter.numberLabel)} OF 10</p>
<h1>${escapeHtml(chapter.title)}</h1>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<article>${renderBlocksHtml(chapter.blocks)}</article>
<nav aria-label="Story Chapters"><ol>${chapterLinksHtml}</ol></nav>
</main>`
      )
    )
  );
}

// 3D. HQ Mission Log / Field Notes (/blog + all 7 /blog/:slug essays with Article JSON-LD)
const essayLinksHtml = fieldNotes
  .map((n) => `<li><a href="${escapeHtml(n.route)}">${escapeHtml(n.transmissionLabel)} — ${escapeHtml(n.title)}</a></li>`)
  .join('\n');

const blogRootSeo = {
  title: 'LANZAR Field Notes | Mission Log (Transmissions 001–007)',
  description:
    'All seven LANZAR Field Notes essays on building software, AI guardrails, identity infrastructure, and optimistic engineering.',
  canonicalUrl: 'https://lanzar.me/blog/',
  indexable: true,
  jsonLdType: 'CollectionPage',
  productName: 'LANZAR Field Notes'
};
emittedFiles.push(
  writeOutHtml(
    path.join('blog', 'index.html'),
    renderRouteHtml(
      template,
      blogRootSeo,
      `<main class="prerendered-shell" data-prerendered="true">
<h1>LANZAR Field Notes — Mission Log</h1>
<p>${escapeHtml(blogRootSeo.description)}</p>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<ul>${essayLinksHtml}</ul>
</main>`
    )
  )
);

for (const note of fieldNotes) {
  const seo = {
    title: note.seoTitle,
    description: note.description,
    canonicalUrl: note.canonicalUrl,
    indexable: true,
    jsonLdType: 'Article',
    productName: note.title
  };
  emittedFiles.push(
    writeOutHtml(
      path.join('blog', note.slug, 'index.html'),
      renderRouteHtml(
        template,
        seo,
        `<main class="prerendered-shell" data-prerendered="true">
<p>${escapeHtml(note.transmissionLabel)}</p>
<h1>${escapeHtml(note.title)}</h1>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<article>${renderBlocksHtml(note.blocks)}</article>
<nav aria-label="All Field Notes"><ul>${essayLinksHtml}</ul></nav>
</main>`
      )
    )
  );
}

// 3E. Contact Desk (/contact)
const contactSeo = {
  title: 'Contact LANZAR | Transmission Desk',
  description:
    'Contact Jon Scott directly at jon@lanzar.me or (508) 571-8819, or book a consultation briefing.',
  canonicalUrl: 'https://lanzar.me/contact/',
  indexable: true,
  jsonLdType: 'ContactPage',
  productName: 'Contact LANZAR'
};
emittedFiles.push(
  writeOutHtml(
    path.join('contact', 'index.html'),
    renderRouteHtml(
      template,
      contactSeo,
      `<main class="prerendered-shell" data-prerendered="true">
<h1>Contact LANZAR</h1>
<p>${escapeHtml(contactSeo.description)}</p>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<ul>
<li><a href="mailto:jon@lanzar.me">jon@lanzar.me</a></li>
<li><a href="tel:+15085718819">(508) 571-8819</a></li>
<li><a href="https://calendly.com/jonny-scott79/web-design-consultation">Schedule Consultation</a></li>
<li><a href="https://it.lanzar.me">Managed IT Support</a></li>
</ul>
</main>`
    )
  )
);

// 3F. Compliance Terminal — Privacy & Terms (/privacy, /terms)
for (const key of ['privacy', 'terms']) {
  const doc = policies[key];
  const seo = {
    title: doc.seoTitle,
    description: doc.description,
    canonicalUrl: doc.canonicalUrl,
    indexable: true,
    jsonLdType: 'WebPage',
    productName: doc.title
  };
  const sectionsHtml = doc.sections
    .map(
      (s) =>
        `<section><h2>${escapeHtml(s.heading)}</h2>${s.paragraphs
          .map((p) => `<p>${escapeHtml(p)}</p>`)
          .join('')}${
          s.bullets ? `<ul>${s.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>` : ''
        }</section>`
    )
    .join('\n');

  emittedFiles.push(
    writeOutHtml(
      path.join(key, 'index.html'),
      renderRouteHtml(
        template,
        seo,
        `<main class="prerendered-shell" data-prerendered="true">
<h1>${escapeHtml(doc.title)}</h1>
<p>${escapeHtml(doc.lastUpdatedLabel)}</p>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
${sectionsHtml}
</main>`
      )
    )
  );
}

// 3F-B. Phase 1J-B — PYTHOS Observatory Routes (/pythos enriched + /pythos/terminal, /pythos/equations, /pythos/physics-lab, /pythos/research)
{
  const pythosNavHtml = [
    '<a href="/pythos/">Observatory Deck</a>',
    '<a href="/pythos/terminal/">Main Terminal &amp; Study Hub</a>',
    '<a href="/pythos/equations/">Equations &amp; CAS</a>',
    '<a href="/pythos/physics-lab/">Physics Sim Lab</a>',
    '<a href="/pythos/research/">Research &amp; Education</a>'
  ].join(' · ');

  const pySeo = {
    title: 'PYTHOS Observatory | Mathematics & Physics Engine — LANZAR',
    description:
      'Enter the PYTHOS Observatory inside LANZAR\'s Atomic Age world to explore mathematics and physics intelligence and launch pythos.lanzar.me.',
    canonicalUrl: 'https://lanzar.me/pythos/',
    indexable: true,
    jsonLdType: 'SoftwareApplication',
    productName: 'PYTHOS'
  };
  writeOutHtml(
    path.join('pythos', 'index.html'),
    renderRouteHtml(
      template,
      pySeo,
      `<main class="prerendered-shell" data-prerendered="true">
<h1>PYTHOS Observatory — Mathematics &amp; Physics Intelligence (${escapeHtml(pythosData.version)})</h1>
<p>${escapeHtml(pythosData.terminal.lead)}</p>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<nav aria-label="PYTHOS Observatory Sections">${pythosNavHtml}</nav>
<p><a href="${escapeHtml(pythosData.appUrl)}">Launch Pythos App</a> · <a href="${escapeHtml(pythosData.educationUrl)}">Pythos for Education</a></p>
</main>`
    )
  );

  // /pythos/terminal
  {
    const d = pythosData.terminal;
    const seo = {
      title: d.seoTitle,
      description: d.seoDescription,
      canonicalUrl: d.canonicalUrl,
      indexable: true,
      jsonLdType: 'SoftwareApplication',
      productName: 'Pythos Main Terminal & Study Hub'
    };
    const body = `<main class="prerendered-shell" data-prerendered="true">
<h1>${escapeHtml(d.heading)}</h1>
<p>${escapeHtml(d.lead)}</p>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<nav aria-label="PYTHOS Observatory Sections">${pythosNavHtml}</nav>
<h2>Study Hub</h2>
${d.studyHub.map((s) => `<article><h3>${escapeHtml(s.title)}</h3><p>${escapeHtml(s.detail)}</p></article>`).join('\n')}
<h2>SymPy CAS-Verified Drill Topics</h2>
<ul>${d.drillTopics.map((t) => `<li>${escapeHtml(t)}</li>`).join('\n')}</ul>
<h2>How to Start</h2>
${d.howToStart.map((s) => `<article><h3>${escapeHtml(s.title)}</h3><p>${escapeHtml(s.detail)}</p></article>`).join('\n')}
<p><a href="${escapeHtml(pythosData.appUrl)}">Launch Pythos App</a></p>
</main>`;
    emittedFiles.push(
      writeOutHtml(path.join('pythos', 'terminal', 'index.html'), renderRouteHtml(template, seo, body))
    );
  }

  // /pythos/equations
  {
    const d = pythosData.equations;
    const seo = {
      title: d.seoTitle,
      description: d.seoDescription,
      canonicalUrl: d.canonicalUrl,
      indexable: true,
      jsonLdType: 'SoftwareApplication',
      productName: 'Pythos Equations & SymPy CAS'
    };
    const body = `<main class="prerendered-shell" data-prerendered="true">
<h1>${escapeHtml(d.heading)}</h1>
<p>${escapeHtml(d.lead)}</p>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<nav aria-label="PYTHOS Observatory Sections">${pythosNavHtml}</nav>
${d.capabilities.map((c) => `<article><h2>${escapeHtml(c.title)}</h2><p>${escapeHtml(c.detail)}</p></article>`).join('\n')}
<h2>Subjects, Rendering &amp; Instruments</h2>
<ul>${d.tools.map((t) => `<li>${escapeHtml(t)}</li>`).join('\n')}</ul>
<p><a href="${escapeHtml(pythosData.appUrl)}">Solve in Pythos App</a></p>
</main>`;
    emittedFiles.push(
      writeOutHtml(path.join('pythos', 'equations', 'index.html'), renderRouteHtml(template, seo, body))
    );
  }

  // /pythos/physics-lab
  {
    const d = pythosData.physicsLab;
    const seo = {
      title: d.seoTitle,
      description: d.seoDescription,
      canonicalUrl: d.canonicalUrl,
      indexable: true,
      jsonLdType: 'SoftwareApplication',
      productName: 'Pythos Physics Lab & Sim Lab'
    };
    const body = `<main class="prerendered-shell" data-prerendered="true">
<h1>${escapeHtml(d.heading)}</h1>
<p>${escapeHtml(d.lead)}</p>
<p>${escapeHtml(d.distinctionNote)}</p>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<nav aria-label="PYTHOS Observatory Sections">${pythosNavHtml}</nav>
${d.categories.map((cat) => `<section><h2>${escapeHtml(cat.heading)}</h2><ul>${cat.models.map((m) => `<li><strong>${escapeHtml(m.title)}</strong> (${escapeHtml(m.badge)}) — ${escapeHtml(m.formula)}</li>`).join('\n')}</ul></section>`).join('\n')}
<p><a href="${escapeHtml(pythosData.appUrl)}">Open Sim Lab in Pythos</a></p>
</main>`;
    emittedFiles.push(
      writeOutHtml(path.join('pythos', 'physics-lab', 'index.html'), renderRouteHtml(template, seo, body))
    );
  }

  // /pythos/research
  {
    const d = pythosData.research;
    const seo = {
      title: d.seoTitle,
      description: d.seoDescription,
      canonicalUrl: d.canonicalUrl,
      indexable: true,
      jsonLdType: 'WebPage',
      productName: 'Pythos Research & Education'
    };
    const body = `<main class="prerendered-shell" data-prerendered="true">
<h1>${escapeHtml(d.heading)}</h1>
<p>${escapeHtml(d.lead)}</p>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<nav aria-label="PYTHOS Observatory Sections">${pythosNavHtml}</nav>
${d.missionPillars.map((p) => `<article><h2>${escapeHtml(p.title)}</h2><p>${escapeHtml(p.detail)}</p></article>`).join('\n')}
<p>${escapeHtml(d.educationPricingSummary)}</p>
<p><a href="${escapeHtml(pythosData.educationUrl)}">Visit Pythos for Education</a> · <a href="/blog/free-is-harder-than-it-sounds/">Read Field Note 007 — ${escapeHtml(d.fieldNote.title)}</a></p>
</main>`;
    emittedFiles.push(
      writeOutHtml(path.join('pythos', 'research', 'index.html'), renderRouteHtml(template, seo, body))
    );
  }
}

// 3G. Phase 1E / 1J-C — Web Studio Routes (/web enriched + /services, /web/portfolio, /web/pricing, /web/brief, /web/meet-jon, /web/consultation)
const webStudioNavHtml = [
  '<a href="/web/">Design Floor</a>',
  '<a href="/services/">Capabilities</a>',
  '<a href="/web/portfolio/">Portfolio</a>',
  '<a href="/web/pricing/">Pricing</a>',
  '<a href="/web/brief/">Service Brief</a>',
  '<a href="/web/meet-jon/">Meet Jon</a>',
  '<a href="/web/consultation/">Consultation</a>'
].join(' · ');

// Replace generic /web index.html with rich semantic studio overview
{
  const wsSeo = {
    title: 'LANZAR Web Studio | Websites Worth Remembering.',
    description:
      'Custom-engineered websites, web applications, and brand identities by LANZAR with transparent flat-rate pricing starting at $500.',
    canonicalUrl: 'https://lanzar.me/web/',
    indexable: true,
    jsonLdType: 'ProfessionalService',
    productName: 'LANZAR Web Studio'
  };
  const wsBody = `<main class="prerendered-shell" data-prerendered="true">
<h1>LANZAR Web Studio — Websites Worth Remembering.</h1>
<p>${escapeHtml(webStudio.intro)}</p>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<nav aria-label="Web Studio Sections">${webStudioNavHtml}</nav>
<ul>
${webStudio.capabilities.services.map((s) => `<li><strong>${escapeHtml(s.name)}</strong>${s.priceLabel ? ` (${escapeHtml(s.priceLabel)})` : ''} — ${escapeHtml(s.description)}</li>`).join('\n')}
</ul>
<p><a href="${escapeHtml(webStudio.consultation.calendlyUrl)}">Schedule Free Mission Briefing</a></p>
</main>`;
  writeOutHtml(path.join('web', 'index.html'), renderRouteHtml(template, wsSeo, wsBody));
}

// /services
{
  const cap = webStudio.capabilities;
  const seo = {
    title: cap.seoTitle,
    description: cap.seoDescription,
    canonicalUrl: cap.canonicalUrl,
    indexable: true,
    jsonLdType: 'ProfessionalService',
    productName: 'LANZAR Web Studio Services'
  };
  const cmp = cap.comparison;
  const body = `<main class="prerendered-shell" data-prerendered="true">
<h1>${escapeHtml(cap.heading)}</h1>
<p>${escapeHtml(cap.intro)}</p>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<nav aria-label="Web Studio Sections">${webStudioNavHtml}</nav>
${cap.services
  .map(
    (s) =>
      `<article><h2>${escapeHtml(s.name)}</h2>${s.priceLabel ? `<p><strong>${escapeHtml(s.priceLabel)}</strong></p>` : ''}<p>${escapeHtml(s.description)}</p>${s.checklist ? `<ul>${s.checklist.map((i) => `<li>${escapeHtml(i)}</li>`).join('')}</ul>` : ''}</article>`
  )
  .join('\n')}
<section><h2>${escapeHtml(cmp.heading)}</h2>
<article><h3>${escapeHtml(cmp.standardSite.title)}</h3><p>${escapeHtml(cmp.standardSite.summary)}</p><ul>${cmp.standardSite.points.map((pt) => `<li>${escapeHtml(pt)}</li>`).join('')}</ul></article>
<article><h3>${escapeHtml(cmp.customApp.title)}</h3><p>${escapeHtml(cmp.customApp.summary)}</p><ul>${cmp.customApp.points.map((pt) => `<li>${escapeHtml(pt)}</li>`).join('')}</ul></article>
</section>
<p>${escapeHtml(cap.expandingNote)}</p>
</main>`;
  emittedFiles.push(writeOutHtml(path.join('services', 'index.html'), renderRouteHtml(template, seo, body)));
}

// /web/portfolio
{
  const port = webStudio.portfolio;
  const seo = {
    title: port.seoTitle,
    description: port.seoDescription,
    canonicalUrl: port.canonicalUrl,
    indexable: true,
    jsonLdType: 'CollectionPage',
    productName: 'LANZAR Active Missions Portfolio'
  };
  const body = `<main class="prerendered-shell" data-prerendered="true">
<h1>${escapeHtml(port.heading)}</h1>
${port.watchUsBuild.map((p) => `<p>${escapeHtml(p)}</p>`).join('\n')}
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<nav aria-label="Web Studio Sections">${webStudioNavHtml}</nav>
${port.projects
  .map(
    (p) =>
      `<article><p>${escapeHtml(p.group)}</p><h2>${escapeHtml(p.name)} (${escapeHtml(p.status)})</h2><p>${escapeHtml(p.description)}</p><p><a href="${escapeHtml(p.href)}">${escapeHtml(p.displayUrl)}</a></p></article>`
  )
  .join('\n')}
</main>`;
  emittedFiles.push(
    writeOutHtml(path.join('web', 'portfolio', 'index.html'), renderRouteHtml(template, seo, body))
  );
}

// /web/pricing
{
  const pricing = webStudio.pricing;
  const seo = {
    title: pricing.seoTitle,
    description: pricing.seoDescription,
    canonicalUrl: pricing.canonicalUrl,
    indexable: true,
    jsonLdType: 'ProfessionalService',
    productName: 'LANZAR Web Studio Pricing'
  };
  const body = `<main class="prerendered-shell" data-prerendered="true">
<h1>${escapeHtml(pricing.heading)}</h1>
<p>${escapeHtml(pricing.intro)}</p>
<p><strong>Pricing Transparency:</strong> ${escapeHtml(pricing.pricingNotice)}</p>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<nav aria-label="Web Studio Sections">${webStudioNavHtml}</nav>
<ul>
${pricing.tiers.map((t) => `<li><strong>${escapeHtml(t.name)}</strong>: ${escapeHtml(t.price)} — ${escapeHtml(t.summary)}</li>`).join('\n')}
</ul>
<h2>${escapeHtml(pricing.includedHeading)}</h2>
<ul>${pricing.included.map((i) => `<li>${escapeHtml(i)}</li>`).join('')}</ul>
</main>`;
  emittedFiles.push(
    writeOutHtml(path.join('web', 'pricing', 'index.html'), renderRouteHtml(template, seo, body))
  );
}

// /web/brief
{
  const brief = webStudio.serviceBrief;
  const seo = {
    title: brief.seoTitle,
    description: brief.seoDescription,
    canonicalUrl: brief.canonicalUrl,
    indexable: true,
    jsonLdType: 'Article',
    productName: brief.heading
  };
  const body = `<main class="prerendered-shell" data-prerendered="true">
<p>${escapeHtml(brief.eyebrow)}</p>
<h1>${escapeHtml(brief.heading)}</h1>
<p>${escapeHtml(brief.lead)}</p>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<nav aria-label="Web Studio Sections">${webStudioNavHtml}</nav>
<section><h2>${escapeHtml(brief.briefBuilder.heading)}</h2><p>${escapeHtml(brief.briefBuilder.intro)}</p></section>
${brief.sections
  .map(
    (s) =>
      `<section><h2>${escapeHtml(s.heading)}</h2>${s.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}${s.bullets ? `<ul>${s.bullets.map((b) => `<li><strong>${escapeHtml(b.label)}:</strong> ${escapeHtml(b.text)}</li>`).join('')}</ul>` : ''}</section>`
  )
  .join('\n')}
</main>`;
  emittedFiles.push(
    writeOutHtml(path.join('web', 'brief', 'index.html'), renderRouteHtml(template, seo, body))
  );
}

// /web/meet-jon
{
  const jon = webStudio.meetJon;
  const seo = {
    title: jon.seoTitle,
    description: jon.seoDescription,
    canonicalUrl: jon.canonicalUrl,
    indexable: true,
    jsonLdType: 'WebPage',
    productName: 'Meet Jon — LANZAR'
  };
  const body = `<main class="prerendered-shell" data-prerendered="true">
<h1>${escapeHtml(jon.heading)}</h1>
<p><strong>${escapeHtml(jon.greeting)}</strong></p>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<nav aria-label="Web Studio Sections">${webStudioNavHtml}</nav>
${jon.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('\n')}
<p><strong>${escapeHtml(jon.closing)}</strong> <a href="/about/human/">Read Chapter 09 in Headquarters</a></p>
</main>`;
  emittedFiles.push(
    writeOutHtml(path.join('web', 'meet-jon', 'index.html'), renderRouteHtml(template, seo, body))
  );
}

// /web/consultation
{
  const consult = webStudio.consultation;
  const seo = {
    title: consult.seoTitle,
    description: consult.seoDescription,
    canonicalUrl: consult.canonicalUrl,
    indexable: true,
    jsonLdType: 'ContactPage',
    productName: 'LANZAR Web Studio Consultation'
  };
  const body = `<main class="prerendered-shell" data-prerendered="true">
<h1>${escapeHtml(consult.heading)}</h1>
<p><strong>${escapeHtml(consult.lead)}</strong></p>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<nav aria-label="Web Studio Sections">${webStudioNavHtml}</nav>
${consult.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('\n')}
<h2>What Happens Next</h2>
<ol>${consult.whatHappensNext.map((s) => `<li><strong>${escapeHtml(s.title)}:</strong> ${escapeHtml(s.detail)}</li>`).join('')}</ol>
<ul>
<li><a href="${escapeHtml(consult.calendlyUrl)}">Schedule Your Free Mission Briefing (Calendly)</a></li>
<li><a href="mailto:${escapeHtml(consult.email)}">${escapeHtml(consult.email)}</a></li>
<li><a href="${escapeHtml(consult.phoneHref)}">${escapeHtml(consult.phoneDisplay)}</a></li>
<li><a href="/web/brief/">Open Project Brief Builder</a></li>
</ul>
<ul>${consult.trustPoints.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}</ul>
</main>`;
  emittedFiles.push(
    writeOutHtml(
      path.join('web', 'consultation', 'index.html'),
      renderRouteHtml(template, seo, body)
    )
  );
}

// 3H. Phase 1F / 1J-D — LANZAR ID Complex Routes (/id enriched + 6 sub-routes)
const lanzarIdNavHtml = [
  '<a href="/id/">Identity Atrium</a>',
  '<a href="/id/auth-server/">Auth Server</a>',
  '<a href="/id/developers/">Developers</a>',
  '<a href="/id/pricing/">Pricing</a>',
  '<a href="/id/documentation/">OIDC Docs</a>',
  '<a href="/id/my-account/">My LANZAR</a>',
  '<a href="/id/security/">Security</a>'
].join(' · ');

// Replace generic /id/index.html with rich semantic atrium overview
{
  const idSeo = {
    title: 'LANZAR ID | Multi-Tenant OIDC Authentication Server — LANZAR',
    description:
      'Developer-facing multi-tenant OIDC authentication infrastructure with PKCE S256, RS256 JWKS, TOTP MFA, self-service Developer Console, and commercial tiers starting at $0/mo.',
    canonicalUrl: 'https://lanzar.me/id/',
    indexable: true,
    jsonLdType: 'SoftwareApplication',
    productName: 'LANZAR ID'
  };
  const idBody = `<main class="prerendered-shell" data-prerendered="true">
<h1>LANZAR ID — ${escapeHtml(lanzarId.tagline)}</h1>
<p>${escapeHtml(lanzarId.intro)}</p>
<p><strong>${escapeHtml(lanzarId.pricing.billingBanner)}</strong></p>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<nav aria-label="LANZAR ID Complex Sections">${lanzarIdNavHtml}</nav>
<ul>
${lanzarId.authServer.layerDistinction.map((l) => `<li><strong>${escapeHtml(l.layer)}</strong> (${escapeHtml(l.destination)}) — ${escapeHtml(l.role)}</li>`).join('\n')}
</ul>
<p><a href="${escapeHtml(lanzarId.authServer.primaryAppUrl)}">Open LANZAR ID</a> · <a href="${escapeHtml(lanzarId.documentation.discoveryUrl)}">OIDC Discovery Metadata</a></p>
</main>`;
  writeOutHtml(path.join('id', 'index.html'), renderRouteHtml(template, idSeo, idBody));
}

// /id/auth-server
{
  const d = lanzarId.authServer;
  const seo = {
    title: d.seoTitle,
    description: d.seoDescription,
    canonicalUrl: d.canonicalUrl,
    indexable: true,
    jsonLdType: 'SoftwareApplication',
    productName: 'LANZAR Auth Server'
  };
  const body = `<main class="prerendered-shell" data-prerendered="true">
<h1>${escapeHtml(d.heading)}</h1>
<p>${escapeHtml(d.lead)}</p>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<nav aria-label="LANZAR ID Complex Sections">${lanzarIdNavHtml}</nav>
${d.pillars.map((p) => `<article><h2>${escapeHtml(p.title)}</h2><p>${escapeHtml(p.detail)}</p></article>`).join('\n')}
<h2>Auth Server vs. My LANZAR vs. Developer Console</h2>
<ul>
${d.layerDistinction.map((l) => `<li><strong>${escapeHtml(l.layer)}</strong> (${escapeHtml(l.destination)}) — ${escapeHtml(l.role)}</li>`).join('\n')}
</ul>
<p><a href="${escapeHtml(d.primaryAppUrl)}">Open auth.lanzar.me</a></p>
</main>`;
  emittedFiles.push(
    writeOutHtml(path.join('id', 'auth-server', 'index.html'), renderRouteHtml(template, seo, body))
  );
}

// /id/developers
{
  const d = lanzarId.developers;
  const seo = {
    title: d.seoTitle,
    description: d.seoDescription,
    canonicalUrl: d.canonicalUrl,
    indexable: true,
    jsonLdType: 'WebPage',
    productName: 'LANZAR ID Developer Gateway'
  };
  const body = `<main class="prerendered-shell" data-prerendered="true">
<h1>${escapeHtml(d.heading)}</h1>
<p>${escapeHtml(d.lead)}</p>
<p><strong>Onboarding Status:</strong> ${escapeHtml(d.statusNote)}</p>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<nav aria-label="LANZAR ID Complex Sections">${lanzarIdNavHtml}</nav>
<h2>Live Today vs. Planned</h2>
<h3>Live Today</h3>
<ul>${d.statusBreakdown.operational.map((item) => `<li>${escapeHtml(item)}</li>`).join('\n')}</ul>
<h3>Planned</h3>
<ul>${d.statusBreakdown.planned.map((item) => `<li>${escapeHtml(item)}</li>`).join('\n')}</ul>
<h2>Standard OIDC Integration Flow</h2>
<ol>
${d.steps.map((s) => `<li><strong>${escapeHtml(s.title)}:</strong> ${escapeHtml(s.detail)}</li>`).join('\n')}
</ol>
<h2>Verified Endpoints &amp; Resources</h2>
<ul>
${d.resources.map((r) => `<li><a href="${escapeHtml(r.href)}">${escapeHtml(r.label)}</a> — ${escapeHtml(r.description)}</li>`).join('\n')}
</ul>
</main>`;
  emittedFiles.push(
    writeOutHtml(path.join('id', 'developers', 'index.html'), renderRouteHtml(template, seo, body))
  );
}

// /id/pricing
{
  const d = lanzarId.pricing;
  const seo = {
    title: d.seoTitle,
    description: d.seoDescription,
    canonicalUrl: d.canonicalUrl,
    indexable: true,
    jsonLdType: 'SoftwareApplication',
    productName: 'LANZAR ID Planned Pricing'
  };
  const body = `<main class="prerendered-shell" data-prerendered="true">
<h1>${escapeHtml(d.heading)}</h1>
<p>${escapeHtml(d.intro)}</p>
<p><strong>${escapeHtml(d.billingBanner)}</strong> — ${escapeHtml(d.billingNote)}</p>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<nav aria-label="LANZAR ID Complex Sections">${lanzarIdNavHtml}</nav>
${d.tiers
  .map(
    (t) =>
      `<article><h2>${escapeHtml(t.name)} — ${escapeHtml(t.price)}${escapeHtml(t.cadence)}</h2><ul><li>${escapeHtml(t.apps)}</li><li>${escapeHtml(t.mau)}</li><li>${escapeHtml(t.smsMfa)}</li><li>${escapeHtml(t.customDomain)}</li></ul></article>`
  )
  .join('\n')}
</main>`;
  emittedFiles.push(
    writeOutHtml(path.join('id', 'pricing', 'index.html'), renderRouteHtml(template, seo, body))
  );
}

// /id/documentation
{
  const d = lanzarId.documentation;
  const seo = {
    title: d.seoTitle,
    description: d.seoDescription,
    canonicalUrl: d.canonicalUrl,
    indexable: true,
    jsonLdType: 'WebPage',
    productName: 'LANZAR ID OIDC Documentation'
  };
  const body = `<main class="prerendered-shell" data-prerendered="true">
<h1>${escapeHtml(d.heading)}</h1>
<p>${escapeHtml(d.lead)}</p>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<nav aria-label="LANZAR ID Complex Sections">${lanzarIdNavHtml}</nav>
<h2>Discovery Metadata</h2>
<table>
<thead><tr><th>Field</th><th>Published Value</th></tr></thead>
<tbody>
${d.metadata.map((m) => `<tr><th>${escapeHtml(m.key)}</th><td><code>${escapeHtml(m.value)}</code></td></tr>`).join('\n')}
</tbody>
</table>
<h2>Supported Claims</h2>
<ul>${d.claims.map((c) => `<li><code>${escapeHtml(c)}</code></li>`).join('')}</ul>
<h2>Authorization Code + PKCE S256 Flow</h2>
<ol>${d.flowSteps.map((s) => `<li>${escapeHtml(s)}</li>`).join('\n')}</ol>
<p><strong>JWKS Key Format:</strong> ${escapeHtml(d.jwksNote)}</p>
<h2>Implemented vs. Planned</h2>
<h3>Implemented Today</h3>
<ul>${d.implementationStatus.live.map((item) => `<li>${escapeHtml(item)}</li>`).join('\n')}</ul>
<h3>Planned Capabilities</h3>
<ul>${d.implementationStatus.planned.map((item) => `<li>${escapeHtml(item)}</li>`).join('\n')}</ul>
<p><a href="${escapeHtml(d.discoveryUrl)}">Discovery JSON</a> · <a href="${escapeHtml(d.jwksUrl)}">JWKS Public Keys</a></p>
</main>`;
  emittedFiles.push(
    writeOutHtml(
      path.join('id', 'documentation', 'index.html'),
      renderRouteHtml(template, seo, body)
    )
  );
}

// /id/my-account
{
  const d = lanzarId.myAccount;
  const seo = {
    title: d.seoTitle,
    description: d.seoDescription,
    canonicalUrl: d.canonicalUrl,
    indexable: true,
    jsonLdType: 'WebPage',
    productName: 'My LANZAR Account Hub'
  };
  const body = `<main class="prerendered-shell" data-prerendered="true">
<h1>${escapeHtml(d.heading)}</h1>
<p>${escapeHtml(d.lead)}</p>
<p><strong>Live vs. Pending Activation:</strong> ${escapeHtml(d.plannedNote)}</p>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<nav aria-label="LANZAR ID Complex Sections">${lanzarIdNavHtml}</nav>
${d.features.map((f) => `<article><h2>${escapeHtml(f.title)}</h2><p>${escapeHtml(f.detail)}</p></article>`).join('\n')}
<p><a href="${escapeHtml(d.accountUrl)}">Open My LANZAR Account</a> · <a href="${escapeHtml(d.hubUrl)}">Visit LANZAR ID Hub</a></p>
</main>`;
  emittedFiles.push(
    writeOutHtml(path.join('id', 'my-account', 'index.html'), renderRouteHtml(template, seo, body))
  );
}

// /id/security
{
  const d = lanzarId.security;
  const seo = {
    title: d.seoTitle,
    description: d.seoDescription,
    canonicalUrl: d.canonicalUrl,
    indexable: true,
    jsonLdType: 'WebPage',
    productName: 'LANZAR ID Security & Trust'
  };
  const body = `<main class="prerendered-shell" data-prerendered="true">
<h1>${escapeHtml(d.heading)}</h1>
<p>${escapeHtml(d.lead)}</p>
<p><strong>${escapeHtml(d.disclaimerTitle)}:</strong> ${escapeHtml(d.disclaimer)}</p>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<nav aria-label="LANZAR ID Complex Sections">${lanzarIdNavHtml}</nav>
${d.controls.map((c) => `<article><h2>${escapeHtml(c.title)}</h2><p>${escapeHtml(c.detail)}</p></article>`).join('\n')}
</main>`;
  emittedFiles.push(
    writeOutHtml(path.join('id', 'security', 'index.html'), renderRouteHtml(template, seo, body))
  );
}

// 3I. Phase 1G — Threadline, Operations Center & LANZAR Labs (3 enriched + 9 sub-routes -> 51 total)

// ---- THREADLINE ----
{
  const tl = phase1g.threadline;
  const tlNav = [
    '<a href="/threadline/">Signal Deck</a>',
    '<a href="/threadline/engine/">Engine &amp; Parsers</a>',
    '<a href="/threadline/cases/">.tl Case Files</a>',
    '<a href="/threadline/launch/">Launch</a>'
  ].join(' · ');

  // Enrich /threadline/index.html
  writeOutHtml(
    path.join('threadline', 'index.html'),
    renderRouteHtml(
      template,
      {
        title: 'Threadline | Forensic Chat Timeline Engine — LANZAR',
        description:
          'Local-first communication intelligence platform (v0.3.0) with SQLite WAL, FTS5 search, and portable .tl case files.',
        canonicalUrl: 'https://lanzar.me/threadline/',
        indexable: true,
        jsonLdType: 'SoftwareApplication',
        productName: 'Threadline'
      },
      `<main class="prerendered-shell" data-prerendered="true">
<h1>Threadline — ${escapeHtml(tl.tagline)}</h1>
<p>${escapeHtml(tl.intro)}</p>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<nav aria-label="Threadline Sections">${tlNav}</nav>
<ul>
${tl.engine.parsers.map((p) => `<li><strong>${escapeHtml(p.format)}</strong> — ${escapeHtml(p.detail)}</li>`).join('\n')}
</ul>
<p><a href="${escapeHtml(tl.primaryAppUrl)}">Launch Threadline</a></p>
</main>`
    )
  );

  // /threadline/engine
  {
    const d = tl.engine;
    const seo = {
      title: d.seoTitle,
      description: d.seoDescription,
      canonicalUrl: d.canonicalUrl,
      indexable: true,
      jsonLdType: 'SoftwareApplication',
      productName: 'Threadline Timeline Engine'
    };
    const body = `<main class="prerendered-shell" data-prerendered="true">
<h1>${escapeHtml(d.heading)}</h1>
<p>${escapeHtml(d.lead)}</p>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<nav aria-label="Threadline Sections">${tlNav}</nav>
${d.architecture.map((a) => `<article><h2>${escapeHtml(a.title)}</h2><p>${escapeHtml(a.detail)}</p></article>`).join('\n')}
<h2>Supported Ingestion Formats (v0.3.0)</h2>
${d.parsers.map((p) => `<article><h3>${escapeHtml(p.format)}</h3><p>${escapeHtml(p.detail)}</p></article>`).join('\n')}
<p><a href="${escapeHtml(tl.primaryAppUrl)}">Launch Threadline</a></p>
</main>`;
    emittedFiles.push(
      writeOutHtml(path.join('threadline', 'engine', 'index.html'), renderRouteHtml(template, seo, body))
    );
  }

  // /threadline/cases
  {
    const d = tl.cases;
    const seo = {
      title: d.seoTitle,
      description: d.seoDescription,
      canonicalUrl: d.canonicalUrl,
      indexable: true,
      jsonLdType: 'WebPage',
      productName: 'Threadline Portable .tl Case Files'
    };
    const body = `<main class="prerendered-shell" data-prerendered="true">
<h1>${escapeHtml(d.heading)}</h1>
<p>${escapeHtml(d.lead)}</p>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<nav aria-label="Threadline Sections">${tlNav}</nav>
${d.capabilities.map((c) => `<article><h2>${escapeHtml(c.title)}</h2><p>${escapeHtml(c.detail)}</p></article>`).join('\n')}
<p><a href="${escapeHtml(tl.primaryAppUrl)}">Launch Threadline</a></p>
</main>`;
    emittedFiles.push(
      writeOutHtml(path.join('threadline', 'cases', 'index.html'), renderRouteHtml(template, seo, body))
    );
  }

  // /threadline/launch
  {
    const d = tl.launch;
    const seo = {
      title: d.seoTitle,
      description: d.seoDescription,
      canonicalUrl: d.canonicalUrl,
      indexable: true,
      jsonLdType: 'SoftwareApplication',
      productName: 'Launch Threadline'
    };
    const body = `<main class="prerendered-shell" data-prerendered="true">
<h1>${escapeHtml(d.heading)}</h1>
<p>${escapeHtml(d.lead)}</p>
<p><strong>${escapeHtml(tl.status)}:</strong> ${escapeHtml(d.note)}</p>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<nav aria-label="Threadline Sections">${tlNav}</nav>
${d.principles.map((p) => `<article><h2>${escapeHtml(p.title)}</h2><p>${escapeHtml(p.detail)}</p></article>`).join('\n')}
<p><a href="${escapeHtml(tl.primaryAppUrl)}">Launch Threadline</a></p>
</main>`;
    emittedFiles.push(
      writeOutHtml(path.join('threadline', 'launch', 'index.html'), renderRouteHtml(template, seo, body))
    );
  }
}

// ---- OPERATIONS CENTER (CLIENTS) ----
{
  const ops = phase1g.clients;
  const opsNav = [
    '<a href="/clients/">Operations Center</a>',
    '<a href="/clients/portal/">Client Portal</a>',
    '<a href="/support/">Support Tickets</a>',
    '<a href="/clients/it-plans/">Local IT (HomeNet)</a>'
  ].join(' · ');

  // Enrich /clients/index.html
  writeOutHtml(
    path.join('clients', 'index.html'),
    renderRouteHtml(
      template,
      {
        title: 'Operations Center | Client Portal & Support — LANZAR',
        description:
          'Access the LANZAR Client Portal, guided 5-stage Support Tickets, and standalone Managed IT plans.',
        canonicalUrl: 'https://lanzar.me/clients/',
        indexable: true,
        jsonLdType: 'WebPage',
        productName: 'Operations Center'
      },
      `<main class="prerendered-shell" data-prerendered="true">
<h1>Operations Center — ${escapeHtml(ops.tagline)}</h1>
<p>${escapeHtml(ops.intro)}</p>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<nav aria-label="Operations Center Sections">${opsNav}</nav>
<ul>
${ops.itPlans.plans.map((p) => `<li><strong>${escapeHtml(p.name)}</strong>: ${escapeHtml(p.price)} — ${escapeHtml(p.summary)}</li>`).join('\n')}
</ul>
<p><a href="${escapeHtml(ops.portalUrl)}">Open Client Portal</a> · <a href="${escapeHtml(ops.ticketsUrl)}">Open Support Tickets</a> · <a href="${escapeHtml(ops.itUrl)}">Managed IT</a></p>
</main>`
    )
  );

  // /clients/portal
  {
    const d = ops.portal;
    const seo = {
      title: d.seoTitle,
      description: d.seoDescription,
      canonicalUrl: d.canonicalUrl,
      indexable: true,
      jsonLdType: 'WebPage',
      productName: 'LANZAR Client Portal'
    };
    const body = `<main class="prerendered-shell" data-prerendered="true">
<h1>${escapeHtml(d.heading)}</h1>
<p>${escapeHtml(d.lead)}</p>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<nav aria-label="Operations Center Sections">${opsNav}</nav>
${d.modules.map((m) => `<article><h2>${escapeHtml(m.title)}</h2><p>${escapeHtml(m.detail)}</p></article>`).join('\n')}
<p>${escapeHtml(d.securityNote)}</p>
<p><a href="${escapeHtml(ops.portalUrl)}">Open Client Portal</a></p>
</main>`;
    emittedFiles.push(
      writeOutHtml(path.join('clients', 'portal', 'index.html'), renderRouteHtml(template, seo, body))
    );
  }

  // /support
  {
    const d = ops.support;
    const seo = {
      title: d.seoTitle,
      description: d.seoDescription,
      canonicalUrl: d.canonicalUrl,
      indexable: true,
      jsonLdType: 'WebPage',
      productName: 'LANZAR Support Tickets'
    };
    const body = `<main class="prerendered-shell" data-prerendered="true">
<h1>${escapeHtml(d.heading)}</h1>
<p>${escapeHtml(d.lead)}</p>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<nav aria-label="Operations Center Sections">${opsNav}</nav>
<h2>Supported Service Scopes</h2>
<ul>${d.scopes.map((s) => `<li><strong>${escapeHtml(s.title)}:</strong> ${escapeHtml(s.detail)}</li>`).join('\n')}</ul>
<h2>5-Stage Diagnostic Workflow</h2>
<ol>${d.stages.map((st) => `<li><strong>${escapeHtml(st.title)}:</strong> ${escapeHtml(st.detail)}</li>`).join('\n')}</ol>
<p><a href="${escapeHtml(ops.ticketsUrl)}">Open Support Tickets</a></p>
</main>`;
    emittedFiles.push(
      writeOutHtml(path.join('support', 'index.html'), renderRouteHtml(template, seo, body))
    );
  }

  // /clients/it-plans
  {
    const d = ops.itPlans;
    const seo = {
      title: d.seoTitle,
      description: d.seoDescription,
      canonicalUrl: d.canonicalUrl,
      indexable: true,
      jsonLdType: 'ProfessionalService',
      productName: 'Local IT Support Plans (HomeNet Hudson)'
    };
    const body = `<main class="prerendered-shell" data-prerendered="true">
<h1>${escapeHtml(d.heading)}</h1>
<p>${escapeHtml(d.lead)}</p>
<p><strong>Standalone Local IT — HomeNet Hudson:</strong> ${escapeHtml(d.homenetNote)}</p>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<nav aria-label="Operations Center Sections">${opsNav}</nav>
${d.plans.map((p) => `<article><h2>${escapeHtml(p.name)} — ${escapeHtml(p.price)}</h2><p>${escapeHtml(p.summary)}</p></article>`).join('\n')}
<p><a href="${escapeHtml(ops.itPricingUrl)}">View Full IT Pricing</a> · <a href="${escapeHtml(ops.itCalendlyUrl)}">Book IT Consultation</a></p>
</main>`;
    emittedFiles.push(
      writeOutHtml(path.join('clients', 'it-plans', 'index.html'), renderRouteHtml(template, seo, body))
    );
  }
}

// ---- LANZAR LABS ----
{
  const labs = phase1g.labs;
  const labsNav = [
    '<a href="/labs/">R&amp;D Workshop</a>',
    '<a href="/labs/ai/">LANZAR AI</a>',
    '<a href="/labs/thermopredict/">ThermoPredict</a>',
    '<a href="/coffee/">Coffee Police Precinct</a>'
  ].join(' · ');

  // Enrich /labs/index.html
  writeOutHtml(
    path.join('labs', 'index.html'),
    renderRouteHtml(
      template,
      {
        title: 'LANZAR Labs | AI Workbench, Research & Prototypes — LANZAR',
        description:
          'Explore LANZAR Labs: LANZAR AI dual-persona workbench, ThermoPredict (WPI collaboration), and experimental prototypes.',
        canonicalUrl: 'https://lanzar.me/labs/',
        indexable: true,
        jsonLdType: 'SoftwareApplication',
        productName: 'LANZAR Labs'
      },
      `<main class="prerendered-shell" data-prerendered="true">
<h1>LANZAR Labs — ${escapeHtml(labs.tagline)}</h1>
<p>${escapeHtml(labs.intro)}</p>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<nav aria-label="LANZAR Labs Sections">${labsNav}</nav>
<p><a href="${escapeHtml(labs.ai.appUrl)}">Launch LANZAR AI</a> · <a href="${escapeHtml(labs.thermopredict.appUrl)}">Visit ThermoPredict</a> · <a href="/coffee/">Visit Coffee Police Precinct</a></p>
</main>`
    )
  );

  // /labs/ai
  {
    const d = labs.ai;
    const seo = {
      title: d.seoTitle,
      description: d.seoDescription,
      canonicalUrl: d.canonicalUrl,
      indexable: true,
      jsonLdType: 'SoftwareApplication',
      productName: 'LANZAR AI'
    };
    const body = `<main class="prerendered-shell" data-prerendered="true">
<h1>${escapeHtml(d.heading)}</h1>
<p><strong>${escapeHtml(d.tagline)}</strong> — ${escapeHtml(d.lead)}</p>
<p><em>“${escapeHtml(d.axiom)}”</em></p>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<nav aria-label="LANZAR Labs Sections">${labsNav}</nav>
<h2>Dual-Persona Cognitive Architecture</h2>
${d.personas.map((p) => `<article><h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.style)} (${escapeHtml(p.loop)})</p></article>`).join('\n')}
<h2>3-Tier Memory &amp; Adaptation</h2>
<ul>${d.memoryTiers.map((m) => `<li><strong>${escapeHtml(m.title)}:</strong> ${escapeHtml(m.detail)}</li>`).join('\n')}</ul>
<h2>8 Canonical Engineering Instruments</h2>
<ul>${d.instruments.map((i) => `<li>${escapeHtml(i)}</li>`).join('')}</ul>
<p><a href="${escapeHtml(d.appUrl)}">Launch LANZAR AI</a></p>
</main>`;
    emittedFiles.push(
      writeOutHtml(path.join('labs', 'ai', 'index.html'), renderRouteHtml(template, seo, body))
    );
  }

  // /labs/thermopredict
  {
    const d = labs.thermopredict;
    const seo = {
      title: d.seoTitle,
      description: d.seoDescription,
      canonicalUrl: d.canonicalUrl,
      indexable: true,
      jsonLdType: 'WebPage',
      productName: 'ThermoPredict'
    };
    const body = `<main class="prerendered-shell" data-prerendered="true">
<h1>${escapeHtml(d.heading)}</h1>
<p><strong>Status: ${escapeHtml(d.status)}</strong></p>
<p>${escapeHtml(d.lead)}</p>
<p>${escapeHtml(d.attributionNotice)}</p>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<nav aria-label="LANZAR Labs Sections">${labsNav}</nav>
<p><a href="${escapeHtml(d.appUrl)}">Visit ThermoPredict (WPI)</a></p>
</main>`;
    emittedFiles.push(
      writeOutHtml(
        path.join('labs', 'thermopredict', 'index.html'),
        renderRouteHtml(template, seo, body)
      )
    );
  }
}

// ---- COFFEE POLICE PRECINCT (STIR MY COFFEE™) ----
{
  const coffee = phase1g.coffee;
  const coffeeNav = [
    '<a href="/coffee/">Patrol Precinct</a>',
    '<a href="/coffee/patrol-map/">Patrol Map</a>',
    '<a href="/coffee/coffeenomics/">Coffeenomics</a>',
    '<a href="/coffee/rankings/">Patrol Rankings</a>'
  ].join(' · ');

  // Enrich /coffee/index.html
  writeOutHtml(
    path.join('coffee', 'index.html'),
    renderRouteHtml(
      template,
      {
        title: 'Coffee Police Precinct | Stir My Coffee™ — LANZAR',
        description:
          'Enter the Stir My Coffee™ Coffee Police Precinct with Coffee Cop to explore the nationwide Patrol Map, Coffeenomics, and Patrol Rankings across 19,000+ shops.',
        canonicalUrl: 'https://lanzar.me/coffee/',
        indexable: true,
        jsonLdType: 'SoftwareApplication',
        productName: 'Stir My Coffee™'
      },
      `<main class="prerendered-shell" data-prerendered="true">
<h1>Stir My Coffee™ — Coffee Police Precinct</h1>
<p><strong>${escapeHtml(coffee.tagline)}</strong> — ${escapeHtml(coffee.intro)}</p>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<nav aria-label="Coffee Police Precinct Sections">${coffeeNav}</nav>
<ul>
<li><strong>Patrol Map</strong> — 19,000+ nationwide coffee shop locations, no account required.</li>
<li><strong>Coffeenomics</strong> — Community-powered Patrol Records &amp; accountability data.</li>
<li><strong>Patrol Rankings</strong> — Penguin Patrol &amp; Coffee Scout ranks + April 2026 QCC feature.</li>
</ul>
<p><a href="${escapeHtml(coffee.appUrl)}">Explore Stir My Coffee™</a> · <a href="${escapeHtml(coffee.mapUrl)}">Open Live Patrol Map</a> · <a href="${escapeHtml(coffee.recognitionUrl)}">QCC Feature Article</a></p>
</main>`
    )
  );

  // /coffee/patrol-map
  {
    const d = coffee.patrolMap;
    const seo = {
      title: d.seoTitle,
      description: d.seoDescription,
      canonicalUrl: d.canonicalUrl,
      indexable: true,
      jsonLdType: 'SoftwareApplication',
      productName: 'Stir My Coffee™ Patrol Map'
    };
    const body = `<main class="prerendered-shell" data-prerendered="true">
<h1>${escapeHtml(d.heading)}</h1>
<p><strong>${escapeHtml(coffee.tagline)}</strong> — ${escapeHtml(d.lead)}</p>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<nav aria-label="Coffee Police Precinct Sections">${coffeeNav}</nav>
${d.highlights.map((h) => `<article><h2>${escapeHtml(h.title)}</h2><p>${escapeHtml(h.detail)}</p></article>`).join('\n')}
<p><a href="${escapeHtml(coffee.mapUrl)}">Open Live Patrol Map</a> · <a href="${escapeHtml(coffee.appUrl)}">Explore Stir My Coffee™</a></p>
</main>`;
    emittedFiles.push(
      writeOutHtml(
        path.join('coffee', 'patrol-map', 'index.html'),
        renderRouteHtml(template, seo, body)
      )
    );
  }

  // /coffee/coffeenomics
  {
    const d = coffee.coffeenomics;
    const seo = {
      title: d.seoTitle,
      description: d.seoDescription,
      canonicalUrl: d.canonicalUrl,
      indexable: true,
      jsonLdType: 'WebPage',
      productName: 'Stir My Coffee™ Coffeenomics'
    };
    const body = `<main class="prerendered-shell" data-prerendered="true">
<h1>${escapeHtml(d.heading)}</h1>
<p>${escapeHtml(d.lead)}</p>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<nav aria-label="Coffee Police Precinct Sections">${coffeeNav}</nav>
${d.pillars.map((p) => `<article><h2>${escapeHtml(p.title)}</h2><p>${escapeHtml(p.detail)}</p></article>`).join('\n')}
<p><a href="${escapeHtml(coffee.coffeenomicsUrl)}">Open Coffeenomics</a> · <a href="${escapeHtml(coffee.myRecordUrl)}">Open My Record</a></p>
</main>`;
    emittedFiles.push(
      writeOutHtml(
        path.join('coffee', 'coffeenomics', 'index.html'),
        renderRouteHtml(template, seo, body)
      )
    );
  }

  // /coffee/rankings
  {
    const d = coffee.rankings;
    const seo = {
      title: d.seoTitle,
      description: d.seoDescription,
      canonicalUrl: d.canonicalUrl,
      indexable: true,
      jsonLdType: 'WebPage',
      productName: 'Stir My Coffee™ Patrol Rankings'
    };
    const body = `<main class="prerendered-shell" data-prerendered="true">
<h1>${escapeHtml(d.heading)}</h1>
<p>${escapeHtml(d.lead)}</p>
<nav aria-label="LANZAR Ecosystem">${navHtml}</nav>
<nav aria-label="Coffee Police Precinct Sections">${coffeeNav}</nav>
${d.highlights.map((h) => `<article><h2>${escapeHtml(h.title)}</h2><p>${escapeHtml(h.detail)}</p></article>`).join('\n')}
<p><a href="${escapeHtml(coffee.rankingsUrl)}">View Patrol Rankings</a> · <a href="${escapeHtml(coffee.recognitionUrl)}">QCC Feature Article</a></p>
</main>`;
    emittedFiles.push(
      writeOutHtml(
        path.join('coffee', 'rankings', 'index.html'),
        renderRouteHtml(template, seo, body)
      )
    );
  }
}

// =====================================
// 4. Staging-Only Indexing Protection (dist/_headers)
// =====================================
// Emits X-Robots-Tag: noindex, nofollow ONLY on the isolated staging Netlify project.
// Production (build-me-app / lanzar.me) and local builds NEVER receive noindex headers.

const isStagingBuild =
  process.env.SITE_ID === '0e8b26f0-de07-4698-adf7-d7f48b038daa' ||
  process.env.SITE_NAME === 'lanzar-mothership-preview' ||
  String(process.env.URL || '').includes('lanzar-mothership-preview') ||
  String(process.env.DEPLOY_PRIME_URL || '').includes('lanzar-mothership-preview');

if (isStagingBuild) {
  fs.writeFileSync(
    path.join(DIST_DIR, '_headers'),
    '/*\n  X-Robots-Tag: noindex, nofollow\n',
    'utf8'
  );
  console.log('[StagingGuard] Emitted staging-only dist/_headers (X-Robots-Tag: noindex, nofollow).');
}

// =====================================
// 5. Post-Emit Zero-Leak Audit (HTML + Client JS Bundles)
// =====================================

const FORBIDDEN_PATTERNS = [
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
const leaks = [];
for (const file of emittedFiles) {
  const html = fs.readFileSync(file, 'utf8');
  for (const pat of FORBIDDEN_PATTERNS) {
    if (pat.regex.test(html)) {
      leaks.push(`${path.relative(DIST_DIR, file)} contains forbidden unreleased term "${pat.label}"`);
    }
  }
}

const jsAssetsDir = path.join(DIST_DIR, 'assets');
let scannedJsCount = 0;
if (fs.existsSync(jsAssetsDir)) {
  for (const f of fs.readdirSync(jsAssetsDir)) {
    if (!f.endsWith('.js')) continue;
    scannedJsCount++;
    const js = fs.readFileSync(path.join(jsAssetsDir, f), 'utf8');
    for (const pat of FORBIDDEN_PATTERNS) {
      if (pat.regex.test(js)) {
        leaks.push(`assets/${f} (client JS bundle) contains forbidden unreleased term "${pat.label}"`);
      }
    }
  }
}

if (leaks.length > 0) {
  console.error('\n[LeakAudit] Build FAILED — hidden/development products leaked into public HTML or client JS:');
  for (const leak of leaks) {
    console.error(`  - ${leak}`);
  }
  process.exit(1);
}

console.log(
  `[Prerender] Emitted ${emittedFiles.length} static SEO routes & scanned ${scannedJsCount} client JS bundles — zero leaks.`
);
