import type {ReactNode} from 'react';

/** An example as the registry documents it. */
export interface RegistryExample {name: string; description?: string; code: string; runnable?: boolean}
/** An example as the component's example module can render it live. */
export interface LiveExample {name: string; render: () => ReactNode}
/** A documented example, with its live render when one exists. */
export interface PairedExample extends RegistryExample {render: (() => ReactNode) | null}

/** Pair documented and live examples by name. A missing match stays code-only. */
export function pairExamples(registry: readonly RegistryExample[], live: readonly LiveExample[]): PairedExample[] {
  const byName = new Map<string, () => ReactNode>();
  for (const example of live) if (!byName.has(example.name)) byName.set(example.name, example.render);
  return registry.map(example => ({...example, render: byName.get(example.name) ?? null}));
}
