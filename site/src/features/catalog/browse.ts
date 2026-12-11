import type {SearchComponent} from './search';

/** What the components browser needs from a registry entry: enough to list, group, search and link it. */
export interface BrowseComponent extends SearchComponent {status: string; exampleCount: number}

export function categoryLabel(category: string): string {
  const text = category.replace(/-/g, ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function toBrowseComponents(entries: readonly {slug: string; component: string; category: string; description: string; status: string; examples: readonly unknown[]}[]): BrowseComponent[] {
  return entries.map(({slug, component, category, description, status, examples}) => ({slug, component, category, description, status, exampleCount: examples.length}));
}

export function exampleLabel(count: number): string {
  return count === 0 ? 'No examples' : count === 1 ? '1 example' : `${count} examples`;
}
