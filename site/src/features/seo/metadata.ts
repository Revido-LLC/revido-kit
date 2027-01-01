import type {Metadata} from 'next';
import {shareCardAlt, shareCardPath, shareCards, SHARE_CARD_SIZE} from './share-card/cards';
import {componentDescription, trimDescription} from './metadata-text';
import {SITE_NAME} from './site';

export {componentDescription, trimDescription};

export interface PageMeta {
  title: string;
  description: string;
  alternates: {canonical: string; types?: Record<string, string>};
  openGraph: {type: 'article' | 'website'; siteName: string; title: string; description: string; url: string; images: SocialImage[]};
  twitter: {card: 'summary_large_image'; title: string; description: string; images: SocialImage[]};
}

interface SocialImage {url: string; width: number; height: number; alt: string}

// The brand cards in src/app (opengraph-image.png, twitter-image.png, both 1200 by 630 pixels). Next only attaches those
// files to pages that leave openGraph and twitter alone, so pages that set their own name them explicitly.
const CARD_ALT = 'One kit. Any kind of app. React components that fit together. Choose your colors, corners and font once, and every screen follows. Revido Kit, kit.revido.co';
const OPEN_GRAPH_IMAGE: SocialImage = {url: '/opengraph-image.png', ...SHARE_CARD_SIZE, alt: CARD_ALT};
const TWITTER_IMAGE: SocialImage = {url: '/twitter-image.png', ...SHARE_CARD_SIZE, alt: CARD_ALT};

const cardsById = new Map(shareCards().map(card => [card.id, card]));

/** The page's own share card (rendered to /og at build time), shared by Open Graph and Twitter. */
function cardImage(id: string): SocialImage {
  const card = cardsById.get(id);
  if (!card) throw new Error(`No share card "${id}". Add it to shareCards().`);
  return {url: shareCardPath(id), ...SHARE_CARD_SIZE, alt: shareCardAlt(card)};
}

/**
 * Next merges metadata one key deep: a page's `openGraph` replaces the layout's whole object. So every page states its
 * site name and Twitter card again, or they silently fall back to the home page's copy.
 */
function buildMeta({path, title, description, type = 'website', markdown, card}: {path: string; title: string; description: string; type?: 'article' | 'website'; markdown?: string; card?: string}): PageMeta {
  const snippet = trimDescription(description);
  const image = card ? cardImage(card) : undefined;
  return {
    title,
    description: snippet,
    alternates: markdown ? {canonical: path, types: {'text/markdown': markdown}} : {canonical: path},
    openGraph: {type, siteName: SITE_NAME, title, description: snippet, url: path, images: [image ?? OPEN_GRAPH_IMAGE]},
    twitter: {card: 'summary_large_image', title, description: snippet, images: [image ?? TWITTER_IMAGE]},
  };
}

export function pageMetadata({path, title, description, card, type}: {path: string; title: string; description: string; card?: string; type?: 'article' | 'website'}): PageMeta {
  return buildMeta({path, title: `${title} | ${SITE_NAME}`, description, card, type});
}

export function componentMetadata({slug, component, description, docs, composedWith, whenToUse}: {slug: string; component: string; description: string; docs?: string; composedWith?: string; whenToUse?: readonly string[]}): PageMeta {
  return buildMeta({
    path: `/components/${slug}`,
    title: `${component} — React component | ${SITE_NAME}`,
    description: componentDescription({component, description, docs, composedWith, whenToUse}),
    type: 'article',
    markdown: `/components/${slug}.md`,
    card: `components-${slug}`,
  });
}

export function componentsIndexMetadata({components, parts}: {components: number; parts: number}): PageMeta {
  return buildMeta({
    path: '/components',
    title: `Components — React UI components for Revido products | ${SITE_NAME}`,
    description: `Browse ${components} components and ${parts} parts for Revido ERP and client apps, with live previews, props and copyable examples. Themable and accessible (WCAG 2.2 AA).`,
    card: 'components',
  });
}

export function homeMetadata(): Metadata {
  return {alternates: {canonical: '/'}};
}
