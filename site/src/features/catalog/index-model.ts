import type {SearchComponent} from './search';
import {JOBS, assignJobs, type Job, type JobId} from './component-jobs';
import type {PreviewPolicy} from './preview-policy';
import {searchComponents} from './search';

/** A registry entry as the index shows it: the browser's fields plus its job and how it relates to a parent component. */
export interface IndexComponent extends SearchComponent {
  status: string;
  exampleCount: number;
  job: JobId;
  /** The first "when to use" line: the one-line reason to open it. */
  useWhen: string;
  /** A part of another component (an avatar's fallback, a card's action) rather than a component on its own. */
  isPart: boolean;
  parent?: {slug: string; name: string};
  parts: {slug: string; name: string}[];
  /** Registry overrides for how the preview mounts and sizes; see preview-policy. */
  previewPolicy?: PreviewPolicy;
}

interface RegistryEntry {
  slug: string;
  component: string;
  category: string;
  description: string;
  status: string;
  examples: readonly unknown[];
  whenToUse: readonly string[];
  composedWith?: string;
  hasPreview: boolean;
  previewPolicy?: PreviewPolicy;
}

const byName = (a: {component: string; slug: string}, b: {component: string; slug: string}) => a.component.localeCompare(b.component, 'en', {sensitivity: 'base'}) || a.slug.localeCompare(b.slug);

export function toIndexComponents(entries: readonly RegistryEntry[]): IndexComponent[] {
  const jobs = assignJobs(entries);
  const primaries = new Map<string, {slug: string; name: string}>();
  for (const entry of entries) if (!entry.composedWith) primaries.set(entry.component, {slug: entry.slug, name: entry.component});
  const parts = new Map<string, {slug: string; name: string}[]>();
  for (const entry of entries) {
    const parent = entry.composedWith ? primaries.get(entry.composedWith) : undefined;
    if (parent) parts.set(parent.slug, [...(parts.get(parent.slug) ?? []), {slug: entry.slug, name: entry.component}]);
  }
  return entries.map((entry): IndexComponent => {
    const parent = entry.composedWith ? primaries.get(entry.composedWith) : undefined;
    return {
      slug: entry.slug,
      component: entry.component,
      category: entry.category,
      description: entry.description,
      status: entry.status,
      exampleCount: entry.examples.length,
      job: jobs.get(entry.slug)!,
      useWhen: entry.whenToUse[0] ?? entry.description,
      isPart: Boolean(entry.composedWith),
      ...(parent ? {parent} : {}),
      parts: [...(parts.get(entry.slug) ?? [])].sort((a, b) => byName({component: a.name, slug: a.slug}, {component: b.name, slug: b.slug})),
      ...(entry.previewPolicy ? {previewPolicy: entry.previewPolicy} : {}),
    };
  }).sort(byName);
}

export interface IndexState {query: string; status: 'all' | 'stable' | 'beta'; showParts: boolean}
export const DEFAULT_STATE: IndexState = {query: '', status: 'all', showParts: false};

const MAX_QUERY = 80;
const jobIds: ReadonlySet<string> = new Set(JOBS.map(job => job.id));
const statuses: ReadonlySet<string> = new Set(['all', 'stable', 'beta']);

/** Never throws: anything unrecognised in the URL falls back to the default for that field. */
export function parseIndexState(search: string): IndexState {
  const params = new URLSearchParams(search);
  const status = params.get('status') ?? '';
  return {
    query: (params.get('q') ?? '').trim().slice(0, MAX_QUERY),
    status: statuses.has(status) ? (status as IndexState['status']) : 'all',
    showParts: params.get('parts') === '1',
  };
}

/** The group a link such as `/components?job=navigate` asks for. Every component page's breadcrumb links that way. */
export function requestedJob(search: string): JobId | null {
  const job = new URLSearchParams(search).get('job') ?? '';
  return jobIds.has(job) ? (job as JobId) : null;
}

/** A query string for the state (with its leading `?`), or an empty string when nothing differs from the default. */
export function serializeIndexState(state: IndexState): string {
  const params = new URLSearchParams();
  const query = state.query.trim().slice(0, MAX_QUERY);
  if (query) params.set('q', query);
  if (state.status !== 'all') params.set('status', state.status);
  if (state.showParts) params.set('parts', '1');
  const text = params.toString();
  return text ? `?${text}` : '';
}

export type IndexResult =
  | {mode: 'grouped'; groups: {job: Job; items: IndexComponent[]}[]; total: number}
  | {mode: 'ranked'; items: IndexComponent[]; total: number};

/** Without words to search for: the groups. With them: the best match first. A search finds parts even while they are hidden. */
export function filterComponents(items: readonly IndexComponent[], state: IndexState): IndexResult {
  const byStatus = state.status === 'all' ? items : items.filter(item => item.status === state.status);
  if (state.query.trim()) {
    const found = [...searchComponents(state.query, byStatus)];
    return {mode: 'ranked', items: found, total: found.length};
  }
  const shown = state.showParts ? byStatus : byStatus.filter(item => !item.isPart);
  const groups = JOBS.map(job => ({job, items: shown.filter(item => item.job === job.id)})).filter(group => group.items.length > 0);
  return {mode: 'grouped', groups, total: shown.length};
}

const plain = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '');

/**
 * The names the side navigation keeps while someone types: those that hold the typed letters ("datep" finds
 * DatePicker), or else those a full search finds by what they do. Spaces and dashes do not matter.
 */
export function namesMatching(items: readonly IndexComponent[], query: string): ReadonlySet<string> | null {
  if (!query.trim()) return null;
  const wanted = plain(query);
  const byLetters = wanted ? items.filter(item => plain(item.component).includes(wanted)) : [];
  return new Set((byLetters.length ? byLetters : searchComponents(query, items)).map(item => item.slug));
}

/**
 * The browsing order the rail and the previous/next links share: one group per job in display order, each job's real
 * components by name, every component immediately followed by its own parts (also by name).
 */
export function railOrder(items: readonly IndexComponent[]): {job: Job; entries: IndexComponent[]}[] {
  const bySlug = new Map(items.map(item => [item.slug, item]));
  return JOBS.map(job => {
    const real = items.filter(item => item.job === job.id && !item.isPart);
    const entries = real.flatMap(item => [item, ...item.parts.flatMap(part => bySlug.get(part.slug) ?? [])]);
    return {job, entries};
  }).filter(group => group.entries.length > 0);
}

export interface JobNeighbors {job: Job; prev: IndexComponent | null; next: IndexComponent | null}

/** The entries before and after a component in its own job's rail order; never another job's. */
export function jobNeighbors(items: readonly IndexComponent[], slug: string): JobNeighbors | null {
  for (const group of railOrder(items)) {
    const index = group.entries.findIndex(entry => entry.slug === slug);
    if (index >= 0) return {job: group.job, prev: group.entries[index - 1] ?? null, next: group.entries[index + 1] ?? null};
  }
  return null;
}
