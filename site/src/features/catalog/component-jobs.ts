/**
 * What a visitor wants to do, as the components index groups it. The registry's seven categories describe how the Kit
 * is organised; jobs describe why someone opens the page. Categories stay in the registry and in the rail until the
 * rail moves to jobs too.
 */
export type JobId = 'take-actions' | 'collect-input' | 'show-records' | 'chart-and-measure' | 'chat-and-assistants' | 'navigate' | 'structure-a-page' | 'feedback-and-status' | 'layer-on-top';
export interface Job {id: JobId; label: string; /** A shorter name for filter chips, where a row of ten has to fit. */ short: string; blurb: string}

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
 * `data-display` holds 41 primary components that serve three different jobs, so each is placed by hand. A test keeps
 * this table equal to the registry's primary data-display components: a Kit release that adds one fails there instead
 * of landing in the wrong group.
 */
export const DATA_DISPLAY_JOBS: Record<string, JobId> = {
  'attachment-card': 'chat-and-assistants',
  'attachment-chip': 'chat-and-assistants',
  'chat-reply-preview': 'chat-and-assistants',
  'chat-thread': 'chat-and-assistants',
  'citation-marker': 'chat-and-assistants',
  'context-meter': 'chat-and-assistants',
  conversation: 'chat-and-assistants',
  'file-preview': 'chat-and-assistants',
  message: 'chat-and-assistants',
  'message-preview': 'chat-and-assistants',
  'bar-chart': 'chart-and-measure',
  breakdown: 'chart-and-measure',
  'grouped-bar-chart': 'chart-and-measure',
  meter: 'chart-and-measure',
  'stacked-bar-chart': 'chart-and-measure',
  'stat-card': 'chart-and-measure',
  'stat-group': 'chart-and-measure',
  amount: 'show-records',
  avatar: 'show-records',
  badge: 'show-records',
  'count-chip': 'show-records',
  'data-grid': 'show-records',
  'data-table': 'show-records',
  'description-list': 'show-records',
  icon: 'show-records',
  'inline-rich-text': 'show-records',
  'inline-status': 'show-records',
  kbd: 'show-records',
  'list-view': 'show-records',
  option: 'show-records',
  'project-card': 'show-records',
  'property-value': 'show-records',
  prose: 'show-records',
  'record-chip': 'show-records',
  'record-preview': 'show-records',
  'record-row': 'show-records',
  'review-row': 'show-records',
  'status-icon': 'show-records',
  table: 'show-records',
  timeline: 'show-records',
  'work-item-row': 'show-records',
};

/** The components most people reach for first. Curated: the site has no usage data. */
export const START_HERE: readonly string[] = ['button', 'data-table', 'input', 'select', 'date-picker', 'tabs', 'dialog', 'sheet', 'card', 'stat-card', 'conversation', 'bar-chart'];

interface JobEntry {slug: string; component: string; category: string; composedWith?: string}

const categoryJob = (category: string): JobId => (Object.hasOwn(CATEGORY_JOB, category) ? CATEGORY_JOB[category]! : 'show-records');
const primaryJob = (entry: JobEntry): JobId => (entry.category === 'data-display' && Object.hasOwn(DATA_DISPLAY_JOBS, entry.slug) ? DATA_DISPLAY_JOBS[entry.slug]! : categoryJob(entry.category));

/** Every entry's job: primaries by table, parts inherit their parent's, and anything unknown still gets a sensible one. */
export function assignJobs(entries: readonly JobEntry[]): Map<string, JobId> {
  const byComponent = new Map<string, JobId>();
  for (const entry of entries) if (!entry.composedWith) byComponent.set(entry.component, primaryJob(entry));
  return new Map(entries.map(entry => [entry.slug, entry.composedWith ? byComponent.get(entry.composedWith) ?? categoryJob(entry.category) : primaryJob(entry)]));
}
