import registry from '@revido/kit/registry.json';
import {JOBS} from '../../catalog/component-jobs';
import {toIndexComponents} from '../../catalog/index-model';
import {workflowExamples} from '../../examples/workflow-examples';
import {trimDescription} from '../metadata-text';

/** One social share card: the 1200 by 630 image a link preview shows for a page. */
export interface ShareCard {
  /** File name under /og, without the extension. */
  id: string;
  /** Small label above the title, naming what kind of page this is. */
  eyebrow: string;
  title: string;
  /** A second title line in the accent colour, such as "React component". */
  kicker?: string;
  description: string;
  /** The code the panel shows: the import for a component, otherwise the install command. */
  code: CodeLine[];
}

/** One line of panel code, split into coloured tokens. */
export type CodeLine = {text: string; tone: 'keyword' | 'name' | 'string' | 'plain'}[];

const INSTALL: CodeLine[] = [[{text: 'npm i ', tone: 'keyword'}, {text: '@revido/kit', tone: 'name'}]];

/** The import as Prettier prints it: one line for short names, the name on its own line for long ones. */
export function importLines(name: string): CodeLine[] {
  const from: CodeLine = [{text: 'from ', tone: 'keyword'}, {text: '"@revido/kit"', tone: 'string'}];
  if (name.length <= 14) return [[{text: 'import ', tone: 'keyword'}, {text: '{ ', tone: 'plain'}, {text: name, tone: 'name'}, {text: ' }', tone: 'plain'}], from];
  return [[{text: 'import ', tone: 'keyword'}, {text: '{', tone: 'plain'}], [{text: '  ' + name, tone: 'name'}], [{text: '} ', tone: 'plain'}, ...from]];
}

export const SHARE_CARD_SIZE = {width: 1200, height: 630} as const;

/** The site path of a card's image. Static export writes it as a real .png file so the host serves the right type. */
export function shareCardPath(id: string): string {
  return `/og/${id}.png`;
}

/** What a reader of the card hears from a screen reader, and what a crawler indexes as the image text. */
export function shareCardAlt(card: ShareCard): string {
  return `${card.title}${card.kicker ? ` — ${card.kicker}` : ''}. ${card.description} Revido Kit, kit.revido.co`;
}

// Glyphs the card fonts lack, swapped for look-alikes they have (fonts/coverage.json lists what they cover).
const GLYPH_SWAPS: Record<string, string> = {'\u22ef': '\u00b7\u00b7\u00b7'};

/** Card description text: trimmed to three lines and limited to glyphs the card fonts can draw. */
export function cardText(text: string): string {
  return trimDescription(text.replace(/[\u22ef]/g, glyph => GLYPH_SWAPS[glyph] ?? glyph), 150);
}

const jobLabel = new Map(JOBS.map(job => [job.id, job.label]));

function componentCards(): ShareCard[] {
  return toIndexComponents(registry.components).map(component => ({
    id: `components-${component.slug}`,
    eyebrow: component.isPart && component.parent ? `Part of ${component.parent.name}` : jobLabel.get(component.job) ?? 'Component',
    title: component.component,
    kicker: component.isPart ? 'React component part' : 'React component',
    description: cardText(component.description),
    code: importLines(component.component),
  }));
}

function exampleCards(): ShareCard[] {
  return workflowExamples.map(example => ({
    id: `examples-${example.slug}`,
    eyebrow: 'Working example',
    title: example.title,
    kicker: 'Built with Revido Kit',
    description: cardText(example.description),
    code: INSTALL,
  }));
}

/** Every page with its own card. The home page keeps the brand card in src/app. */
export function shareCards(): ShareCard[] {
  const components = toIndexComponents(registry.components);
  const standalone = components.filter(component => !component.isPart).length;
  return [
    {id: 'components', eyebrow: 'Components', title: `${standalone} React components`, kicker: 'Themable and accessible', description: 'Live previews, props and copyable examples for Revido ERP and client apps. WCAG 2.2 AA in light and dark.', code: INSTALL},
    {id: 'examples', eyebrow: 'Examples', title: 'Working React workflows', kicker: 'Run them, then copy them', description: 'Invoice review, event explorer, monitor settings and more, built from Revido Kit components with sample data.', code: INSTALL},
    {id: 'docs', eyebrow: 'Quickstart', title: 'Install Revido Kit', kicker: 'React 19 and Tailwind CSS v4', description: 'Add the package, load the font and theme, or start from the Next.js starter. Includes a guide for coding agents.', code: INSTALL},
    {id: 'colors', eyebrow: 'Colors', title: 'Choose a few colors', kicker: 'Get every shade', description: 'Your brand color is enough. Revido Kit makes every shade, hover, border and text color from it, readable in light and dark.', code: INSTALL},
    {id: 'build', eyebrow: 'Builder', title: 'Make a page by chatting', kicker: 'Then copy the React code', description: 'Describe a page and the builder composes it from Revido Kit components. Adjust it in conversation or share a link.', code: INSTALL},
    ...componentCards(),
    ...exampleCards(),
  ];
}
