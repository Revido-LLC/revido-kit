import type {JobId} from './component-jobs';
import type {IndexComponent} from './index-model';

/** A full row of the gallery holds this many columns. */
export const COLUMNS = 12;

/** The width of a preview that fills its stage to the edges, such as a map. */
export const FILL = 9999;

export type PosterColor = 'cobalt' | 'mint' | 'lime' | 'coral';

/** How one component stands in the gallery. */
export interface Tile {
  /** Columns of the twelve it takes: a table is wide, a switch is small. */
  span: number;
  /** What it is for, in a few words. Falls back to the registry's own text. */
  line?: string;
  /** Width in pixels the preview gets, as far as the tile has it. Without one it keeps its natural width. */
  width?: number;
  /** Pixels below which the tile goes to a row of its own, for a component that cannot get narrower. */
  min?: number;
  /** A tall preview starts at the top and runs off the lower edge, instead of standing in the middle. */
  crop?: boolean;
  /** A colored block around the one big live thing of a group. */
  poster?: PosterColor;
  /** How it stands on a phone, when it is not simply a small tile. */
  onPhone?: OnPhone;
  /** Height in pixels of its tile on a phone, for a preview that ends with what it is about, such as buttons. */
  phoneHeight?: number;
}

type Entry = [slug: string, span: number, line: string, options?: Omit<Tile, 'span' | 'line'>];
interface Row {/** Height of the preview area in pixels. Known before anything loads, so nothing moves. */ height: number; tiles: readonly Entry[]}

/** Rows by hand, in the order people scroll them. A test checks that every row is exactly full. */
const ROWS: Record<JobId, readonly Row[]> = {
  'take-actions': [
    {height: 220, tiles: [['button', 5, 'The main action, and quieter ones next to it'], ['split-button', 4, 'One action, with more behind it'], ['button-group', 3, 'Actions that belong together']]},
    {height: 280, tiles: [['bulk-action-bar', 5, 'Act on every selected row at once', {width: 400, phoneHeight: 168}], ['toolbar', 4, 'Filter, sort and display above a list', {min: 332, phoneHeight: 84}], ['inline-add-row', 3, 'Add records by name', {width: 240}]]},
  ],
  'collect-input': [
    {height: 360, tiles: [['select', 4, 'Pick one from a list', {width: 260}], ['calendar', 4, 'Pick a day on the page itself', {min: 332}], ['combo-box', 4, 'Search a long list and pick one', {width: 260, phoneHeight: 204}]]},
    {height: 180, tiles: [['input', 3, 'Text, with label and help built in', {width: 232}], ['number-field', 3, 'Numbers with steps and limits', {width: 200}], ['currency-field', 3, 'Money, typed or pasted', {width: 200}], ['textarea', 3, 'Notes longer than a line', {width: 232}]]},
    {height: 200, tiles: [['checkbox-group', 3, 'Several choices under one label'], ['radio-group', 3, 'One of a few visible choices', {width: 232}], ['switch', 3, 'A setting that saves at once', {width: 232}], ['slider', 3, 'An approximate value', {width: 220}]]},
    {height: 400, tiles: [['radio-card', 4, 'Choices with a description and a price', {width: 300}], ['address-fields', 4, 'An address that fits its country', {width: 300, crop: true}], ['weekly-hours-editor', 4, 'Opening hours for every day', {width: 320, crop: true}]]},
    {height: 380, tiles: [['time-slot-picker', 4, 'Book one of the free times'], ['file-drop-zone', 4, 'Drop files or choose them', {width: 300}], ['color-picker', 4, 'A color, free or from presets']]},
    {height: 180, tiles: [['date-picker', 4, 'A date with a calendar behind it', {width: 220}], ['date-range-picker', 5, 'From one day to another', {phoneHeight: 96}], ['time-field', 3, 'A time of day', {width: 180}]]},
    {height: 180, tiles: [['phone-field', 4, 'A phone number with its country', {width: 300, min: 348, phoneHeight: 96}], ['country-select', 4, 'Every country, with its flag', {width: 280, min: 348}], ['one-time-code-field', 4, 'The code from a text message']]},
    {height: 180, tiles: [['recipient-fields', 5, 'To, Cc and Bcc', {width: 420}], ['multi-combo-box', 4, 'Search and pick several', {width: 320}], ['tag-field', 3, 'Words people type freely', {width: 232}]]},
    {height: 300, tiles: [['editor', 7, 'Rich text with mentions and tasks', {width: 560}], ['editor-read-only', 5, 'The same text, only to read', {width: 400}]]},
    {height: 320, tiles: [['map-pin-picker', 6, 'Set one exact point', {width: FILL}], ['map-area-editor', 6, 'Draw a delivery zone', {width: FILL}]]},
    {height: 180, tiles: [['search-field', 3, 'Filter a list in place', {width: 232}], ['editable-title', 3, 'Rename a record where it stands'], ['tier-stepper', 3, 'Step between a few sizes'], ['checkbox', 3, 'Yes or no in a form']]},
    {height: 170, tiles: [['property-select', 3, 'One property of a record'], ['property-number', 3, 'Hours or points in a record', {width: 130}], ['property-toggle', 2, 'Switch a property'], ['checkbox-indicator', 2, 'The check mark alone'], ['property-link', 2, 'An address to open', {width: 150}]]},
    {height: 230, tiles: [['property-field', 4, 'A label beside its control', {width: 300}], ['property-editor', 4, 'Short rich text in a record', {width: 300, min: 380}], ['editor-provider', 4, 'What people can mention in an editor', {width: 320}]]},
    {height: 180, tiles: [['field-label', 3, 'The label of your own field', {width: 232}], ['field-description', 3, 'Help under a field', {width: 232}], ['field-error', 3, 'What to correct', {width: 232}], ['label', 3, 'The name of a control', {width: 232}]]},
  ],
  'show-records': [
    {height: 410, tiles: [['data-table', 12, 'Sort, select and page through records', {width: 1040, poster: 'mint'}]]},
    {height: 180, tiles: [['badge', 3, 'What kind it is, or what state'], ['avatar', 3, 'A person or a company'], ['person-name', 3, 'A name with its picture'], ['chip', 3, 'A value people can remove', {width: 240}]]},
    {height: 340, tiles: [['list-view', 7, 'Rows with status, owner and keys', {width: 560}], ['timeline', 5, 'What happened, and when', {width: 380}]]},
    {height: 320, tiles: [['data-grid', 7, 'Edit records like a spreadsheet', {width: 560, crop: true}], ['description-list', 5, 'Facts as terms and values', {width: 380}]]},
    {height: 180, tiles: [['status', 4, 'The state of anything, defined once'], ['status-icon', 3, 'How far a task is'], ['amount', 3, 'Money with the right sign'], ['count-chip', 2, 'How many there are']]},
    {height: 400, tiles: [['map-split', 8, 'A list beside its places on a map', {width: FILL}], ['map-marker', 4, 'A numbered pin', {width: FILL}]]},
    {height: 260, tiles: [['map-view', 4, 'Where your records are', {width: FILL}], ['map-route', 4, 'The line between stops', {width: FILL}], ['map-area', 4, 'A zone or a region', {width: FILL}]]},
    {height: 260, tiles: [['project-card', 4, 'A project in a grid', {width: 300}], ['record-preview', 4, 'A record in short', {width: 300}], ['review-row', 4, 'Check before it is sent', {width: 340}]]},
    {height: 270, tiles: [['table', 6, 'A small table without controls', {width: 480}], ['record-row', 6, 'Mixed records in one list', {width: 480}]]},
    {height: 190, tiles: [['work-item-row', 6, 'Tasks inside a record', {width: 500}], ['property-value', 3, 'A fact beside its icon'], ['kbd', 3, 'The keys to press']]},
    {height: 170, tiles: [['icon', 3, 'One icon in every size and tone'], ['date-text', 3, 'A date the way people say it'], ['country-flag', 3, 'A flag beside a country'], ['inline-status', 3, 'A quiet remark on a value']]},
    {height: 250, tiles: [['prose', 4, 'Headings, lists and quotes', {width: 300}], ['option', 4, 'One look for every choice', {width: 260}], ['map-provider', 4, 'Your map key, set once', {width: FILL}]]},
    {height: 160, tiles: [['announcement-badge', 4, 'Something new, with a link'], ['inline-rich-text', 4, 'Links and bold inside a line'], ['record-chip', 4, 'A record named in a sentence']]},
  ],
  'chart-and-measure': [
    {height: 400, tiles: [['combo-chart', 12, 'Bars and lines on one scale', {width: 980, poster: 'lime'}]]},
    {height: 340, tiles: [['bar-chart', 4, 'Compare values side by side', {width: 320}], ['grouped-bar-chart', 4, 'Two measures per month', {width: 320}], ['stacked-bar-chart', 4, 'A whole and its parts', {width: 320}]]},
    {height: 220, tiles: [['progress-ring', 4, 'How much is used'], ['stat-card', 3, 'One number that matters', {width: 220}], ['meter', 5, 'Progress toward a limit', {width: 380}]]},
    {height: 220, tiles: [['stat-group', 6, 'Three numbers in a row', {width: 480}], ['breakdown', 6, 'How a total is made', {width: 400}]]},
  ],
  'chat-and-assistants': [
    {height: 500, tiles: [['conversation', 12, 'A chat that stays at the newest message', {width: 820, poster: 'cobalt'}]]},
    {height: 340, tiles: [['chat-thread', 4, 'Messages between people', {width: 340}], ['conversation-row', 4, 'An inbox, one row per chat', {width: 340}], ['conversation-empty', 4, 'The start of a new chat']]},
    {height: 230, tiles: [['message', 5, 'One question or one answer', {width: 420}], ['work-steps', 4, 'What the assistant did'], ['typing-indicator', 3, 'A reply is coming']]},
    {height: 300, tiles: [['email-thread', 6, 'Emails that belong together', {width: 520}], ['email-message', 6, 'One email, ready to read', {width: 480}]]},
    {height: 220, tiles: [['editor-composer', 5, 'Write a comment and mention people', {width: 420}], ['composer-surface', 4, 'A reply that waits for you', {width: 340, phoneHeight: 196}], ['message-preview', 3, 'Look before you send', {width: 230}]]},
    {height: 190, tiles: [['chat-message-actions', 4, 'React, reply and more', {width: 300}], ['chat-reaction-picker', 4, 'Answer with an emoji'], ['chat-reply-preview', 4, 'What you are replying to', {width: 300}]]},
    {height: 170, tiles: [['audio-player', 4, 'A voice message with its wave', {width: 320}], ['attachment-card', 4, 'A file that was sent'], ['attachment-chip', 4, 'A file while it uploads', {width: 220}]]},
    {height: 320, tiles: [['file-preview', 4, 'See a file without opening it', {width: FILL}], ['file-preview-dialog', 4, 'A file in a dialog', {width: 320}], ['attachment-preview', 4, 'An attachment in full', {width: 320}]]},
    {height: 260, tiles: [['model-picker', 4, 'Choose the AI model', {width: 280}], ['thread-header', 5, 'Who it is, and what to do', {width: 420}], ['context-meter', 3, 'Room left in the chat']]},
    {height: 170, tiles: [['launcher-button', 6, 'Open the assistant from anywhere'], ['citation-marker', 6, 'The source of a claim']]},
  ],
  navigate: [
    {height: 400, tiles: [['command', 7, 'Find and do anything by typing', {width: 520}], ['sidebar', 5, 'The main navigation of an app', {width: 240}]]},
    {height: 170, tiles: [['tabs', 5, 'Sections of one page', {width: 360, phoneHeight: 84}], ['segmented-control', 4, 'Switch between views'], ['step-dots', 3, 'Where you are in a tour']]},
    {height: 300, tiles: [['filter-bar', 4, 'Narrow a list by its properties', {width: 320}], ['sort-menu', 4, 'Put a list in order', {width: 230}], ['display-options', 4, 'How a list looks', {width: 280}]]},
    {height: 170, tiles: [['steps', 7, 'Progress through a long form', {width: 540, phoneHeight: 84}], ['pagination', 5, 'Move through pages', {width: 380}]]},
    {height: 190, tiles: [['list-row-button', 4, 'A row that opens something', {width: 320}], ['breadcrumbs', 3, 'The way back up'], ['command-trigger', 3, 'The button that opens search', {width: 220}], ['link', 2, 'To another page']]},
  ],
  'structure-a-page': [
    {height: 472, tiles: [['kanban-board', 12, 'Work in columns, one per status', {width: 1008, poster: 'coral', crop: true}]]},
    {height: 380, tiles: [['app-frame', 7, 'Sidebar, header and page in one', {width: FILL}], ['auth-layout', 5, 'Sign in and set up', {width: 340}]]},
    {height: 270, tiles: [['card', 4, 'A box for one subject', {width: 320}], ['collapsible-card', 4, 'A card that folds away', {width: 320}], ['accordion', 4, 'Details people open when needed', {width: 320}]]},
    {height: 260, tiles: [['resizable-group', 6, 'Panes people can resize', {width: 500}], ['page', 6, 'The frame of every page', {width: 500}]]},
    {height: 160, tiles: [['page-header', 6, 'The title and its actions', {width: 500}], ['view-toolbar', 6, 'Search, filter and display', {width: 500}]]},
    {height: 220, tiles: [['record-section', 4, 'A list inside a record', {width: 300}], ['disclosure', 4, 'One line that opens', {width: 300}], ['property-grid', 4, 'Properties on one track', {width: 320}]]},
    {height: 240, tiles: [['kit-viewport-scope', 6, 'An app that fits its place on the page', {width: 380}], ['kit-theme-scope', 6, 'Another theme inside your page']]},
    {height: 180, tiles: [['section-heading', 5, 'A heading with count and action', {width: 380}], ['responsive-panel', 4, 'A panel here, a sheet on a phone', {width: 300}], ['separator', 3, 'A thin line between parts']]},
    {height: 180, tiles: [['kit-provider', 7, 'Theme, language and links for all'], ['slot', 5, 'Kit looks on your own element']]},
  ],
  'feedback-and-status': [
    {height: 420, tiles: [['callout', 7, 'Something people should know', {width: 520}], ['setup-checklist', 5, 'What is left to set up', {width: 400}]]},
    {height: 260, tiles: [['empty-state', 4, 'Nothing here yet, and what to do', {phoneHeight: 188}], ['toaster', 4, 'A short confirmation', {width: 320}], ['skeleton', 4, 'The shape of what is loading', {width: 300}]]},
    {height: 170, tiles: [['notice', 4, 'A short remark that stays', {width: 300}], ['progress-pill', 3, 'How far something is'], ['spinner', 2, 'Busy'], ['draft-status', 3, 'Whether your text is saved']]},
    {height: 180, tiles: [['top-progress-bar', 6, 'The next page is on its way', {width: 500}], ['reveal', 6, 'Content that fades in once', {width: 400}]]},
  ],
  'layer-on-top': [
    {height: 360, tiles: [['dialog', 7, 'One short task in the middle', {width: 440}], ['menu', 5, 'Actions behind a button', {width: 240}]]},
    {height: 400, tiles: [['sheet', 4, 'Edit beside the page', {width: FILL}], ['record-drawer', 4, 'A full record beside its list', {width: FILL}], ['peek', 4, 'A quick look at a row', {width: FILL}]]},
    {height: 240, tiles: [['alert-dialog', 5, 'Ask before it is too late', {width: 380, phoneHeight: 194}], ['hover-card', 4, 'A preview on hover', {width: 300}], ['tooltip', 3, 'The name of an icon']]},
    {height: 310, tiles: [['popover', 4, 'A small form at its button', {width: 260, phoneHeight: 186}], ['image-viewer', 4, 'Photos, large', {width: FILL}], ['overlay-host', 4, 'Menus that stay in their dialog', {width: 300}]]},
  ],
};

const PLACES = new Map(Object.values(ROWS).flat().flatMap(row => row.tiles).map((entry, order) => [entry[0], {order, entry}]));
const HEIGHTS = new Map(Object.values(ROWS).flat().flatMap(row => row.tiles.map(([slug]) => [slug, row.height] as const)));
/** A component nobody placed yet: a new one from a Kit release still gets a sensible tile. */
const UNPLACED = {span: 4, height: 240};
/** A part shows no preview, so its tile is only as tall as its words. */
const PART = {span: 3, height: 0};

/**
 * How a tile stands on a phone, where every preview keeps its real size. Without an entry it is half as wide as the
 * screen and holds a small component whole. `wide` takes the whole width, `low` too, for what is broad but not tall.
 * `window` is a whole window, which takes the full row on a tablet too.
 * `start` is a small tile that shows a big component from where reading starts, as narrow as the component gets.
 */
export type OnPhone = 'wide' | 'low' | 'window' | 'start';
const ON_PHONE: Record<OnPhone, readonly string[]> = {
  wide: [
    'bulk-action-bar', 'calendar', 'combo-box', 'radio-card', 'address-fields', 'weekly-hours-editor', 'time-slot-picker', 'file-drop-zone', 'editor', 'map-pin-picker',
    'list-view', 'timeline', 'data-grid', 'map-split', 'review-row', 'table', 'record-row', 'bar-chart', 'grouped-bar-chart', 'stacked-bar-chart', 'breakdown',
    'chat-thread', 'conversation-empty', 'conversation-row', 'email-thread', 'editor-composer', 'composer-surface', 'file-preview',
    'sidebar', 'filter-bar', 'display-options', 'auth-layout', 'setup-checklist', 'empty-state',
    'menu', 'sheet', 'record-drawer', 'alert-dialog', 'popover',
  ],
  low: ['toolbar', 'tabs', 'color-picker', 'description-list', 'date-range-picker', 'phone-field', 'property-field', 'property-editor', 'work-item-row', 'project-card', 'thread-header', 'steps', 'property-grid', 'tier-stepper', 'page-header'],
  window: ['app-frame'],
  start: ['stat-card', 'record-preview', 'card', 'collapsible-card', 'accordion', 'resizable-group', 'page', 'kit-viewport-scope', 'peek', 'hover-card', 'overlay-host', 'email-message', 'toaster'],
};
const onPhone = new Map(Object.entries(ON_PHONE).flatMap(([how, slugs]) => slugs.map(slug => [slug, how as OnPhone] as const)));

export const placedSlugs = (): string[] => [...PLACES.keys()];

export function tileOf(component: Pick<IndexComponent, 'slug' | 'isPart'>): Tile {
  if (component.isPart) return {span: PART.span};
  const entry = PLACES.get(component.slug)?.entry;
  return entry ? {span: entry[1], line: entry[2], ...entry[3], ...(onPhone.has(component.slug) ? {onPhone: onPhone.get(component.slug)!} : {})} : {span: UNPLACED.span};
}

const heightOf = (component: IndexComponent) => component.isPart ? PART.height : HEIGHTS.get(component.slug) ?? UNPLACED.height;

export interface GalleryRow {
  height: number;
  items: {component: IndexComponent; tile: Tile}[];
  /** Columns left over at the end of the last row, kept empty so its tiles do not grow out of proportion. */
  rest: number;
}

/** In the order of the rows above; what is not placed there comes after it, and parts come last. */
export function galleryOrder(components: readonly IndexComponent[]): IndexComponent[] {
  const place = (component: IndexComponent) => component.isPart ? Infinity : PLACES.get(component.slug)?.order ?? Number.MAX_SAFE_INTEGER;
  return components.map((component, index) => ({component, index, order: place(component)}))
    .sort((a, b) => (a.order === b.order ? a.index - b.index : a.order - b.order)).map(({component}) => component);
}

/** Fills rows of twelve columns in the order given. A row is as tall as its tallest tile, and parts never share one with previews. */
function fill(entries: readonly {component: IndexComponent; tile: Tile; height: number}[]): GalleryRow[] {
  const rows: GalleryRow[] = [];
  for (const {component, tile, height} of entries) {
    const last = rows.at(-1);
    if (last && tile.span <= last.rest && (height === 0) === (last.height === 0)) {
      last.items.push({component, tile});
      last.rest -= tile.span;
      last.height = Math.max(last.height, height);
    } else rows.push({height, items: [{component, tile}], rest: COLUMNS - tile.span});
  }
  return rows;
}

/** A group: its rows as placed by hand, then whatever is new, then its parts. */
export function packRows(components: readonly IndexComponent[]): GalleryRow[] {
  const rows = fill(galleryOrder(components).map(component => ({component, tile: tileOf(component), height: heightOf(component)})));
  // Only the last row, or the last one before the parts, may stay open. Another one stretches over a small gap.
  return rows.map((row, index) => {
    const next = rows[index + 1];
    return next && (next.height === 0) === (row.height === 0) && row.rest <= 4 ? {...row, rest: 0} : row;
  });
}

const RESULT = {span: 4, height: 260};

/**
 * Search results: even tiles, three in a row, so the eye can go down the ranking. Components and parts stand in rows
 * of their own, and the kind of the best match comes first.
 */
export function resultRows(ranked: readonly IndexComponent[]): GalleryRow[] {
  const entry = (component: IndexComponent) => {
    const {line, width, crop, onPhone, phoneHeight} = tileOf(component);
    return component.isPart
      ? {component, tile: {span: PART.span}, height: PART.height}
      : {component, tile: {span: RESULT.span, line, width, crop: crop || heightOf(component) > RESULT.height, ...(onPhone ? {onPhone} : {}), ...(phoneHeight ? {phoneHeight} : {})}, height: RESULT.height};
  };
  const whole = ranked.filter(component => !component.isPart).map(entry);
  const parts = ranked.filter(component => component.isPart).map(entry);
  return (ranked[0]?.isPart ? [parts, whole] : [whole, parts]).flatMap(fill);
}

/** Tiles that share rows of two beside each other, such as the related components: all as high as the tallest needs, up to a limit. */
export const sharedHeight = (slugs: readonly string[]): number => Math.min(340, Math.max(200, ...slugs.map(slug => HEIGHTS.get(slug) ?? UNPLACED.height)));
