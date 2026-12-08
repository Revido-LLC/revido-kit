import type {Metadata} from 'next';
import {SITE_NAME} from './site';

/** Search snippets truncate near 160 characters; keep the description whole words and one line. */
export function trimDescription(text: string, max = 160): string {
  const flat = text.replace(/\s+/g, ' ').trim();
  if (flat.length <= max) return flat;
  const cut = flat.slice(0, max - 1);
  const space = cut.lastIndexOf(' ');
  return `${cut.slice(0, space > 0 ? space : cut.length).replace(/[\s,;:.]+$/, '')}…`;
}

export interface PageMeta {
  title: string;
  description: string;
  alternates: {canonical: string; types?: Record<string, string>};
  openGraph: {type: 'article' | 'website'; siteName: string; title: string; description: string; url: string; images: SocialImage[]};
  twitter: {card: 'summary_large_image'; title: string; description: string; images: SocialImage[]};
}

interface SocialImage {url: string; width: number; height: number; alt: string}

// The site-wide cards in src/app (opengraph-image.png, twitter-image.png, both 1200 by 630 pixels). Next only attaches those
// files to pages that leave openGraph and twitter alone, so pages that set their own name them explicitly.
const CARD_ALT = 'Revido Kit. Make it look like you. React components, themes, and a builder you can chat with.';
const OPEN_GRAPH_IMAGE: SocialImage = {url: '/opengraph-image.png', width: 1200, height: 630, alt: CARD_ALT};
const TWITTER_IMAGE: SocialImage = {url: '/twitter-image.png', width: 1200, height: 630, alt: CARD_ALT};

/**
 * Next merges metadata one key deep: a page's `openGraph` replaces the layout's whole object. So every page states its
 * site name and Twitter card again, or they silently fall back to the home page's copy.
 */
function buildMeta({path, title, description, type = 'website', markdown}: {path: string; title: string; description: string; type?: 'article' | 'website'; markdown?: string}): PageMeta {
  const snippet = trimDescription(description);
  return {
    title,
    description: snippet,
    alternates: markdown ? {canonical: path, types: {'text/markdown': markdown}} : {canonical: path},
    openGraph: {type, siteName: SITE_NAME, title, description: snippet, url: path, images: [OPEN_GRAPH_IMAGE]},
    twitter: {card: 'summary_large_image', title, description: snippet, images: [TWITTER_IMAGE]},
  };
}

export function pageMetadata({path, title, description}: {path: string; title: string; description: string}): PageMeta {
  return buildMeta({path, title: `${title} | ${SITE_NAME}`, description});
}

export function componentMetadata({slug, component, description}: {slug: string; component: string; description: string}): PageMeta {
  return buildMeta({
    path: `/components/${slug}`,
    title: `${component} — React component | ${SITE_NAME}`,
    description,
    type: 'article',
    markdown: `/components/${slug}.md`,
  });
}

export function componentsIndexMetadata({components, parts}: {components: number; parts: number}): PageMeta {
  return buildMeta({
    path: '/components',
    title: `Components — React UI components for Revido products | ${SITE_NAME}`,
    description: `Browse ${components} components and ${parts} parts for Revido ERP and client apps, with live previews, props and copyable examples. Themable and accessible (WCAG 2.2 AA).`,
  });
}

export function homeMetadata(): Metadata {
  return {alternates: {canonical: '/'}};
}
