import { readdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import type { ManifestAction } from "../../src/manifest/types";

export interface ActionDeclaration {
  component: string;
  actions: Record<string, Omit<ManifestAction, "name">>;
}

/** Load only trusted, co-located declarations at build time; never import them from the core entry. */
export async function loadActionDeclarations(source: string): Promise<ActionDeclaration[]> {
  const files = (directory: string): string[] => readdirSync(directory, { withFileTypes: true }).flatMap((entry) => entry.isDirectory() ? files(join(directory, entry.name)) : entry.name.endsWith(".actions.ts") ? [join(directory, entry.name)] : []).sort();
  const declarations: ActionDeclaration[] = [];
  for (const file of files(source)) {
    const exports = await import(pathToFileURL(file).href) as Record<string, unknown>;
    const found = Object.values(exports).filter((value): value is ActionDeclaration => !!value && typeof value === "object" && "component" in value && "actions" in value);
    if (!found.length) throw new Error(`${file} must export a defineAgentActions declaration.`);
    declarations.push(...found);
  }
  return declarations;
}
