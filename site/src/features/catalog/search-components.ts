import type {SearchComponent} from './search';

/** Every component with its name and description, for a search. A file of its own, so that no page carries it. */
export async function loadSearchComponents(): Promise<readonly SearchComponent[]> {
  const response = await fetch('/search-components.json');
  if (!response.ok) throw new Error('The list of components did not load');
  return response.json() as Promise<readonly SearchComponent[]>;
}
