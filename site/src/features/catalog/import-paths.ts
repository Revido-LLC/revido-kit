import type {ImportPaths} from './component-doc-helpers';

interface Entry {component: string; slug: string; importPath?: string; isTypeOnly?: boolean; subcomponents: readonly string[]; related: readonly string[]; composedWith?: string; examples: readonly {code: string}[]}

/**
 * Where the names on one component's page are imported from: itself, its parts and neighbours, and whatever its examples
 * use. Only those, because the map travels with the page.
 */
export function importPathsFor(component: Entry, all: readonly Entry[], stage = ''): ImportPaths {
  const exported = new Map<string, string>();
  for (const entry of all) for (const name of entry.isTypeOnly ? entry.subcomponents : [entry.component, ...entry.subcomponents]) {
    if (!exported.has(name) || name === entry.component) exported.set(name, entry.importPath ?? '@revido/kit');
  }
  const wanted = new Set(['Button', 'Icon', component.component, ...component.subcomponents, ...component.related]);
  for (const entry of all) if (entry.composedWith && entry.composedWith === component.composedWith) wanted.add(entry.component);
  if (component.composedWith) wanted.add(component.composedWith);
  for (const code of [stage, ...component.examples.map(example => example.code)]) for (const [, name] of code.matchAll(/(?:<|\b)([A-Z]\w*|(?:create|use)[A-Z]\w*)/g)) wanted.add(name!);
  return Object.fromEntries([...wanted].flatMap(name => exported.has(name) ? [[name, exported.get(name)!]] : []));
}
