import { manifest } from "../generated/manifest";
import type { KitManifest, ManifestComponent } from "./types";

export { manifest };
export type { AgentManifest, AgentManifestComponent, Candidate, CandidateEvent, JSONSchema7, KitManifest, ManifestAction, ManifestComponent, RuntimeManifest, RuntimeManifestComponent } from "./types";

/** Extend a project's vocabulary without changing the published base manifest. */
export function extendManifest(base: KitManifest, entries: ManifestComponent[]): KitManifest {
  const names = new Set(base.components.map((entry) => entry.name.toLowerCase()));
  const slugs = new Set(base.components.map((entry) => entry.slug.toLowerCase()));
  for (const entry of entries) {
    if (names.has(entry.name.toLowerCase()) || slugs.has(entry.slug.toLowerCase())) throw new Error(`Duplicate manifest component name or slug: ${entry.name} (${entry.slug}).`);
    names.add(entry.name.toLowerCase());
    slugs.add(entry.slug.toLowerCase());
  }
  return { ...base, components: [...base.components, ...entries] };
}

/** Look up a component by public name or slug; app manifests are optional. */
export function getComponent(name: string, source: KitManifest = manifest): ManifestComponent | undefined {
  const value = name.trim().toLowerCase();
  return source.components.find((entry) => entry.name.toLowerCase() === value || entry.slug.toLowerCase() === value);
}
