/*
    RouteMetadata.tsx

    Dynamic per-route document metadata, canonical URL, robots directive, and JSON-LD.

    Responsibilities

    - Keep title, meta description, canonical, Open Graph, and Twitter tags accurate
    - Respect indexable=false with noindex, follow on retired/non-indexable views
    - Emit Article, Organization, SoftwareApplication, ContactPage, or CollectionPage JSON-LD
*/

import { useEffect } from 'react';
import type { ResolvedRouteSeo } from '../config/routes';

// =====================================
// DOM Helpers
// =====================================

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function buildJsonLd(seo: ResolvedRouteSeo): Record<string, unknown> {
  if (seo.jsonLdType === 'Organization') {
    return {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'LANZAR',
      url: 'https://lanzar.me/',
      description: seo.description,
      logo: 'https://lanzar.me/assets/svg/logo.svg',
      sameAs: [
        'https://pythos.lanzar.me',
        'https://threadline.lanzar.me',
        'https://ai.lanzar.me'
      ]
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
      publisher: {
        '@type': 'Organization',
        name: 'LANZAR',
        url: 'https://lanzar.me/'
      }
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

// =====================================
// Component
// =====================================

export function RouteMetadata({ seo }: { seo: ResolvedRouteSeo }) {
  useEffect(() => {
    document.title = seo.title;
    upsertMeta('name', 'description', seo.description);
    upsertMeta('name', 'robots', seo.indexable ? 'index, follow' : 'noindex, follow');
    upsertCanonical(seo.canonicalUrl);

    upsertMeta('property', 'og:title', seo.title);
    upsertMeta('property', 'og:description', seo.description);
    upsertMeta('property', 'og:url', seo.canonicalUrl);
    upsertMeta('property', 'og:type', seo.jsonLdType === 'Article' ? 'article' : 'website');

    upsertMeta('name', 'twitter:title', seo.title);
    upsertMeta('name', 'twitter:description', seo.description);

    const scriptId = 'lanzar-route-jsonld';
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(buildJsonLd(seo));
  }, [seo]);

  return null;
}
