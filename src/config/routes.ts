/*
    routes.ts

    Bidirectional route resolver driven by LANZAR's Product Registry plus
    all Phase 1D HQ deep-link routes (/hq, /about/, /about/:slug, /blog,
    /blog/:slug, /contact, /privacy, /terms).

    Responsibilities

    - Map every public route to (level, buildingId, initialStationId, hqReader, seo)
    - Handle retired product routes gracefully without hard 404s
    - Provide canonical URL and World <-> URL conversion helpers
*/

import {
  getProductByRoute,
  getPublicProducts,
  type ProductEntry,
  type ProductJsonLdType
} from './products';
import type { ExplorationLevel } from './buildings';
import { getStoryChapterBySlug } from '../data/hqStoryChapters';
import { getFieldNoteBySlug } from '../data/hqFieldNotes';
import { HQ_POLICIES } from '../data/hqPolicies';
import type { HqReaderState } from '../components/world/HqReaderModal';
import type { PythosReaderState } from '../components/world/PythosReaderModal';
import { PYTHOS_DATA } from '../data/pythosData';
import type { WebStudioReaderState } from '../components/world/WebStudioReaderModal';
import { WEB_STUDIO_DATA } from '../data/webStudioData';
import type { LanzarIdReaderState } from '../components/world/LanzarIdReaderModal';
import { LANZAR_ID_DATA } from '../data/lanzarIdData';
import type { FacilityReaderState } from '../components/world/FacilityReaderModal';
import { PHASE1G_DATA } from '../data/phase1gFacilitiesData';

// =====================================
// Types
// =====================================

export type RouteJsonLdType =
  | ProductJsonLdType
  | 'Article'
  | 'ContactPage'
  | 'CollectionPage';

export interface ResolvedRouteSeo {
  title: string;
  description: string;
  canonicalUrl: string;
  indexable: boolean;
  jsonLdType: RouteJsonLdType;
  productName?: string;
}

export interface WorldRouteMatch {
  pathname: string;
  level: ExplorationLevel;
  buildingId: string | null;
  initialStationId?: string | null;
  hqReader: HqReaderState | null;
  pythosReader: PythosReaderState | null;
  webStudioReader: WebStudioReaderState | null;
  lanzarIdReader: LanzarIdReaderState | null;
  facilityReader: FacilityReaderState | null;
  product: ProductEntry | null;
  retiredProduct: ProductEntry | null;
  seo: ResolvedRouteSeo;
}

// =====================================
// Default World Overview SEO
// =====================================

export const WORLD_HOME_SEO: ResolvedRouteSeo = {
  title: 'LANZAR | Launch Bigger.',
  description:
    'LANZAR builds bespoke websites, engineered software, AI tools, and digital systems inside an interactive Atomic Age world.',
  canonicalUrl: 'https://lanzar.me/',
  indexable: true,
  jsonLdType: 'Organization'
};

// =====================================
// Helpers
// =====================================

export function normalizePathname(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  return pathname.replace(/\/+$/, '') || '/';
}

/**
 * Resolves the current browser pathname (+ optional ?focus=<id> query)
 * into a 3-level exploration state, optional HQ reader state, and SEO metadata.
 */
export function resolveWorldRoute(pathname: string, search: string = ''): WorldRouteMatch {
  const normalized = normalizePathname(pathname);
  const params = new URLSearchParams(search);
  const focusId = params.get('focus');

  if (normalized === '/') {
    if (focusId) {
      return {
        pathname: normalized,
        level: 'exterior',
        buildingId: focusId,
        hqReader: null,
      pythosReader: null,
        webStudioReader: null,
        lanzarIdReader: null,
        facilityReader: null,
        product: null,
        retiredProduct: null,
        seo: WORLD_HOME_SEO
      };
    }
    return {
      pathname: '/',
      level: 'world',
      buildingId: null,
      hqReader: null,
      pythosReader: null,
      webStudioReader: null,
      lanzarIdReader: null,
        facilityReader: null,
      product: null,
      retiredProduct: null,
      seo: WORLD_HOME_SEO
    };
  }

  // =====================================
  // Phase 1J-B — PYTHOS Observatory Routes
  // =====================================

  if (normalized === '/pythos/terminal') {
    const d = PYTHOS_DATA.terminal;
    return {
      pathname: d.route,
      level: 'interior',
      buildingId: 'pythos',
      initialStationId: 'main-terminal',
      hqReader: null,
      pythosReader: { mode: 'terminal' },
      webStudioReader: null,
      lanzarIdReader: null,
      facilityReader: null,
      product: null,
      retiredProduct: null,
      seo: {
        title: d.seoTitle,
        description: d.seoDescription,
        canonicalUrl: d.canonicalUrl,
        indexable: true,
        jsonLdType: 'SoftwareApplication',
        productName: 'Pythos Main Terminal & Study Hub'
      }
    };
  }

  if (normalized === '/pythos/equations') {
    const d = PYTHOS_DATA.equations;
    return {
      pathname: d.route,
      level: 'interior',
      buildingId: 'pythos',
      initialStationId: 'equation-display',
      hqReader: null,
      pythosReader: { mode: 'equations' },
      webStudioReader: null,
      lanzarIdReader: null,
      facilityReader: null,
      product: null,
      retiredProduct: null,
      seo: {
        title: d.seoTitle,
        description: d.seoDescription,
        canonicalUrl: d.canonicalUrl,
        indexable: true,
        jsonLdType: 'SoftwareApplication',
        productName: 'Pythos Equations & SymPy CAS'
      }
    };
  }

  if (normalized === '/pythos/physics-lab') {
    const d = PYTHOS_DATA.physicsLab;
    return {
      pathname: d.route,
      level: 'interior',
      buildingId: 'pythos',
      initialStationId: 'physics-station',
      hqReader: null,
      pythosReader: { mode: 'physics-lab' },
      webStudioReader: null,
      lanzarIdReader: null,
      facilityReader: null,
      product: null,
      retiredProduct: null,
      seo: {
        title: d.seoTitle,
        description: d.seoDescription,
        canonicalUrl: d.canonicalUrl,
        indexable: true,
        jsonLdType: 'SoftwareApplication',
        productName: 'Pythos Physics Lab & Sim Lab'
      }
    };
  }

  if (normalized === '/pythos/research') {
    const d = PYTHOS_DATA.research;
    return {
      pathname: d.route,
      level: 'interior',
      buildingId: 'pythos',
      initialStationId: 'research-desk',
      hqReader: null,
      pythosReader: { mode: 'research' },
      webStudioReader: null,
      lanzarIdReader: null,
      facilityReader: null,
      product: null,
      retiredProduct: null,
      seo: {
        title: d.seoTitle,
        description: d.seoDescription,
        canonicalUrl: d.canonicalUrl,
        indexable: true,
        jsonLdType: 'WebPage',
        productName: 'Pythos Research & Education'
      }
    };
  }

  // =====================================
  // Phase 1D — LANZAR Headquarters Routes
  // =====================================

  if (normalized === '/hq') {
    const product = getProductByRoute('/hq');
    return {
      pathname: '/hq',
      level: 'interior',
      buildingId: 'hq',
      initialStationId: null,
      hqReader: null,
      pythosReader: null,
      webStudioReader: null,
      lanzarIdReader: null,
        facilityReader: null,
      product,
      retiredProduct: null,
      seo: {
        title: product?.seo.title ?? 'LANZAR Headquarters | Story, Field Notes & Mission',
        description:
          product?.seo.description ??
          'Enter LANZAR Headquarters to explore our 10-chapter story, 7 Field Notes essays, contact desk, and company policies.',
        canonicalUrl: 'https://lanzar.me/hq/',
        indexable: true,
        jsonLdType: 'Organization',
        productName: 'LANZAR Headquarters'
      }
    };
  }

  if (normalized === '/about' || normalized.startsWith('/about/')) {
    const slug = normalized === '/about' ? 'future' : normalized.slice('/about/'.length);
    const chapter = getStoryChapterBySlug(slug);
    const isRootAbout = normalized === '/about';
    const activeSlug = chapter?.slug ?? 'future';
    return {
      pathname: isRootAbout ? '/about/' : `/about/${activeSlug}`,
      level: 'interior',
      buildingId: 'hq',
      initialStationId: 'story-archive',
      hqReader: { mode: 'story', slug: activeSlug },
      pythosReader: null,
      webStudioReader: null,
      lanzarIdReader: null,
        facilityReader: null,
      product: null,
      retiredProduct: null,
      seo: {
        title: isRootAbout
          ? 'About LANZAR | The Future They Imagined'
          : `${chapter?.title ?? 'The Future They Imagined'} | About LANZAR`,
        description: isRootAbout
          ? 'Read all 10 chapters of The Future They Imagined — the story behind LANZAR, our Atomic Age vision, and the veteran-owned company building tomorrow.'
          : chapter?.summary ??
            'Explore all 10 chapters of The Future They Imagined inside LANZAR Headquarters.',
        canonicalUrl: isRootAbout
          ? 'https://lanzar.me/about/'
          : chapter?.canonicalUrl ?? 'https://lanzar.me/about/',
        indexable: true,
        jsonLdType: 'CollectionPage',
        productName: chapter?.title ?? 'About LANZAR'
      }
    };
  }

  if (normalized === '/blog' || normalized === '/blog.html') {
    return {
      pathname: '/blog',
      level: 'interior',
      buildingId: 'hq',
      initialStationId: 'mission-log',
      hqReader: { mode: 'blog', slug: null },
      pythosReader: null,
      webStudioReader: null,
      lanzarIdReader: null,
        facilityReader: null,
      product: null,
      retiredProduct: null,
      seo: {
        title: 'LANZAR Field Notes | Mission Log (Transmissions 001–007)',
        description:
          'All seven LANZAR Field Notes essays on building software, AI guardrails, identity infrastructure, and optimistic engineering.',
        canonicalUrl: 'https://lanzar.me/blog/',
        indexable: true,
        jsonLdType: 'CollectionPage',
        productName: 'LANZAR Field Notes'
      }
    };
  }

  if (normalized.startsWith('/blog/')) {
    const rawSlug = normalized.slice('/blog/'.length);
    const note = getFieldNoteBySlug(rawSlug);
    if (note) {
      return {
        pathname: note.route,
        level: 'interior',
        buildingId: 'hq',
        initialStationId: 'mission-log',
        hqReader: { mode: 'blog', slug: note.slug },
      pythosReader: null,
        webStudioReader: null,
        lanzarIdReader: null,
        facilityReader: null,
        product: null,
        retiredProduct: null,
        seo: {
          title: note.seoTitle,
          description: note.description,
          canonicalUrl: note.canonicalUrl,
          indexable: true,
          jsonLdType: 'Article',
          productName: note.title
        }
      };
    }
    return {
      pathname: '/blog',
      level: 'interior',
      buildingId: 'hq',
      initialStationId: 'mission-log',
      hqReader: { mode: 'blog', slug: null },
      pythosReader: null,
      webStudioReader: null,
      lanzarIdReader: null,
        facilityReader: null,
      product: null,
      retiredProduct: null,
      seo: {
        title: 'LANZAR Field Notes | Mission Log',
        description: 'Explore all seven LANZAR Field Notes essays.',
        canonicalUrl: 'https://lanzar.me/blog/',
        indexable: true,
        jsonLdType: 'CollectionPage'
      }
    };
  }

  if (normalized === '/contact') {
    return {
      pathname: '/contact',
      level: 'interior',
      buildingId: 'hq',
      initialStationId: 'transmission-desk',
      hqReader: { mode: 'contact' },
      pythosReader: null,
      webStudioReader: null,
      lanzarIdReader: null,
        facilityReader: null,
      product: null,
      retiredProduct: null,
      seo: {
        title: 'Contact LANZAR | Transmission Desk',
        description:
          'Contact Jon Scott directly at jon@lanzar.me or (508) 571-8819, or book a consultation briefing.',
        canonicalUrl: 'https://lanzar.me/contact/',
        indexable: true,
        jsonLdType: 'ContactPage',
        productName: 'Contact LANZAR'
      }
    };
  }

  if (normalized === '/privacy') {
    const p = HQ_POLICIES.privacy;
    return {
      pathname: '/privacy',
      level: 'interior',
      buildingId: 'hq',
      initialStationId: 'compliance-terminal',
      hqReader: { mode: 'privacy' },
      pythosReader: null,
      webStudioReader: null,
      lanzarIdReader: null,
        facilityReader: null,
      product: null,
      retiredProduct: null,
      seo: {
        title: p.seoTitle,
        description: p.description,
        canonicalUrl: p.canonicalUrl,
        indexable: true,
        jsonLdType: 'WebPage',
        productName: p.title
      }
    };
  }

  if (normalized === '/terms') {
    const t = HQ_POLICIES.terms;
    return {
      pathname: '/terms',
      level: 'interior',
      buildingId: 'hq',
      initialStationId: 'compliance-terminal',
      hqReader: { mode: 'terms' },
      pythosReader: null,
      webStudioReader: null,
      lanzarIdReader: null,
        facilityReader: null,
      product: null,
      retiredProduct: null,
      seo: {
        title: t.seoTitle,
        description: t.description,
        canonicalUrl: t.canonicalUrl,
        indexable: true,
        jsonLdType: 'WebPage',
        productName: t.title
      }
    };
  }

  // =====================================
  // Phase 1E — LANZAR Web Studio Routes
  // =====================================

  if (normalized === '/web') {
    const product = getProductByRoute('/web');
    return {
      pathname: '/web',
      level: 'interior',
      buildingId: 'web-studio',
      initialStationId: null,
      hqReader: null,
      pythosReader: null,
      webStudioReader: null,
      lanzarIdReader: null,
        facilityReader: null,
      product,
      retiredProduct: null,
      seo: {
        title: product?.seo.title ?? 'LANZAR Web Studio | Websites Worth Remembering.',
        description:
          product?.seo.description ??
          'Custom-engineered websites, web applications, and brand identities by LANZAR starting at $500.',
        canonicalUrl: 'https://lanzar.me/web/',
        indexable: true,
        jsonLdType: 'ProfessionalService',
        productName: 'LANZAR Web Studio'
      }
    };
  }

  if (normalized === '/services' || normalized === '/web/capabilities') {
    const cap = WEB_STUDIO_DATA.capabilities;
    return {
      pathname: '/services',
      level: 'interior',
      buildingId: 'web-studio',
      initialStationId: 'capabilities-wall',
      hqReader: null,
      pythosReader: null,
      webStudioReader: { mode: 'capabilities' },
      lanzarIdReader: null,
        facilityReader: null,
      product: null,
      retiredProduct: null,
      seo: {
        title: cap.seoTitle,
        description: cap.seoDescription,
        canonicalUrl: cap.canonicalUrl,
        indexable: true,
        jsonLdType: 'ProfessionalService',
        productName: 'LANZAR Web Studio Services'
      }
    };
  }

  if (normalized === '/web/portfolio') {
    const port = WEB_STUDIO_DATA.portfolio;
    return {
      pathname: '/web/portfolio',
      level: 'interior',
      buildingId: 'web-studio',
      initialStationId: 'portfolio-gallery',
      hqReader: null,
      pythosReader: null,
      webStudioReader: { mode: 'portfolio' },
      lanzarIdReader: null,
        facilityReader: null,
      product: null,
      retiredProduct: null,
      seo: {
        title: port.seoTitle,
        description: port.seoDescription,
        canonicalUrl: port.canonicalUrl,
        indexable: true,
        jsonLdType: 'CollectionPage',
        productName: 'LANZAR Active Missions Portfolio'
      }
    };
  }

  if (normalized === '/web/pricing') {
    const pricing = WEB_STUDIO_DATA.pricing;
    return {
      pathname: '/web/pricing',
      level: 'interior',
      buildingId: 'web-studio',
      initialStationId: 'pricing-console',
      hqReader: null,
      pythosReader: null,
      webStudioReader: { mode: 'pricing' },
      lanzarIdReader: null,
        facilityReader: null,
      product: null,
      retiredProduct: null,
      seo: {
        title: pricing.seoTitle,
        description: pricing.seoDescription,
        canonicalUrl: pricing.canonicalUrl,
        indexable: true,
        jsonLdType: 'ProfessionalService',
        productName: 'LANZAR Web Studio Pricing'
      }
    };
  }

  if (normalized === '/web/brief') {
    const brief = WEB_STUDIO_DATA.serviceBrief;
    return {
      pathname: '/web/brief',
      level: 'interior',
      buildingId: 'web-studio',
      initialStationId: 'service-brief-desk',
      hqReader: null,
      pythosReader: null,
      webStudioReader: { mode: 'brief' },
      lanzarIdReader: null,
        facilityReader: null,
      product: null,
      retiredProduct: null,
      seo: {
        title: brief.seoTitle,
        description: brief.seoDescription,
        canonicalUrl: brief.canonicalUrl,
        indexable: true,
        jsonLdType: 'Article',
        productName: brief.heading
      }
    };
  }

  if (normalized === '/web/meet-jon') {
    const jon = WEB_STUDIO_DATA.meetJon;
    return {
      pathname: '/web/meet-jon',
      level: 'interior',
      buildingId: 'web-studio',
      initialStationId: 'meet-jon-bench',
      hqReader: null,
      pythosReader: null,
      webStudioReader: { mode: 'meet-jon' },
      lanzarIdReader: null,
        facilityReader: null,
      product: null,
      retiredProduct: null,
      seo: {
        title: jon.seoTitle,
        description: jon.seoDescription,
        canonicalUrl: jon.canonicalUrl,
        indexable: true,
        jsonLdType: 'WebPage',
        productName: 'Meet Jon — LANZAR'
      }
    };
  }

  if (normalized === '/web/consultation') {
    const consult = WEB_STUDIO_DATA.consultation;
    return {
      pathname: '/web/consultation',
      level: 'interior',
      buildingId: 'web-studio',
      initialStationId: 'consultation-terminal',
      hqReader: null,
      pythosReader: null,
      webStudioReader: { mode: 'consultation' },
      lanzarIdReader: null,
        facilityReader: null,
      product: null,
      retiredProduct: null,
      seo: {
        title: consult.seoTitle,
        description: consult.seoDescription,
        canonicalUrl: consult.canonicalUrl,
        indexable: true,
        jsonLdType: 'ContactPage',
        productName: 'LANZAR Web Studio Consultation'
      }
    };
  }

  // =====================================
  // Phase 1F — LANZAR ID Complex Routes
  // =====================================

  if (normalized === '/id') {
    const product = getProductByRoute('/id');
    return {
      pathname: '/id',
      level: 'interior',
      buildingId: 'lanzar-id',
      initialStationId: null,
      hqReader: null,
      pythosReader: null,
      webStudioReader: null,
      lanzarIdReader: null,
        facilityReader: null,
      product,
      retiredProduct: null,
      seo: {
        title: product?.seo.title ?? 'LANZAR ID | Multi-Tenant OIDC Authentication Server — LANZAR',
        description:
          product?.seo.description ??
          'Developer-facing multi-tenant OIDC authentication infrastructure with PKCE S256, RS256 JWKS, TOTP MFA, self-service Developer Console, and live commercial tiers starting at $0/mo.',
        canonicalUrl: 'https://lanzar.me/id/',
        indexable: true,
        jsonLdType: 'SoftwareApplication',
        productName: 'LANZAR ID'
      }
    };
  }

  if (normalized === '/id/auth-server') {
    const d = LANZAR_ID_DATA.authServer;
    return {
      pathname: '/id/auth-server',
      level: 'interior',
      buildingId: 'lanzar-id',
      initialStationId: 'auth-server-central',
      hqReader: null,
      pythosReader: null,
      webStudioReader: null,
      lanzarIdReader: { mode: 'auth-server' },
      facilityReader: null,
      product: null,
      retiredProduct: null,
      seo: {
        title: d.seoTitle,
        description: d.seoDescription,
        canonicalUrl: d.canonicalUrl,
        indexable: true,
        jsonLdType: 'SoftwareApplication',
        productName: 'LANZAR Auth Server'
      }
    };
  }

  if (normalized === '/id/developers') {
    const d = LANZAR_ID_DATA.developers;
    return {
      pathname: '/id/developers',
      level: 'interior',
      buildingId: 'lanzar-id',
      initialStationId: 'developer-gateway',
      hqReader: null,
      pythosReader: null,
      webStudioReader: null,
      lanzarIdReader: { mode: 'developers' },
      facilityReader: null,
      product: null,
      retiredProduct: null,
      seo: {
        title: d.seoTitle,
        description: d.seoDescription,
        canonicalUrl: d.canonicalUrl,
        indexable: true,
        jsonLdType: 'WebPage',
        productName: 'LANZAR ID Developer Gateway'
      }
    };
  }

  if (normalized === '/id/pricing') {
    const d = LANZAR_ID_DATA.pricing;
    return {
      pathname: '/id/pricing',
      level: 'interior',
      buildingId: 'lanzar-id',
      initialStationId: 'identity-plans',
      hqReader: null,
      pythosReader: null,
      webStudioReader: null,
      lanzarIdReader: { mode: 'pricing' },
      facilityReader: null,
      product: null,
      retiredProduct: null,
      seo: {
        title: d.seoTitle,
        description: d.seoDescription,
        canonicalUrl: d.canonicalUrl,
        indexable: true,
        jsonLdType: 'SoftwareApplication',
        productName: 'LANZAR ID Commercial Pricing'
      }
    };
  }

  if (normalized === '/id/documentation') {
    const d = LANZAR_ID_DATA.documentation;
    return {
      pathname: '/id/documentation',
      level: 'interior',
      buildingId: 'lanzar-id',
      initialStationId: 'oidc-docs-terminal',
      hqReader: null,
      pythosReader: null,
      webStudioReader: null,
      lanzarIdReader: { mode: 'documentation' },
      facilityReader: null,
      product: null,
      retiredProduct: null,
      seo: {
        title: d.seoTitle,
        description: d.seoDescription,
        canonicalUrl: d.canonicalUrl,
        indexable: true,
        jsonLdType: 'WebPage',
        productName: 'LANZAR ID OIDC Documentation'
      }
    };
  }

  if (normalized === '/id/my-account') {
    const d = LANZAR_ID_DATA.myAccount;
    return {
      pathname: '/id/my-account',
      level: 'interior',
      buildingId: 'lanzar-id',
      initialStationId: 'my-lanzar-portal',
      hqReader: null,
      pythosReader: null,
      webStudioReader: null,
      lanzarIdReader: { mode: 'my-account' },
      facilityReader: null,
      product: null,
      retiredProduct: null,
      seo: {
        title: d.seoTitle,
        description: d.seoDescription,
        canonicalUrl: d.canonicalUrl,
        indexable: true,
        jsonLdType: 'WebPage',
        productName: 'My LANZAR Account Hub'
      }
    };
  }

  if (normalized === '/id/security') {
    const d = LANZAR_ID_DATA.security;
    return {
      pathname: '/id/security',
      level: 'interior',
      buildingId: 'lanzar-id',
      initialStationId: 'security-trust-terminal',
      hqReader: null,
      pythosReader: null,
      webStudioReader: null,
      lanzarIdReader: { mode: 'security' },
      facilityReader: null,
      product: null,
      retiredProduct: null,
      seo: {
        title: d.seoTitle,
        description: d.seoDescription,
        canonicalUrl: d.canonicalUrl,
        indexable: true,
        jsonLdType: 'WebPage',
        productName: 'LANZAR ID Security & Trust'
      }
    };
  }

  // =====================================
  // Phase 1G — Threadline, Operations Center & LANZAR Labs Routes
  // =====================================

  if (normalized === '/threadline') {
    const product = getProductByRoute('/threadline');
    return {
      pathname: '/threadline',
      level: 'interior',
      buildingId: 'threadline',
      initialStationId: null,
      hqReader: null,
      pythosReader: null,
      webStudioReader: null,
      lanzarIdReader: null,
      facilityReader: null,
      product,
      retiredProduct: null,
      seo: {
        title: product?.seo.title ?? 'Threadline | Forensic Chat Timeline Engine — LANZAR',
        description:
          product?.seo.description ??
          'Local-first communication intelligence platform (v0.3.0) with SQLite WAL, FTS5 search, and portable .tl case files.',
        canonicalUrl: 'https://lanzar.me/threadline/',
        indexable: true,
        jsonLdType: 'SoftwareApplication',
        productName: 'Threadline'
      }
    };
  }

  if (normalized === '/threadline/engine') {
    const d = PHASE1G_DATA.threadline.engine;
    return {
      pathname: '/threadline/engine',
      level: 'interior',
      buildingId: 'threadline',
      initialStationId: 'threadline-engine',
      hqReader: null,
      pythosReader: null,
      webStudioReader: null,
      lanzarIdReader: null,
      facilityReader: { facility: 'threadline', mode: 'engine' },
      product: null,
      retiredProduct: null,
      seo: {
        title: d.seoTitle,
        description: d.seoDescription,
        canonicalUrl: d.canonicalUrl,
        indexable: true,
        jsonLdType: 'SoftwareApplication',
        productName: 'Threadline Timeline Engine'
      }
    };
  }

  if (normalized === '/threadline/cases') {
    const d = PHASE1G_DATA.threadline.cases;
    return {
      pathname: '/threadline/cases',
      level: 'interior',
      buildingId: 'threadline',
      initialStationId: 'threadline-cases',
      hqReader: null,
      pythosReader: null,
      webStudioReader: null,
      lanzarIdReader: null,
      facilityReader: { facility: 'threadline', mode: 'cases' },
      product: null,
      retiredProduct: null,
      seo: {
        title: d.seoTitle,
        description: d.seoDescription,
        canonicalUrl: d.canonicalUrl,
        indexable: true,
        jsonLdType: 'WebPage',
        productName: 'Threadline Portable .tl Case Files'
      }
    };
  }

  if (normalized === '/threadline/launch') {
    const d = PHASE1G_DATA.threadline.launch;
    return {
      pathname: '/threadline/launch',
      level: 'interior',
      buildingId: 'threadline',
      initialStationId: 'threadline-launch',
      hqReader: null,
      pythosReader: null,
      webStudioReader: null,
      lanzarIdReader: null,
      facilityReader: { facility: 'threadline', mode: 'launch' },
      product: null,
      retiredProduct: null,
      seo: {
        title: d.seoTitle,
        description: d.seoDescription,
        canonicalUrl: d.canonicalUrl,
        indexable: true,
        jsonLdType: 'SoftwareApplication',
        productName: 'Launch Threadline'
      }
    };
  }

  if (normalized === '/clients') {
    const product = getProductByRoute('/clients');
    return {
      pathname: '/clients',
      level: 'interior',
      buildingId: 'clients',
      initialStationId: null,
      hqReader: null,
      pythosReader: null,
      webStudioReader: null,
      lanzarIdReader: null,
      facilityReader: null,
      product,
      retiredProduct: null,
      seo: {
        title: product?.seo.title ?? 'Operations Center | Client Portal & Support — LANZAR',
        description:
          product?.seo.description ??
          'Access the LANZAR Client Portal, guided 5-stage Support Tickets, and standalone Local IT (HomeNet Hudson) plans.',
        canonicalUrl: 'https://lanzar.me/clients/',
        indexable: true,
        jsonLdType: 'WebPage',
        productName: 'Operations Center'
      }
    };
  }

  if (normalized === '/clients/portal') {
    const d = PHASE1G_DATA.clients.portal;
    return {
      pathname: '/clients/portal',
      level: 'interior',
      buildingId: 'clients',
      initialStationId: 'clients-portal',
      hqReader: null,
      pythosReader: null,
      webStudioReader: null,
      lanzarIdReader: null,
      facilityReader: { facility: 'clients', mode: 'portal' },
      product: null,
      retiredProduct: null,
      seo: {
        title: d.seoTitle,
        description: d.seoDescription,
        canonicalUrl: d.canonicalUrl,
        indexable: true,
        jsonLdType: 'WebPage',
        productName: 'LANZAR Client Portal'
      }
    };
  }

  if (normalized === '/support') {
    const d = PHASE1G_DATA.clients.support;
    return {
      pathname: '/support',
      level: 'interior',
      buildingId: 'clients',
      initialStationId: 'clients-support',
      hqReader: null,
      pythosReader: null,
      webStudioReader: null,
      lanzarIdReader: null,
      facilityReader: { facility: 'clients', mode: 'support' },
      product: null,
      retiredProduct: null,
      seo: {
        title: d.seoTitle,
        description: d.seoDescription,
        canonicalUrl: d.canonicalUrl,
        indexable: true,
        jsonLdType: 'WebPage',
        productName: 'LANZAR Support Tickets'
      }
    };
  }

  if (normalized === '/clients/it-plans') {
    const d = PHASE1G_DATA.clients.itPlans;
    return {
      pathname: '/clients/it-plans',
      level: 'interior',
      buildingId: 'clients',
      initialStationId: 'clients-it-plans',
      hqReader: null,
      pythosReader: null,
      webStudioReader: null,
      lanzarIdReader: null,
      facilityReader: { facility: 'clients', mode: 'it-plans' },
      product: null,
      retiredProduct: null,
      seo: {
        title: d.seoTitle,
        description: d.seoDescription,
        canonicalUrl: d.canonicalUrl,
        indexable: true,
        jsonLdType: 'ProfessionalService',
        productName: 'Local IT Support Plans (HomeNet Hudson)'
      }
    };
  }

  if (normalized === '/labs') {
    const product = getProductByRoute('/labs');
    return {
      pathname: '/labs',
      level: 'interior',
      buildingId: 'labs',
      initialStationId: null,
      hqReader: null,
      pythosReader: null,
      webStudioReader: null,
      lanzarIdReader: null,
      facilityReader: null,
      product,
      retiredProduct: null,
      seo: {
        title: product?.seo.title ?? 'LANZAR Labs | AI Workbench, Research & Prototypes — LANZAR',
        description:
          product?.seo.description ??
          'Explore LANZAR Labs: LANZAR AI dual-persona workbench, ThermoPredict (WPI collaboration), and Stir My Coffee.',
        canonicalUrl: 'https://lanzar.me/labs/',
        indexable: true,
        jsonLdType: 'SoftwareApplication',
        productName: 'LANZAR Labs'
      }
    };
  }

  if (normalized === '/labs/ai') {
    const d = PHASE1G_DATA.labs.ai;
    return {
      pathname: '/labs/ai',
      level: 'interior',
      buildingId: 'labs',
      initialStationId: 'labs-ai',
      hqReader: null,
      pythosReader: null,
      webStudioReader: null,
      lanzarIdReader: null,
      facilityReader: { facility: 'labs', mode: 'ai' },
      product: null,
      retiredProduct: null,
      seo: {
        title: d.seoTitle,
        description: d.seoDescription,
        canonicalUrl: d.canonicalUrl,
        indexable: true,
        jsonLdType: 'SoftwareApplication',
        productName: 'LANZAR AI'
      }
    };
  }

  if (normalized === '/labs/thermopredict') {
    const d = PHASE1G_DATA.labs.thermopredict;
    return {
      pathname: '/labs/thermopredict',
      level: 'interior',
      buildingId: 'labs',
      initialStationId: 'labs-thermopredict',
      hqReader: null,
      pythosReader: null,
      webStudioReader: null,
      lanzarIdReader: null,
      facilityReader: { facility: 'labs', mode: 'thermopredict' },
      product: null,
      retiredProduct: null,
      seo: {
        title: d.seoTitle,
        description: d.seoDescription,
        canonicalUrl: d.canonicalUrl,
        indexable: true,
        jsonLdType: 'WebPage',
        productName: 'ThermoPredict'
      }
    };
  }

  if (normalized === '/coffee') {
    const product = getProductByRoute('/coffee');
    return {
      pathname: '/coffee',
      level: 'interior',
      buildingId: 'coffee',
      initialStationId: null,
      hqReader: null,
      pythosReader: null,
      webStudioReader: null,
      lanzarIdReader: null,
      facilityReader: null,
      product,
      retiredProduct: null,
      seo: {
        title: product?.seo.title ?? 'Coffee Police Precinct | Stir My Coffee™ — LANZAR',
        description:
          product?.seo.description ??
          'Enter the Stir My Coffee™ Coffee Police Precinct with Coffee Cop to explore the nationwide Patrol Map, Coffeenomics, and Patrol Rankings across 19,000+ shops.',
        canonicalUrl: 'https://lanzar.me/coffee/',
        indexable: true,
        jsonLdType: 'SoftwareApplication',
        productName: 'Stir My Coffee™'
      }
    };
  }

  if (normalized === '/coffee/patrol-map') {
    const d = PHASE1G_DATA.coffee.patrolMap;
    return {
      pathname: '/coffee/patrol-map',
      level: 'interior',
      buildingId: 'coffee',
      initialStationId: 'coffee-dispatch',
      hqReader: null,
      pythosReader: null,
      webStudioReader: null,
      lanzarIdReader: null,
      facilityReader: { facility: 'coffee', mode: 'patrol-map' },
      product: null,
      retiredProduct: null,
      seo: {
        title: d.seoTitle,
        description: d.seoDescription,
        canonicalUrl: d.canonicalUrl,
        indexable: true,
        jsonLdType: 'SoftwareApplication',
        productName: 'Stir My Coffee™ Patrol Map'
      }
    };
  }

  if (normalized === '/coffee/coffeenomics') {
    const d = PHASE1G_DATA.coffee.coffeenomics;
    return {
      pathname: '/coffee/coffeenomics',
      level: 'interior',
      buildingId: 'coffee',
      initialStationId: 'coffee-records',
      hqReader: null,
      pythosReader: null,
      webStudioReader: null,
      lanzarIdReader: null,
      facilityReader: { facility: 'coffee', mode: 'coffeenomics' },
      product: null,
      retiredProduct: null,
      seo: {
        title: d.seoTitle,
        description: d.seoDescription,
        canonicalUrl: d.canonicalUrl,
        indexable: true,
        jsonLdType: 'WebPage',
        productName: 'Stir My Coffee™ Coffeenomics'
      }
    };
  }

  if (normalized === '/coffee/rankings') {
    const d = PHASE1G_DATA.coffee.rankings;
    return {
      pathname: '/coffee/rankings',
      level: 'interior',
      buildingId: 'coffee',
      initialStationId: 'coffee-rankings',
      hqReader: null,
      pythosReader: null,
      webStudioReader: null,
      lanzarIdReader: null,
      facilityReader: { facility: 'coffee', mode: 'rankings' },
      product: null,
      retiredProduct: null,
      seo: {
        title: d.seoTitle,
        description: d.seoDescription,
        canonicalUrl: d.canonicalUrl,
        indexable: true,
        jsonLdType: 'WebPage',
        productName: 'Stir My Coffee™ Patrol Rankings'
      }
    };
  }

  if (normalized === '/labs/stir-my-coffee') {
    const product = getProductByRoute('/coffee');
    return {
      pathname: '/coffee',
      level: 'interior',
      buildingId: 'coffee',
      initialStationId: null,
      hqReader: null,
      pythosReader: null,
      webStudioReader: null,
      lanzarIdReader: null,
      facilityReader: null,
      product,
      retiredProduct: null,
      seo: {
        title: product?.seo.title ?? 'Coffee Police Precinct | Stir My Coffee™ — LANZAR',
        description:
          product?.seo.description ??
          'Enter the Stir My Coffee™ Coffee Police Precinct with Coffee Cop to explore the nationwide Patrol Map, Coffeenomics, and Patrol Rankings across 19,000+ shops.',
        canonicalUrl: 'https://lanzar.me/coffee/',
        indexable: true,
        jsonLdType: 'SoftwareApplication',
        productName: 'Stir My Coffee™'
      }
    };
  }

  // =====================================
  // Registry-Driven Product Routes
  // =====================================

  const product = getProductByRoute(normalized);
  if (product) {
    if (product.status === 'retired') {
      return {
        pathname: normalized,
        level: 'world',
        buildingId: null,
        hqReader: null,
      pythosReader: null,
        webStudioReader: null,
        lanzarIdReader: null,
        facilityReader: null,
        product: null,
        retiredProduct: product,
        seo: {
          title: `${product.name} (Retired) — LANZAR`,
          description: product.routing.retiredNotice ?? `${product.name} has been retired.`,
          canonicalUrl: `https://lanzar.me${normalized}`,
          indexable: false,
          jsonLdType: 'WebPage',
          productName: product.name
        }
      };
    }

    const level: ExplorationLevel =
      (product.id === 'pythos' ||
        product.buildingId === 'hq' ||
        product.buildingId === 'web-studio' ||
        product.buildingId === 'lanzar-id' ||
        product.buildingId === 'threadline' ||
        product.buildingId === 'clients' ||
        product.buildingId === 'labs' ||
        product.buildingId === 'coffee') &&
      (product.interiorType === 'bespoke' || product.interiorType === 'reusable-facility')
        ? 'interior'
        : 'exterior';

    return {
      pathname: normalized,
      level,
      buildingId: product.buildingId,
      hqReader: null,
      pythosReader: null,
      webStudioReader: null,
      lanzarIdReader: null,
        facilityReader: null,
      product,
      retiredProduct: null,
      seo: {
        title: product.seo.title,
        description: product.seo.description,
        canonicalUrl: product.routing.canonicalUrl ?? `https://lanzar.me${normalized}`,
        indexable: product.seo.indexable,
        jsonLdType: product.seo.jsonLdType,
        productName: product.name
      }
    };
  }

  return {
    pathname: normalized,
    level: 'world',
    buildingId: null,
    hqReader: null,
    pythosReader: null,
    webStudioReader: null,
    lanzarIdReader: null,
        facilityReader: null,
    product: null,
    retiredProduct: null,
    seo: WORLD_HOME_SEO
  };
}

/**
 * Computes the canonical browser URL for an in-world transition so URL and 3D
 * state remain cleanly synchronized without infinite loops.
 */
export function getPathForWorldState(
  level: ExplorationLevel,
  buildingId: string | null
): string {
  if (level === 'world' || !buildingId) {
    return '/';
  }

  if (level === 'interior') {
    const match = getPublicProducts().find(
      (p) => p.buildingId === buildingId && p.routing.internalRoute
    );
    return match?.routing.internalRoute ?? '/';
  }

  // Buildings with interiors (bespoke or reusable) use /?focus=<id> on exterior
  // approach so /pythos, /hq, /web, /id, /threadline, /clients, and /labs open inside directly.
  if (
    buildingId === 'pythos' ||
    buildingId === 'hq' ||
    buildingId === 'web-studio' ||
    buildingId === 'lanzar-id' ||
    buildingId === 'threadline' ||
    buildingId === 'clients' ||
    buildingId === 'labs' ||
    buildingId === 'coffee'
  ) {
    return `/?focus=${encodeURIComponent(buildingId)}`;
  }

  const routed = getPublicProducts().find(
    (p) => p.buildingId === buildingId && p.routing.internalRoute
  );
  return routed?.routing.internalRoute ?? `/?focus=${encodeURIComponent(buildingId)}`;
}
