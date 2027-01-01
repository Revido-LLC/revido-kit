import registry from '@revido/kit/registry.json';
import type {JobId} from '../../catalog/component-jobs';
import {toIndexComponents} from '../../catalog/index-model';
import {workflowExamples} from '../../examples/workflow-examples';
import {trimDescription} from '../metadata-text';
import type {PosterName} from './posters';

/** One social share card: the 1200 by 630 image a link preview shows for a page. */
export interface ShareCard {
  /** File name under /og, without the extension. */
  id: string;
  /** The color of the whole card. */
  poster: PosterName;
  /** What the page is about, as large as the card allows: a component's name, or a short headline. */
  title: string;
  /** Where the title breaks, when it matters. Otherwise it wraps by itself. */
  lines?: readonly string[];
  /** One line under the title, such as "React component". */
  kicker: string;
  description: string;
}

export const SHARE_CARD_SIZE = {width: 1200, height: 630} as const;

/** The site path of a card's image. Static export writes it as a real .png file so the host serves the right type. */
export function shareCardPath(id: string): string {
  return `/og/${id}.png`;
}

/** What a reader of the card hears from a screen reader, and what a crawler indexes as the image text. */
export function shareCardAlt(card: ShareCard): string {
  return `${card.title} — ${card.kicker}. ${card.description} Revido Kit, kit.revido.co`;
}

// Glyphs the card fonts lack, swapped for look-alikes they have (fonts/coverage.json lists what they cover).
const GLYPH_SWAPS: Record<string, string> = {'\u22ef': '\u00b7\u00b7\u00b7'};

/** Card description text: trimmed to three lines and limited to glyphs the card fonts can draw. */
export function cardText(text: string): string {
  return trimDescription(text.replace(/[\u22ef]/g, glyph => GLYPH_SWAPS[glyph] ?? glyph), 150);
}

// One color per job, so components that belong together are recognised in a list of links.
const JOB_POSTERS: Record<JobId, PosterName> = {
  'take-actions': 'cobalt', 'collect-input': 'mint', 'show-records': 'coral', 'chart-and-measure': 'lime', 'chat-and-assistants': 'cobalt',
  navigate: 'lime', 'structure-a-page': 'mint', 'feedback-and-status': 'coral', 'layer-on-top': 'cobalt',
};

function componentCards(): ShareCard[] {
  return toIndexComponents(registry.components).map(component => ({
    id: `components-${component.slug}`,
    poster: JOB_POSTERS[component.job],
    title: component.component,
    kicker: component.isPart && component.parent ? `React component, part of ${component.parent.name}` : 'React component',
    description: cardText(component.description),
  }));
}

function exampleCards(): ShareCard[] {
  return workflowExamples.map(example => ({
    id: `examples-${example.slug}`,
    poster: 'coral',
    title: example.title,
    kicker: 'Working React example',
    description: cardText(example.description),
  }));
}

/**
 * The home page's card. Next only attaches picture files to the home page, so this one is also saved as
 * src/app/opengraph-image.png and twitter-image.png: after a change, run the site and save /og/home.png over both.
 */
const HOME_CARD: ShareCard = {
  id: 'home', poster: 'cobalt', title: 'One kit. Any kind of app.', lines: ['One kit.', 'Any kind of app.'], kicker: 'React components that fit together',
  description: 'Choose your colors, corners and font once, and every screen follows.',
};

/** Every page with its own card. */
export function shareCards(): ShareCard[] {
  const components = toIndexComponents(registry.components);
  const standalone = components.filter(component => !component.isPart).length;
  return [
    HOME_CARD,
    {id: 'components', poster: 'mint', title: `${standalone} components`, kicker: 'For React, free and open source', description: 'Each with a live preview, its props and examples to copy. In light and dark.'},
    {id: 'examples', poster: 'coral', title: 'Working examples', kicker: 'Try them, then copy them', description: 'An inbox, an invoice review, an event explorer and more, built with Revido Kit and sample data.'},
    {id: 'docs', poster: 'cobalt', title: 'Quickstart', kicker: 'React 19 and Tailwind CSS v4', description: 'Add the package, load the font and theme, or start from the Next.js starter. Includes a guide for coding agents.'},
    {id: 'colors', poster: 'lime', title: 'Choose a few colors', kicker: 'Get every shade', description: 'Your brand color is enough. Revido Kit makes every shade, hover, border and text color from it, for light and dark.'},
    {id: 'build', poster: 'mint', title: 'Start with an idea', kicker: 'Your coding agent builds the page', description: 'Describe a page, copy it as a prompt for your own coding agent, or open a working starter.'},
    ...componentCards(),
    ...exampleCards(),
  ];
}
