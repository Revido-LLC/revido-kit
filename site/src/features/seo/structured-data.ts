import {absoluteUrl, SITE_NAME, SITE_URL} from './site';

/** A schema.org node. Values are plain JSON so the builders stay trivially testable and serialisable. */
export type JsonLd = Record<string, unknown>;

const CONTEXT = 'https://schema.org';
const PUBLISHER = {'@type': 'Organization', name: 'Revido', url: 'https://revido.co'} as const;

export function webSiteJsonLd(): JsonLd {
  return {
    '@context': CONTEXT,
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    description: 'React components, themes, and a builder you can chat with.',
    inLanguage: 'en',
    publisher: PUBLISHER,
  };
}

function websiteReference(): JsonLd {
  return {'@type': 'WebSite', name: SITE_NAME, url: SITE_URL};
}

export function componentsIndexJsonLd(components: readonly {slug: string; component: string; description: string}[]): JsonLd {
  return {
    '@context': CONTEXT,
    '@type': 'CollectionPage',
    name: 'Components',
    url: absoluteUrl('/components'),
    description: 'Browse the Revido Kit React components, with live previews, props and copyable examples.',
    inLanguage: 'en',
    isPartOf: websiteReference(),
    publisher: PUBLISHER,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: components.length,
      itemListElement: components.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.component,
        url: absoluteUrl(`/components/${item.slug}`),
        description: item.description,
      })),
    },
  };
}

export function componentPageJsonLd({slug, component, description, parentName}: {slug: string; component: string; description: string; parentName?: string}): JsonLd {
  return {
    '@context': CONTEXT,
    '@type': 'TechArticle',
    headline: component,
    name: `${component} — React component`,
    description,
    url: absoluteUrl(`/components/${slug}`),
    inLanguage: 'en',
    isPartOf: websiteReference(),
    publisher: PUBLISHER,
    ...(parentName ? {about: {'@type': 'Thing', name: `${parentName} component`}} : {}),
  };
}

export function breadcrumbJsonLd(items: readonly {name: string; path: string}[]): JsonLd {
  return {
    '@context': CONTEXT,
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/** Serialises JSON-LD for an inline script. Escaping markup characters stops page text from closing the script element. */
export function jsonLdScript(data: JsonLd | JsonLd[]): string {
  return JSON.stringify(data).replace(/[<>&]/g, character => '\\u' + character.charCodeAt(0).toString(16).padStart(4, '0'));
}
