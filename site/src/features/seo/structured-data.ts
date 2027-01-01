import {shareCardPath} from './share-card/cards';
import {absoluteUrl, SITE_NAME, SITE_URL} from './site';

/** A schema.org node. Values are plain JSON so the builders stay trivially testable and serialisable. */
export type JsonLd = Record<string, unknown>;

const CONTEXT = 'https://schema.org';
export const NPM_PACKAGE_URL = 'https://www.npmjs.com/package/@revido/kit';
export const GITHUB_REPO_URL = 'https://github.com/Revido-LLC/revido-kit';
const PUBLISHER = {'@type': 'Organization', name: 'Revido', url: 'https://revido.co', logo: absoluteUrl('/apple-icon.png')} as const;

/** The npm package the whole site documents. Answer engines use it to tie the docs to the thing you install. */
export function kitPackageJsonLd(version: string): JsonLd {
  return {
    '@context': CONTEXT,
    '@type': 'SoftwareSourceCode',
    name: '@revido/kit',
    alternateName: SITE_NAME,
    description: 'Themable, accessible React component kit (React Aria, Tailwind CSS v4) for the Revido ERP and the client apps Revido builds.',
    url: SITE_URL,
    sameAs: [NPM_PACKAGE_URL, GITHUB_REPO_URL],
    programmingLanguage: 'TypeScript',
    runtimePlatform: 'React 19',
    license: 'https://opensource.org/licenses/MIT',
    version,
    publisher: PUBLISHER,
  };
}

function article({path, headline, name, description, card}: {path: string; headline: string; name: string; description: string; card: string}): JsonLd {
  return {
    '@context': CONTEXT,
    '@type': 'TechArticle',
    headline,
    name,
    description,
    url: absoluteUrl(path),
    image: absoluteUrl(shareCardPath(card)),
    inLanguage: 'en',
    isPartOf: websiteReference(),
    publisher: PUBLISHER,
  };
}

export function docsPageJsonLd(): JsonLd {
  return {
    ...article({path: '/docs', headline: 'Install Revido Kit', name: 'Quickstart — install the React component kit', description: 'Install Revido Kit in a React 19 and Tailwind CSS v4 app, load the font and theme, or start from the Next.js starter. Includes a guide for coding agents.', card: 'docs'}),
    about: {'@type': 'SoftwareSourceCode', name: '@revido/kit', sameAs: [NPM_PACKAGE_URL, GITHUB_REPO_URL]},
  };
}

export function examplesIndexJsonLd(examples: readonly {slug: string; title: string; description: string}[]): JsonLd {
  return {
    '@context': CONTEXT,
    '@type': 'CollectionPage',
    name: 'Examples',
    url: absoluteUrl('/examples'),
    description: 'Working React workflows built with Revido Kit components and sample data.',
    inLanguage: 'en',
    isPartOf: websiteReference(),
    publisher: PUBLISHER,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: examples.length,
      itemListElement: examples.map((example, index) => ({'@type': 'ListItem', position: index + 1, name: example.title, url: absoluteUrl(`/examples/${example.slug}`), description: example.description})),
    },
  };
}

export function examplePageJsonLd({slug, title, description}: {slug: string; title: string; description: string}): JsonLd {
  return article({path: `/examples/${slug}`, headline: title, name: `${title} — working React example`, description, card: `examples-${slug}`});
}

/** The builder is a free web app; WebApplication lets answer engines list it as a tool, not just a page. */
export function builderJsonLd(): JsonLd {
  return {
    '@context': CONTEXT,
    '@type': 'WebApplication',
    name: 'Revido Kit Builder',
    url: absoluteUrl('/build'),
    description: 'Describe a page and the builder composes it from Revido Kit components. Adjust it in conversation, then copy the React code or share a link.',
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'Any (web browser)',
    image: absoluteUrl(shareCardPath('build')),
    offers: {'@type': 'Offer', price: '0', priceCurrency: 'USD'},
    isPartOf: websiteReference(),
    publisher: PUBLISHER,
  };
}

export function webSiteJsonLd(): JsonLd {
  return {
    '@context': CONTEXT,
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    description: 'React components that fit together. Choose your colors, corners and font once, and every screen follows.',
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
    image: absoluteUrl(shareCardPath(`components-${slug}`)),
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
