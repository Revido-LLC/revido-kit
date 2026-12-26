import registry from '@revido/kit/registry.json';
import {workflowExamples} from '../examples/workflow-examples';

export interface PlaygroundEntry {slug: string; name: string; parent?: string; isScreen?: boolean}

// A part has no preview of its own, so it is shown inside the component it belongs to.
const parents = new Map(registry.components.flatMap(({slug, subcomponents}) => subcomponents.map(part => [part, slug] as const)));

/** Everything the editor can show: whole screens first, then every component. */
export const playgroundEntries: readonly PlaygroundEntry[] = [
  ...workflowExamples.map(({slug, title}) => ({slug, name: title, isScreen: true})),
  ...registry.components.map(({slug, component}) => ({slug, name: component, parent: parents.get(component)})),
];
