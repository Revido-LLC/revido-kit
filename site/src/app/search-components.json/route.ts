import registry from '@revido/kit/registry.json';
import type {SearchComponent} from '../../features/catalog/search';

// A file of its own, so that not every page carries the names and descriptions of every component in its HTML.
export const dynamic = 'force-static';

export function GET() {
  return Response.json(registry.components.map(({slug, component, category, description}): SearchComponent => ({slug, component, category, description})));
}
