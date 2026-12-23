/**
 * `revido add-recipe <slug>`: copies a registry recipe into the project.
 *
 * The slug resolves against `r.json` (project root, generated output, or the
 * installed package) or a local JSON path. Existing files are only replaced
 * with --force; identical files are left alone.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, isAbsolute, join, resolve } from "node:path";
import type { CliIO } from "../io";
import { generatedDir } from "./docs";

export interface RegistryFile {
  path: string;
  content: string;
  type?: string;
}

export interface RegistryItem {
  name: string;
  type?: string;
  files?: RegistryFile[];
  [key: string]: unknown;
}

export interface Registry {
  items?: Record<string, RegistryItem>;
  index?: { items?: Array<{ name: string } & Record<string, unknown>> };
  [key: string]: unknown;
}

export interface AddRecipeOptions {
  cwd: string;
  slug: string;
  force: boolean;
  dryRun: boolean;
  /** Explicit r.json path (or a path to a single recipe file). */
  registry?: string;
}

export interface AddRecipeResult {
  name: string;
  written: string[];
  unchanged: string[];
  planned: string[];
}

/** Where r.json is looked up when --registry is not passed. */
export function registryCandidates(cwd: string): string[] {
  return [
    join(cwd, "r.json"),
    join(cwd, "src", "generated", "r.json"),
    join(cwd, "node_modules", "@revido", "kit", "dist", "generated", "r.json"),
    // The copy beside this CLI, for hoisted and workspace installs.
    join(generatedDir(), "r.json"),
  ];
}

export function findRegistry(cwd: string, explicit?: string): string {
  if (explicit) {
    const path = isAbsolute(explicit) ? explicit : resolve(cwd, explicit);
    if (!existsSync(path)) throw new Error(`Registry not found at ${path}.`);
    return path;
  }
  const found = registryCandidates(cwd).find((path) => existsSync(path));
  if (!found) throw new Error("Could not find r.json. Run from a Kit project or pass --registry <path>.");
  return found;
}

export function readRegistry(path: string): Registry {
  try {
    return JSON.parse(readFileSync(path, "utf8")) as Registry;
  } catch (error) {
    throw new Error(`Could not read registry ${path}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

export function resolveRecipe(registry: Registry, slug: string): RegistryItem {
  const item = registry.items?.[slug];
  if (item) return item;
  if (registry.index?.items?.some((entry) => entry.name === slug)) {
    throw new Error(`Recipe "${slug}" is listed in r.json but has no files to copy.`);
  }
  const available = Object.keys(registry.items ?? {});
  const hint = available.length
    ? ` Available: ${available.slice(0, 8).join(", ")}${available.length > 8 ? ", …" : ""}`
    : "";
  throw new Error(`Unknown recipe "${slug}".${hint}`);
}

/** A slug in r.json, or a path to a recipe/registry JSON file. */
export function loadRecipe(cwd: string, slug: string, registryPath?: string): RegistryItem {
  const direct = resolve(cwd, slug);
  if (existsSync(direct) && direct.endsWith(".json")) {
    const parsed = JSON.parse(readFileSync(direct, "utf8")) as RegistryItem | Registry;
    if (Array.isArray((parsed as RegistryItem).files)) return parsed as RegistryItem;
    const registry = parsed as Registry;
    const item = registry.items?.[basename(direct, ".json")];
    if (item) return item;
    throw new Error(`${direct} is not a recipe file (expected { name, files } or a registry with items).`);
  }
  return resolveRecipe(readRegistry(findRegistry(cwd, registryPath)), slug);
}

export function addRecipe(options: AddRecipeOptions, io: CliIO): AddRecipeResult {
  const item = loadRecipe(options.cwd, options.slug, options.registry);
  const files = item.files ?? [];
  if (files.length === 0) throw new Error(`Recipe "${item.name}" has no files to copy.`);

  const planned: string[] = [];
  const unchanged: string[] = [];
  const conflicts: string[] = [];
  for (const file of files) {
    const target = join(options.cwd, file.path);
    if (!existsSync(target)) {
      planned.push(file.path);
    } else if (readFileSync(target, "utf8") === file.content) {
      unchanged.push(file.path);
    } else if (options.force) {
      planned.push(file.path);
    } else {
      conflicts.push(file.path);
    }
  }
  if (conflicts.length > 0) {
    throw new Error(`Refusing to overwrite ${conflicts.join(", ")}. Pass --force to replace existing files.`);
  }

  io.out(`Recipe ${item.name}: ${files.length} file(s)`);
  for (const file of unchanged) io.out(`  = ${file} (unchanged)`);
  const written: string[] = [];
  for (const file of files) {
    if (!planned.includes(file.path)) continue;
    io.out(`  ${options.dryRun ? "would write" : "+"} ${file.path}`);
    if (options.dryRun) continue;
    const target = join(options.cwd, file.path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, file.content);
    written.push(file.path);
  }
  if (options.dryRun) io.out("Dry run: no files written.");
  return { name: item.name, written, unchanged, planned };
}
