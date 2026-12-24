/**
 * `revido init`: points an app's global stylesheet at the Kit.
 *
 * Detects Next.js vs Vite and the package manager from lockfiles, prints the
 * file changes, then idempotently adds `@import "@revido/kit/css";` (never a
 * second copy, and pre-existing duplicates are collapsed) and, before it,
 * `@import "tailwindcss";` when no stylesheet loads Tailwind yet. When another
 * stylesheet loads Tailwind, the Kit import goes there: Tailwind builds the
 * Kit's styles only in the stylesheet that loads both.
 */
import { type Dirent, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import type { CliIO } from "../io";

export const KIT_CSS_IMPORT = '@import "@revido/kit/css";';

export const TAILWIND_CSS_IMPORT = '@import "tailwindcss";';

const KIT_CSS_IMPORT_REGEX = /@import\s+(["'])@revido\/kit\/css\1\s*;?/g;

export type Framework = "next" | "vite" | "unknown";
export type PackageManager = "pnpm" | "npm" | "yarn" | "bun";

export const FRAMEWORK_LABEL: Record<Framework, string> = {
  next: "Next.js",
  vite: "Vite",
  unknown: "Unknown (generic)",
};

export interface InitOptions {
  cwd: string;
  yes: boolean;
  dryRun: boolean;
}

export interface InitResult {
  framework: Framework;
  packageManager: PackageManager;
  cssFile: string;
  /** The stylesheet needed (or would need) an edit. */
  changed: boolean;
  /** The user declined the prompt. */
  skipped: boolean;
  dryRun: boolean;
}

export interface EnsureImportResult {
  content: string;
  changed: boolean;
  removedDuplicates: number;
}

/** Blanks out comments but keeps every offset, so matches still point into the original text. */
function withoutComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?(?:\*\/|$)/g, (comment) => comment.replace(/[^\r\n]/g, " "));
}

function kitCssImports(css: string): RegExpMatchArray[] {
  return [...withoutComments(css).matchAll(new RegExp(KIT_CSS_IMPORT_REGEX))];
}

/** What a stylesheet imports, in order. */
function importTargets(css: string): string[] {
  return [...withoutComments(css).matchAll(/@import\s+(?:url\(\s*)?["']?([^"')\s;]+)/g)].map((match) => match[1]!);
}

/** `tailwindcss`, or one of its own stylesheets (`tailwindcss/theme.css`); not a package such as `tailwindcss-animate`. */
const isTailwind = (target: string) => /^tailwindcss(?:\/|$)/.test(target);

/** A file's text; empty when it cannot be read. */
function readStylesheet(path: string): string {
  try {
    return readFileSync(path, "utf8");
  } catch {
    return "";
  }
}

/** The stylesheets that build together with this one: itself and the local ones it imports. */
function importedStylesheets(css: string, path: string, seen = new Map([[path, css]])): Map<string, string> {
  for (const target of importTargets(css)) {
    const file = join(dirname(path), target);
    if (seen.has(file) || !existsSync(file) || !statSync(file).isFile()) continue;
    const content = readStylesheet(file);
    seen.set(file, content);
    importedStylesheets(content, file, seen);
  }
  return seen;
}

/** Tailwind is imported by this stylesheet, or by a local one it imports. */
const loadsTailwind = (css: string, path: string) => [...importedStylesheets(css, path).values()].some((content) => importTargets(content).some(isTailwind));

/** Folders with other people's, built or demo stylesheets. */
const SKIPPED_FOLDERS = new Set(["node_modules", "dist", "build", "out", "coverage", "public", "storybook-static"]);
/** An app keeps its stylesheets near the top; deeper folders are data. */
const MAX_DEPTH = 6;

/** The app's first stylesheet that imports Tailwind itself, or undefined. */
function findTailwindStylesheet(cwd: string, folder = "", depth = 0): string | undefined {
  let entries: Dirent[];
  try {
    entries = readdirSync(join(cwd, folder), { withFileTypes: true });
  } catch {
    return undefined;
  }
  // A folder with a package.json of its own is another app or package.
  if (depth > 0 && entries.some((entry) => entry.name === "package.json")) return undefined;
  const file = entries.find((entry) => entry.isFile() && entry.name.endsWith(".css") && importTargets(readStylesheet(join(cwd, folder, entry.name))).some(isTailwind));
  if (file) return `${folder}${file.name}`;
  if (depth === MAX_DEPTH) return undefined;
  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name.startsWith(".") || SKIPPED_FOLDERS.has(entry.name)) continue;
    const found = findTailwindStylesheet(cwd, `${folder}${entry.name}/`, depth + 1);
    if (found) return found;
  }
  return undefined;
}

/** Tailwind 3 syntax. Tailwind 4 needs one import in its place, and adding it next to these would load Tailwind twice. */
const hasTailwindDirectives = (css: string) => /@tailwind\s+(?:base|components|utilities)\b/.test(withoutComments(css));

/** Adds `@import "tailwindcss";` on the line before the Kit import when the stylesheet does not import Tailwind. */
export function ensureTailwindImport(css: string): Pick<EnsureImportResult, "content" | "changed"> {
  const kit = kitCssImports(css)[0];
  if (!kit || importTargets(css).some(isTailwind)) return { content: css, changed: false };
  const at = kit.index ?? 0;
  return { content: `${css.slice(0, at)}${TAILWIND_CSS_IMPORT}\n${css.slice(at)}`, changed: true };
}

/** Number of `@revido/kit/css` imports in a stylesheet. */
export function countKitCssImports(css: string): number {
  return kitCssImports(css).length;
}

/**
 * Guarantees exactly one `@revido/kit/css` import: appends it after the
 * leading @import block when missing, keeps the first copy and removes extra
 * ones. Running it twice is a no-op.
 */
export function ensureKitCssImport(css: string): EnsureImportResult {
  const matches = kitCssImports(css);

  if (matches.length === 1) return { content: css, changed: false, removedDuplicates: 0 };

  if (matches.length > 1) {
    let content = css;
    // Back to front: an edit never moves the offsets of the edits before it.
    for (const match of [...matches].slice(1).reverse()) {
      const start = match.index ?? 0;
      const end = start + match[0].length;
      const lineStart = content.lastIndexOf("\n", start - 1) + 1;
      const lineEnd = content.indexOf("\n", end);
      const line = content.slice(lineStart, lineEnd === -1 ? content.length : lineEnd);
      const onlyImport = line.replace(match[0], "").trim() === "";
      content = onlyImport
        ? `${content.slice(0, lineStart)}${content.slice(lineEnd === -1 ? content.length : lineEnd + 1)}`
        : `${content.slice(0, start)}${content.slice(end)}`;
    }
    return { content, changed: true, removedDuplicates: matches.length - 1 };
  }

  const lines = css.split(/\r?\n/);
  let insertAt = 0;
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index] ?? "";
    if (/^\s*@import\b/.test(line)) insertAt = index + 1;
    else if (line.trim() !== "") break;
  }
  lines.splice(insertAt, 0, KIT_CSS_IMPORT);
  return { content: lines.join("\n"), changed: true, removedDuplicates: 0 };
}

interface PackageJson {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
}

function readPackageJson(cwd: string): PackageJson | null {
  const path = join(cwd, "package.json");
  if (!existsSync(path)) return null;
  try {
    return JSON.parse(readFileSync(path, "utf8")) as PackageJson;
  } catch {
    return null;
  }
}

function hasDependency(pkg: PackageJson | null, name: string): boolean {
  return Boolean(pkg?.dependencies?.[name] ?? pkg?.devDependencies?.[name]);
}

/** Tailwind is listed by the app, or by a package.json above it (a workspace root). */
function hasTailwindInstalled(cwd: string): boolean {
  for (let dir = resolve(cwd); ; dir = dirname(dir)) {
    if (hasDependency(readPackageJson(dir), "tailwindcss")) return true;
    if (dir === dirname(dir)) return false;
  }
}

const TAILWIND_PACKAGES: Record<Framework, string> = {
  next: "tailwindcss and @tailwindcss/postcss",
  vite: "tailwindcss and @tailwindcss/vite",
  unknown: "tailwindcss and its plugin for your bundler",
};

export function detectFramework(cwd: string): Framework {
  const pkg = readPackageJson(cwd);
  if (hasDependency(pkg, "next")) return "next";
  if (hasDependency(pkg, "vite")) return "vite";
  const has = (files: string[]) => files.some((file) => existsSync(join(cwd, file)));
  if (has(["next.config.ts", "next.config.js", "next.config.mjs", "next.config.cjs"])) return "next";
  if (has(["vite.config.ts", "vite.config.js", "vite.config.mts", "vite.config.mjs"])) return "vite";
  return "unknown";
}

const LOCKFILES: ReadonlyArray<readonly [string, PackageManager]> = [
  ["pnpm-lock.yaml", "pnpm"],
  ["yarn.lock", "yarn"],
  ["bun.lockb", "bun"],
  ["bun.lock", "bun"],
  ["package-lock.json", "npm"],
];

export function detectPackageManager(cwd: string): PackageManager {
  return LOCKFILES.find(([file]) => existsSync(join(cwd, file)))?.[1] ?? "npm";
}

const NEXT_CSS = [
  "app/globals.css",
  "src/app/globals.css",
  "styles/globals.css",
  "src/styles/globals.css",
  "app/global.css",
];
const VITE_CSS = [
  "src/index.css",
  "src/App.css",
  "src/app.css",
  "src/main.css",
  "src/styles.css",
  "src/styles/globals.css",
  "index.css",
];

/** First existing global stylesheet, or the conventional path to create. */
export function findGlobalCssFile(cwd: string, framework: Framework): string {
  const candidates =
    framework === "next" ? NEXT_CSS : framework === "vite" ? VITE_CSS : [...NEXT_CSS, ...VITE_CSS, "globals.css"];
  const existing = candidates.find((file) => existsSync(join(cwd, file)));
  if (existing) return existing;
  if (framework === "next") return existsSync(join(cwd, "src/app")) ? "src/app/globals.css" : "app/globals.css";
  if (framework === "vite") return "src/index.css";
  return existsSync(join(cwd, "src")) ? "src/index.css" : "globals.css";
}

/** A plain box for the change summary, wide enough for every line. */
export function renderBox(title: string, lines: string[]): string {
  const inner = Math.max(...lines.map((line) => line.length), title.length + 2);
  const top = `┌─ ${title} ${"─".repeat(Math.max(0, inner - title.length - 1))}┐`;
  const body = lines.map((line) => `│ ${line.padEnd(inner)} │`);
  const bottom = `└${"─".repeat(inner + 2)}┘`;
  return [top, ...body, bottom].join("\n");
}

const readIfPresent = (path: string) => existsSync(path) ? readFileSync(path, "utf8") : "";

export async function initProject(options: InitOptions, io: CliIO): Promise<InitResult> {
  const framework = detectFramework(options.cwd);
  const packageManager = detectPackageManager(options.cwd);
  const globalFile = findGlobalCssFile(options.cwd, framework);
  const globalPath = join(options.cwd, globalFile);
  const globalCss = readIfPresent(globalPath);
  const oldDirectives = hasTailwindDirectives(globalCss);
  const isLoaded = oldDirectives || loadsTailwind(globalCss, globalPath);
  const elsewhere = isLoaded ? undefined : findTailwindStylesheet(options.cwd);
  const elsewhereSheets = elsewhere ? importedStylesheets(readStylesheet(join(options.cwd, elsewhere)), join(options.cwd, elsewhere)) : undefined;
  // One that imports the global stylesheet builds it too, so the Kit import can stay there.
  const isBuiltTogether = elsewhereSheets?.has(globalPath) ?? false;
  const cssFile = elsewhere && !isBuiltTogether ? elsewhere : globalFile;
  const cssPath = join(options.cwd, cssFile);
  const exists = existsSync(cssPath);
  const css = cssFile === globalFile ? globalCss : readIfPresent(cssPath);
  const hasKitNearby = cssFile === elsewhere && [...elsewhereSheets!].some(([path, content]) => path !== cssPath && kitCssImports(content).length > 0);
  const ensured = hasKitNearby ? { content: css, changed: false, removedDuplicates: 0 } : ensureKitCssImport(css);
  const tailwind = isLoaded || elsewhere ? { content: ensured.content, changed: false } : ensureTailwindImport(ensured.content);
  const changed = ensured.changed || tailwind.changed;

  const summary = [
    `Framework       ${FRAMEWORK_LABEL[framework]}`,
    `Package manager ${packageManager}`,
    `${exists ? "Update" : "Create"}          ${cssFile}`,
  ];
  if (tailwind.changed) summary.push(`+ ${TAILWIND_CSS_IMPORT}`);
  if (ensured.changed) summary.push(`+ ${KIT_CSS_IMPORT}`);
  if (ensured.removedDuplicates) summary.push(`- ${ensured.removedDuplicates} duplicate import(s)`);
  if (!ensured.changed) summary.push("= @revido/kit/css already imported");
  io.out(renderBox("Revido Kit init", summary));
  if (oldDirectives) {
    io.err(`${cssFile} uses @tailwind directives from Tailwind 3. Replace them with ${TAILWIND_CSS_IMPORT} above the Kit import; until then the app is nearly unstyled.`);
  }
  if (cssFile !== globalFile && kitCssImports(globalCss).length) {
    io.err(`Remove ${KIT_CSS_IMPORT} from ${globalFile}. Tailwind is loaded by ${cssFile}, and only there does it build the Kit's styles.`);
  }
  if (!hasTailwindInstalled(options.cwd)) {
    io.err(`Tailwind CSS is not in package.json. The Kit is nearly unstyled without it: install ${TAILWIND_PACKAGES[framework]} (version 4) and add the plugin to your build. See https://tailwindcss.com/docs/installation`);
  }

  const result: InitResult = {
    framework,
    packageManager,
    cssFile,
    changed,
    skipped: false,
    dryRun: options.dryRun,
  };

  if (!changed) {
    io.out("Nothing to do.");
    return result;
  }
  if (options.dryRun) {
    io.out("Dry run: no files written.");
    return result;
  }
  if (!options.yes && !(await io.confirm("Apply these changes?"))) {
    io.out("Aborted. Re-run with --yes to apply without prompting.");
    return { ...result, skipped: true };
  }

  mkdirSync(dirname(cssPath), { recursive: true });
  writeFileSync(cssPath, tailwind.content);
  io.out(`Updated ${cssFile}.`);
  if (framework === "unknown") {
    io.out("Could not detect Next.js or Vite; wrote a generic global stylesheet.");
  }
  io.out(
    framework === "next"
      ? "Import the stylesheet in app/layout.tsx if it is not imported yet."
      : "Import the stylesheet in your app entry (src/main.tsx).",
  );
  return result;
}
