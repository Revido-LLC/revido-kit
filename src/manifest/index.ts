import { manifest } from "../generated/manifest";
import type { KitManifest, ManifestComponent } from "./types";

export { manifest };
export type { AgentManifest, AgentManifestComponent, Candidate, CandidateEvent, JSONSchema7, KitManifest, ManifestAction, ManifestComponent, RuntimeManifest, RuntimeManifestComponent } from "./types";

/**
 * Extend a project's vocabulary without changing the published base manifest. In the browser, start from the small one:
 * `runtimeManifest` of `/compose` for `KitRenderer`, `agentManifest` of `/agent` for `AgentBridge`.
 */
export function extendManifest<M extends { components: { name: string; slug?: string }[] }>(base: M, entries: M["components"]): M {
  // The small manifests have no slugs.
  const idsOf = (entry: { name: string; slug?: string }) => [`name ${entry.name}`, ...(entry.slug ? [`slug ${entry.slug}`] : [])].map((id) => id.toLowerCase());
  const taken = new Set(base.components.flatMap(idsOf));
  for (const entry of entries) {
    const duplicate = idsOf(entry).find((id) => taken.has(id));
    if (duplicate) throw new Error(`Duplicate manifest component ${duplicate}.`);
    idsOf(entry).forEach((id) => taken.add(id));
  }
  return { ...base, components: [...base.components, ...entries] };
}

/** Look up a component by public name or slug; app manifests are optional. */
export function getComponent(name: string, source: KitManifest = manifest): ManifestComponent | undefined {
  const value = name.trim().toLowerCase();
  return source.components.find((entry) => entry.name.toLowerCase() === value || entry.slug.toLowerCase() === value);
}
