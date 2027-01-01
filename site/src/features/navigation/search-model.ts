import type {SearchComponent} from '../catalog/search';
import {workflowExamples, type WorkflowSlug} from '../examples/workflow-examples';
import type {PosterName} from '../seo/share-card/posters';

export type SearchKind = 'component' | 'page' | 'docs' | 'example';
/** The picture beside the results: a live component, a live example, or a poster with the entry's icon. */
export type SearchPicture = {type: 'component'; slug: string} | {type: 'example'; slug: WorkflowSlug} | {type: 'apps'} | {type: 'poster'; poster: PosterName; icon: PosterIcon};
export type PosterIcon = 'book' | 'blocks' | 'palette' | 'sliders' | 'sparkles' | 'bot' | 'check' | 'badge' | 'apps';

export interface SearchEntry {
  /** Also the entry's identity: no two entries share an address. */
  href: string;
  kind: SearchKind;
  title: string;
  description: string;
  /** Other words people type for it. */
  keywords: readonly string[];
  category?: string;
  picture: SearchPicture;
}

const poster = (name: PosterName, icon: PosterIcon): SearchPicture => ({type: 'poster', poster: name, icon});

const PAGES: readonly SearchEntry[] = [
  {kind: 'page', href: '/docs', title: 'Quickstart', description: 'Install the Kit and set it up in a React app.', keywords: ['docs', 'install', 'npm', 'pnpm', 'setup', 'getting started', 'get started'], picture: poster('cobalt', 'book')},
  {kind: 'page', href: '/components', title: 'All components', description: 'Every component with a live preview, its props and examples.', keywords: ['catalog', 'browse', 'library', 'components'], picture: poster('mint', 'blocks')},
  {kind: 'page', href: '/examples', title: 'Examples', description: 'Working pages to try and copy.', keywords: ['templates', 'starters', 'demo', 'blocks'], picture: poster('coral', 'apps')},
  {kind: 'page', href: '/colors', title: 'Colors', description: 'Choose a few colors and get every shade, hover, border and text color.', keywords: ['palette', 'brand', 'shades', 'tokens', 'contrast'], picture: poster('lime', 'palette')},
  {kind: 'page', href: '/playground', title: 'Theme editor', description: 'Click any part of an app and make it look like yours.', keywords: ['theme', 'customize', 'fonts', 'corners', 'radius', 'density', 'playground'], picture: poster('coral', 'sliders')},
  {kind: 'page', href: '/build', title: 'Page builder', description: 'Write your idea as a prompt for your coding agent, or open a starter.', keywords: ['builder', 'prompt', 'generate', 'chat', 'starter'], picture: poster('cobalt', 'sparkles')},
];

const DOCS: readonly SearchEntry[] = [
  {kind: 'docs', href: '/docs#colors', title: 'Choose your colors', description: 'Write your theme to a stylesheet with a small script.', keywords: ['theme', 'createtheme', 'brand', 'tokens', 'dark mode'], picture: poster('lime', 'palette')},
  {kind: 'docs', href: '/docs#check', title: 'Check your app', description: 'See how far your app uses the Kit, and each place that does not.', keywords: ['lint', 'eslint', 'score', 'baseline', 'ci'], picture: poster('mint', 'check')},
  {kind: 'docs', href: '/docs#coding-agents', title: 'Use the Kit with AI agents', description: 'For Claude Code, Codex, Cursor and others: llms.txt, Markdown pages and ready prompts.', keywords: ['claude', 'cursor', 'codex', 'lovable', 'llms', 'mcp', 'coding agent guide'], picture: poster('cobalt', 'bot')},
  {kind: 'docs', href: '/docs#badge', title: 'Badge for your README', description: 'A light and a dark badge for your README or footer.', keywords: ['built with', 'logo', 'shield'], picture: poster('coral', 'badge')},
];

const EXAMPLES: readonly SearchEntry[] = [
  {kind: 'example', href: '/#home-title', title: 'Sample apps', description: 'Projects, clinic, finance and support: one kit, four themes. On the home page.', keywords: ['trailhead', 'willow', 'tally', 'petal', 'dashboard', 'project', 'home'], picture: {type: 'apps'}},
  ...workflowExamples.map((example): SearchEntry => ({kind: 'example', href: `/examples/${example.slug}`, title: example.title, description: example.description, keywords: ['example', 'demo'], picture: {type: 'example', slug: example.slug}})),
];

/** What other libraries and people call a component that the Kit names differently. */
export const ALSO_CALLED: Record<string, readonly string[]> = {
  dialog: ['modal', 'lightbox', 'popup'],
  'alert-dialog': ['confirm', 'confirmation'],
  sheet: ['drawer', 'slide over', 'side panel'],
  menu: ['dropdown', 'dropdown menu', 'actions menu'],
  select: ['dropdown', 'listbox', 'picker'],
  'combo-box': ['autocomplete', 'typeahead', 'combobox', 'searchable select'],
  'multi-combo-box': ['multiselect', 'multi select'],
  toaster: ['toast', 'snackbar', 'notification', 'sonner'],
  callout: ['alert', 'banner'],
  notice: ['alert', 'banner'],
  switch: ['toggle'],
  'segmented-control': ['toggle group', 'button toggle'],
  spinner: ['loader', 'loading'],
  skeleton: ['placeholder', 'shimmer', 'loading'],
  accordion: ['collapse', 'faq'],
  disclosure: ['collapse', 'collapsible', 'details'],
  'file-drop-zone': ['upload', 'dropzone', 'file input'],
  'one-time-code-field': ['otp', 'pin', 'verification code'],
  'data-table': ['grid', 'tanstack', 'datatable'],
  'data-grid': ['spreadsheet', 'editable table'],
  'kanban-board': ['board', 'trello', 'drag and drop'],
  command: ['command palette', 'cmdk', 'spotlight'],
  editor: ['rich text', 'wysiwyg', 'tiptap'],
  prose: ['markdown', 'typography'],
  sidebar: ['navbar', 'navigation', 'side nav'],
  steps: ['stepper', 'wizard', 'progress steps'],
  meter: ['progress bar', 'gauge'],
  badge: ['tag', 'label', 'pill'],
  chip: ['tag', 'pill'],
  textarea: ['multiline', 'text area'],
  'conversation': ['chat', 'ai chat', 'chatbot'],
  'hover-card': ['link preview'],
  'bar-chart': ['graph'],
  'combo-chart': ['graph', 'line chart'],
  'stat-card': ['kpi', 'metric'],
  'resizable-group': ['split pane', 'splitter'],
};

const START = ['/docs', '/components', '/#home-title', '/playground'];
const POPULAR = ['button', 'data-table', 'dialog', 'combo-box', 'date-range-picker', 'kanban-board', 'conversation', 'editor'];

/** Among equally good matches, what people look for most comes first. */
const popularity = ({picture}: SearchEntry) => picture.type === 'component' && POPULAR.includes(picture.slug) ? 0 : 1;

export function componentEntries(components: readonly SearchComponent[]): SearchEntry[] {
  return components.map(({slug, component, category, description}) => ({
    kind: 'component', href: `/components/${slug}`, title: component, description, category,
    keywords: ALSO_CALLED[slug] ?? [], picture: {type: 'component', slug},
  }));
}

const normalize = (value: string) => value.normalize('NFKD').replace(/\p{Diacritic}/gu, '').replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const joined = (value: string) => value.replace(/ /g, '');

interface Indexed {entry: SearchEntry; title: string; words: string[]; keywords: string[]; all: string}
const indexed = new WeakMap<SearchEntry, Indexed>();
function index(entry: SearchEntry): Indexed {
  let found = indexed.get(entry);
  if (!found) {
    const title = normalize(entry.title);
    const keywords = entry.keywords.map(normalize);
    found = {entry, title, words: title.split(' '), keywords, all: [title, ...keywords, normalize(entry.description), entry.category ?? ''].join(' ')};
    indexed.set(entry, found);
  }
  return found;
}

/** Lower is better; undefined is no match. */
function score(term: string, {title, words, keywords, all}: Indexed): number | undefined {
  const whole = joined(term);
  if (joined(title) === whole) return 0;
  if (keywords.includes(term)) return 1;
  if (joined(title).startsWith(whole)) return 2;
  if (words.some(word => word.startsWith(whole))) return 3;
  if (term.length > 2 && keywords.some(keyword => keyword.startsWith(term))) return 4;
  if (joined(title).includes(whole)) return 5;
  const parts = term.split(' ');
  if (parts.length > 1 && parts.every(part => title.includes(part))) return 6;
  return term.length > 2 && parts.every(part => all.includes(part)) ? 7 : undefined;
}

export interface SearchGroup {id: string; heading: string; entries: SearchEntry[]}
const HEADINGS: Record<SearchKind, string> = {component: 'Components', page: 'Pages', docs: 'Docs', example: 'Examples'};
const LIMITS: Record<SearchKind, number> = {component: 24, page: 6, docs: 6, example: 6};

/** Results by kind, the kind with the best match first. */
export function searchSite(query: string, components: readonly SearchEntry[]): SearchGroup[] {
  const term = normalize(query);
  if (!term) return [];
  const ranked = [...components, ...PAGES, ...DOCS, ...EXAMPLES]
    .flatMap(entry => {const rank = score(term, index(entry)); return rank === undefined ? [] : [{entry, rank}];})
    .sort((a, b) => a.rank - b.rank || popularity(a.entry) - popularity(b.entry) || a.entry.title.length - b.entry.title.length || a.entry.title.localeCompare(b.entry.title, 'en'));
  const kinds = [...new Set(ranked.map(({entry}) => entry.kind))];
  return kinds.map(kind => ({id: kind, heading: HEADINGS[kind], entries: ranked.filter(({entry}) => entry.kind === kind).slice(0, LIMITS[kind]).map(({entry}) => entry)}));
}

/** What the search shows before anybody types: what you opened last, then good places to start. */
export function startGroups(components: readonly SearchEntry[], recent: readonly string[]): SearchGroup[] {
  const all = new Map([...PAGES, ...DOCS, ...EXAMPLES, ...components].map(entry => [entry.href, entry]));
  const seen = new Set<string>();
  const take = (hrefs: readonly string[], limit: number) => hrefs.flatMap(href => {
    const entry = all.get(href);
    if (!entry || seen.has(href)) return [];
    return [entry];
  }).slice(0, limit).map(entry => {seen.add(entry.href); return entry;});
  return [
    {id: 'recent', heading: 'Recent', entries: take(recent, 4)},
    {id: 'start', heading: 'Start here', entries: take(START, START.length)},
    {id: 'popular', heading: 'Popular components', entries: take(POPULAR.map(slug => `/components/${slug}`), POPULAR.length)},
  ].filter(group => group.entries.length > 0);
}

export const docsSections = DOCS.map(({href, title}) => ({href, title}));
