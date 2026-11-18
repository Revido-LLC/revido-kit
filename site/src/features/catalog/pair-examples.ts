import type {ReactNode} from 'react';

/** An example as the registry documents it. */
export interface RegistryExample {name: string; description?: string; code: string}
/** An example as the component's example module can render it live. */
export interface LiveExample {name: string; render: () => ReactNode}
/** A documented example, with its live render when one exists. */
export interface PairedExample extends RegistryExample {render: (() => ReactNode) | null}

/**
 * Pair each documented example with the live example of the same name, keeping the registry's order.
 * When nothing matches, the component's single preview stands in for the first example so a block is never
 * empty just because the names drifted; a component with no preview at all gets code-only blocks.
 */
export function pairExamples(registry: readonly RegistryExample[], live: readonly LiveExample[], preview: (() => ReactNode) | null): PairedExample[] {
  const byName = new Map<string, () => ReactNode>();
  for (const example of live) if (!byName.has(example.name)) byName.set(example.name, example.render);
  const paired = registry.map<PairedExample>(example => ({...example, render: byName.get(example.name) ?? null}));
  if (preview && paired.length > 0 && paired.every(example => example.render === null)) paired[0] = {...paired[0]!, render: preview};
  return paired;
}
