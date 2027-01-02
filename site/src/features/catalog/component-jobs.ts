/**
 * What a visitor wants to do, as the components index groups it. The registry's seven categories describe how the Kit
 * is organized; jobs describe why someone opens the page. Categories stay in the registry; the
 * gallery and the side navigation both follow the jobs.
 */
export type JobId = 'take-actions' | 'collect-input' | 'show-records' | 'chart-and-measure' | 'chat-and-assistants' | 'navigate' | 'structure-a-page' | 'feedback-and-status' | 'layer-on-top';
export interface Job {id: JobId; label: string; /** A shorter name for the jump links, where nine have to fit in one row. */ short: string; blurb: string}

/** In the order people look for them. */
export const JOBS: readonly Job[] = [
  {id: 'take-actions', label: 'Take actions', short: 'Actions', blurb: 'Buttons and commands that do something when pressed.'},
  {id: 'collect-input', label: 'Collect input', short: 'Input', blurb: 'Fields, pickers and form parts for getting information from people.'},
  {id: 'show-records', label: 'Show records', short: 'Records', blurb: 'Tables, lists and details for the things your app keeps track of.'},
  {id: 'chart-and-measure', label: 'Chart and measure', short: 'Charts', blurb: 'Charts, meters and stat cards that make numbers readable.'},
  {id: 'chat-and-assistants', label: 'Chat and assistants', short: 'Chat & AI', blurb: 'Conversations, messages and attachments for chat and AI features.'},
  {id: 'navigate', label: 'Navigate', short: 'Navigate', blurb: 'Tabs, menus and breadcrumbs that move people around the app.'},
  {id: 'structure-a-page', label: 'Structure a page', short: 'Layout', blurb: 'Pages, cards and layout pieces that hold everything else.'},
  {id: 'feedback-and-status', label: 'Give feedback and status', short: 'Feedback', blurb: 'Empty states, loading and notices that say what is going on.'},
  {id: 'layer-on-top', label: 'Layer on top', short: 'Overlays', blurb: 'Dialogs, sheets, popovers and tooltips that appear over the page.'},
];

/** A registry category's default job. */
export const CATEGORY_JOB: Record<string, JobId> = {
  actions: 'take-actions',
  forms: 'collect-input',
  'data-display': 'show-records',
  navigation: 'navigate',
  layout: 'structure-a-page',
  feedback: 'feedback-and-status',
  overlays: 'layer-on-top',
};

/**
 * Every primary component's job, placed by hand: the registry's categories describe how the Kit is organized, and
 * several of them mix jobs (`data-display` holds tables, charts and chat pieces; the chat and assistant components sit
 * in six categories). A test keeps this table equal to the registry's primary components, so a Kit release that adds one
 * fails there until it is placed, instead of landing in whatever its category implies.
 */
export const PRIMARY_JOBS: Record<string, JobId> = {
  // take-actions
  button: 'take-actions',
  'button-group': 'take-actions',
  'bulk-action-bar': 'take-actions',
  'inline-add-row': 'take-actions',
  'split-button': 'take-actions',
  toolbar: 'take-actions',
  // collect-input
  'address-fields': 'collect-input',
  calendar: 'collect-input',
  checkbox: 'collect-input',
  'checkbox-group': 'collect-input',
  'checkbox-indicator': 'collect-input',
  'color-picker': 'collect-input',
  'combo-box': 'collect-input',
  'currency-field': 'collect-input',
  'date-picker': 'collect-input',
  'date-range-picker': 'collect-input',
  'editable-title': 'collect-input',
  editor: 'collect-input',
  'editor-provider': 'collect-input',
  'editor-read-only': 'collect-input',
  'field-description': 'collect-input',
  'field-error': 'collect-input',
  'field-label': 'collect-input',
  'file-drop-zone': 'collect-input',
  input: 'collect-input',
  label: 'collect-input',
  'map-pin-picker': 'collect-input',
  'multi-combo-box': 'collect-input',
  'number-field': 'collect-input',
  'recipient-fields': 'collect-input',
  'one-time-code-field': 'collect-input',
  'map-area-editor': 'collect-input',
  'phone-field': 'collect-input',
  'country-select': 'collect-input',
  'property-editor': 'collect-input',
  'property-field': 'collect-input',
  'property-link': 'collect-input',
  'property-number': 'collect-input',
  'property-select': 'collect-input',
  'property-toggle': 'collect-input',
  'radio-group': 'collect-input',
  'radio-card': 'collect-input',
  steps: 'navigate',
  'tag-field': 'collect-input',
  'time-field': 'collect-input',
  'time-slot-picker': 'collect-input',
  'weekly-hours-editor': 'collect-input',
  'search-field': 'collect-input',
  select: 'collect-input',
  slider: 'collect-input',
  switch: 'collect-input',
  textarea: 'collect-input',
  'tier-stepper': 'collect-input',
  // show-records
  amount: 'show-records',
  'announcement-badge': 'show-records',
  avatar: 'show-records',
  'date-text': 'show-records',
  'person-name': 'show-records',
  status: 'show-records',
  badge: 'show-records',
  chip: 'show-records',
  'count-chip': 'show-records',
  'data-grid': 'show-records',
  'data-table': 'show-records',
  'description-list': 'show-records',
  icon: 'show-records',
  'inline-rich-text': 'show-records',
  'inline-status': 'show-records',
  kbd: 'show-records',
  'list-view': 'show-records',
  'map-area': 'show-records',
  'map-marker': 'show-records',
  'map-provider': 'show-records',
  'map-route': 'show-records',
  'map-split': 'show-records',
  'map-view': 'show-records',
  option: 'show-records',
  'project-card': 'show-records',
  'property-value': 'show-records',
  prose: 'show-records',
  'record-chip': 'show-records',
  'record-preview': 'show-records',
  'record-row': 'show-records',
  'review-row': 'show-records',
  'status-icon': 'show-records',
  'country-flag': 'show-records',
  table: 'show-records',
  timeline: 'show-records',
  'work-item-row': 'show-records',
  // chart-and-measure
  'bar-chart': 'chart-and-measure',
  breakdown: 'chart-and-measure',
  'combo-chart': 'chart-and-measure',
  'grouped-bar-chart': 'chart-and-measure',
  meter: 'chart-and-measure',
  'progress-ring': 'chart-and-measure',
  'stacked-bar-chart': 'chart-and-measure',
  'stat-card': 'chart-and-measure',
  'stat-group': 'chart-and-measure',
  // chat-and-assistants
  'attachment-card': 'chat-and-assistants',
  'attachment-chip': 'chat-and-assistants',
  'attachment-preview': 'chat-and-assistants',
  'audio-player': 'chat-and-assistants',
  'chat-message-actions': 'chat-and-assistants',
  'chat-reaction-picker': 'chat-and-assistants',
  'chat-reply-preview': 'chat-and-assistants',
  'chat-thread': 'chat-and-assistants',
  'citation-marker': 'chat-and-assistants',
  'context-meter': 'chat-and-assistants',
  'composer-surface': 'chat-and-assistants',
  conversation: 'chat-and-assistants',
  'conversation-empty': 'chat-and-assistants',
  'conversation-row': 'chat-and-assistants',
  'editor-composer': 'chat-and-assistants',
  'email-message': 'chat-and-assistants',
  'email-thread': 'chat-and-assistants',
  'file-preview': 'chat-and-assistants',
  'file-preview-dialog': 'chat-and-assistants',
  'launcher-button': 'chat-and-assistants',
  message: 'chat-and-assistants',
  'message-preview': 'chat-and-assistants',
  'model-picker': 'chat-and-assistants',
  'thread-header': 'chat-and-assistants',
  'typing-indicator': 'chat-and-assistants',
  'work-steps': 'chat-and-assistants',
  // navigate
  breadcrumbs: 'navigate',
  command: 'navigate',
  'command-trigger': 'navigate',
  'display-options': 'navigate',
  'filter-bar': 'navigate',
  link: 'navigate',
  'list-row-button': 'navigate',
  pagination: 'navigate',
  'segmented-control': 'navigate',
  sidebar: 'navigate',
  'sort-menu': 'navigate',
  'step-dots': 'navigate',
  tabs: 'navigate',
  // structure-a-page
  'app-frame': 'structure-a-page',
  'auth-layout': 'structure-a-page',
  accordion: 'structure-a-page',
  card: 'structure-a-page',
  'collapsible-card': 'structure-a-page',
  disclosure: 'structure-a-page',
  'section-heading': 'structure-a-page',
  'kanban-board': 'structure-a-page',
  'kit-provider': 'structure-a-page',
  'kit-theme-scope': 'structure-a-page',
  'kit-viewport-scope': 'structure-a-page',
  page: 'structure-a-page',
  'page-header': 'structure-a-page',
  'property-grid': 'structure-a-page',
  'record-section': 'structure-a-page',
  'resizable-group': 'structure-a-page',
  'responsive-panel': 'structure-a-page',
  separator: 'structure-a-page',
  slot: 'structure-a-page',
  'view-toolbar': 'structure-a-page',
  // feedback-and-status
  callout: 'feedback-and-status',
  'draft-status': 'feedback-and-status',
  'empty-state': 'feedback-and-status',
  notice: 'feedback-and-status',
  'progress-pill': 'feedback-and-status',
  reveal: 'feedback-and-status',
  'setup-checklist': 'feedback-and-status',
  skeleton: 'feedback-and-status',
  spinner: 'feedback-and-status',
  toaster: 'feedback-and-status',
  'top-progress-bar': 'feedback-and-status',
  // layer-on-top
  'alert-dialog': 'layer-on-top',
  dialog: 'layer-on-top',
  'hover-card': 'layer-on-top',
  'image-viewer': 'layer-on-top',
  menu: 'layer-on-top',
  'overlay-host': 'layer-on-top',
  peek: 'layer-on-top',
  popover: 'layer-on-top',
  'record-drawer': 'layer-on-top',
  sheet: 'layer-on-top',
  tooltip: 'layer-on-top',
};

/** The components most people reach for first. Curated: the site has no usage data. */
export const START_HERE: readonly string[] = ['button', 'data-table', 'input', 'select', 'date-picker', 'tabs', 'dialog', 'sheet', 'card', 'stat-card', 'conversation', 'bar-chart'];

interface JobEntry {slug: string; component: string; category: string; composedWith?: string}

const categoryJob = (category: string): JobId => (Object.hasOwn(CATEGORY_JOB, category) ? CATEGORY_JOB[category]! : 'show-records');
const primaryJob = (entry: JobEntry): JobId => (Object.hasOwn(PRIMARY_JOBS, entry.slug) ? PRIMARY_JOBS[entry.slug]! : categoryJob(entry.category));

/** Every entry's job: primaries by table, parts inherit their parent's, and anything unknown still gets a sensible one. */
export function assignJobs(entries: readonly JobEntry[]): Map<string, JobId> {
  const byComponent = new Map<string, JobId>();
  for (const entry of entries) if (!entry.composedWith) byComponent.set(entry.component, primaryJob(entry));
  return new Map(entries.map(entry => [entry.slug, entry.composedWith ? byComponent.get(entry.composedWith) ?? categoryJob(entry.category) : primaryJob(entry)]));
}
