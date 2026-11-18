import type {SearchComponent} from './search';

/** What the components browser needs from a registry entry: enough to list, group, search and link it. */
export interface BrowseComponent extends SearchComponent {status: string; exampleCount: number}
export interface CategoryGroup {category: string; label: string; components: BrowseComponent[]}

/** The registry's categories in the order people look for them; unknown ones follow alphabetically. */
export const CATEGORY_ORDER: readonly string[] = ['actions', 'forms', 'data-display', 'navigation', 'layout', 'feedback', 'overlays'];

const byName = (a: BrowseComponent, b: BrowseComponent) => a.component.localeCompare(b.component, 'en', {sensitivity: 'base'}) || a.slug.localeCompare(b.slug);

export function categoryLabel(category: string): string {
  const text = category.replace(/-/g, ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function toBrowseComponents(entries: readonly {slug: string; component: string; category: string; description: string; status: string; examples: readonly unknown[]}[]): BrowseComponent[] {
  return entries.map(({slug, component, category, description, status, examples}) => ({slug, component, category, description, status, exampleCount: examples.length}));
}

export function groupByCategory(components: readonly BrowseComponent[]): CategoryGroup[] {
  const buckets = new Map<string, BrowseComponent[]>();
  for (const item of components) {
    const bucket = buckets.get(item.category);
    if (bucket) bucket.push(item); else buckets.set(item.category, [item]);
  }
  const known = CATEGORY_ORDER.filter(category => buckets.has(category));
  const extra = [...buckets.keys()].filter(category => !CATEGORY_ORDER.includes(category)).sort();
  return [...known, ...extra].map(category => ({category, label: categoryLabel(category), components: [...buckets.get(category)!].sort(byName)}));
}

/** The previous and next component within the same category, in the browser's sorted order. */
export function neighbors(components: readonly BrowseComponent[], slug: string): {prev: BrowseComponent | null; next: BrowseComponent | null; category: string} | null {
  const item = components.find(candidate => candidate.slug === slug);
  if (!item) return null;
  const group = groupByCategory(components).find(candidate => candidate.category === item.category)!;
  const index = group.components.findIndex(candidate => candidate.slug === slug);
  return {prev: group.components[index - 1] ?? null, next: group.components[index + 1] ?? null, category: item.category};
}

export function exampleLabel(count: number): string {
  return count === 0 ? 'No examples' : count === 1 ? '1 example' : `${count} examples`;
}
