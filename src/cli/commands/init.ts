/**
 * `revido init`: installs the Kit when the app does not list it, points the
 * app's global stylesheet at it, and adds the Kit's lint rules, its provider
 * and a script for `revido check` (./setup).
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
import { lintStep, providerStep, scriptStep } from "./setup";

export const KIT_CSS_IMPORT = '@import "@revido/kit/css";';

export const TAILWIND_CSS_IMPORT = '@import "tailwindcss";';

const KIT_CSS_IMPORT_REGEX = /@[iI][mM][pP][oO][rR][tT]\s+(["'])@revido\/kit\/css\1\s*;?/g;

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
  /** At least one file needed (or would need) an edit. */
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

const SETTING = /\s*@(?:config|plugin|source)\s[^;{}]*;/.source;
const ADDRESS = /(?:url\((?:\s*"[^"]*"\s*|\s*'[^']*'\s*|[^)"']*)\)|"[^"]*"|'[^']*')/.source;
/** Such as `layer(base)` or `supports(display: grid; color: red)`. */
const CONDITION = /(?:\((?:"[^"]*"|'[^']*'|[^()"']|\((?:[^()]|\([^()]*\))*\))*\)|[^;{}()])*/.source;
/** The imports at the top of a stylesheet, up to the last one, with the statements that may stand before or between them. */
const LEADING_IMPORTS = new RegExp(`^(?:(?:${SETTING})*\\s*(?:@(?:charset|layer)\\s[^;{}]*;|@import\\s+${ADDRESS}${CONDITION}(?:;|$)))+`, "i");

/** The line ending a stylesheet uses. */
const newlineOf = (css: string) => css.includes("\r\n") ? "\r\n" : "\n";

function kitCssImports(css: string): RegExpMatchArray[] {
  return [...withoutComments(css).matchAll(new RegExp(KIT_CSS_IMPORT_REGEX))];
}

/** What a stylesheet imports, in order. */
function importTargets(css: string): string[] {
  return [...withoutComments(css).matchAll(/@import\s+(?:url\(\s*)?["']?([^"')\s;]+)/gi)].map((match) => match[1]!);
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

/** Folders with other people's, built or test stylesheets. */
const SKIPPED_FOLDERS = new Set(["node_modules", "dist", "build", "out", "coverage", "public", "storybook-static", "e2e", "test", "tests", "__tests__", "fixtures"]);
/** An app keeps its stylesheets near the top; deeper folders are data. */
const MAX_DEPTH = 6;

/** Imports that make Tailwind write utilities; `reference` only borrows its theme. */
const buildsTailwind = (css: string) => [...withoutComments(css).matchAll(/@import\s+(?:url\(\s*)?["']?tailwindcss(?:\/(?:index|utilities)(?:\.css)?)?["'\s);]([^;]*)/gi)].some(([, options]) => !/\breference\b/i.test(options!.replace(/"[^"]*"|'[^']*'/g, "")));

/** The app's stylesheets that build Tailwind themselves. */
function findTailwindStylesheets(cwd: string, folder = "", depth = 0): string[] {
  let entries: Dirent[];
  try {
    entries = readdirSync(join(cwd, folder), { withFileTypes: true });
  } catch {
    return [];
  }
  // A folder with a package.json of its own is another app or package.
  if (depth > 0 && entries.some((entry) => entry.name === "package.json")) return [];
  return entries.sort((a, b) => a.name.localeCompare(b.name)).flatMap((entry) => {
    const path = `${folder}${entry.name}`;
    if (entry.isFile()) return /(?<!\.module)\.css$/.test(entry.name) && buildsTailwind(readStylesheet(join(cwd, path))) ? [path] : [];
    if (!entry.isDirectory() || depth === MAX_DEPTH || entry.name.startsWith(".") || SKIPPED_FOLDERS.has(entry.name)) return [];
    return findTailwindStylesheets(cwd, `${path}/`, depth + 1);
  });
}

/** Tailwind 3 syntax. Tailwind 4 needs one import in its place, and adding it next to these would load Tailwind twice. */
const hasTailwindDirectives = (css: string) => /@tailwind\s+(?:base|components|utilities)\b/.test(withoutComments(css));

/** Adds `@import "tailwindcss";` on the line before the Kit import when the stylesheet does not import Tailwind. */
export function ensureTailwindImport(css: string): Pick<EnsureImportResult, "content" | "changed"> {
  const kit = kitCssImports(css)[0];
  if (!kit || importTargets(css).some(isTailwind)) return { content: css, changed: false };
  const at = kit.index ?? 0;
  return { content: `${css.slice(0, at)}${TAILWIND_CSS_IMPORT}${newlineOf(css)}${css.slice(at)}`, changed: true };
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

  const code = withoutComments(css);
  // An import too unusual for the pattern still ends with its line.
  const top = (LEADING_IMPORTS.exec(code) ?? /^(?:\s*@import[^\n]*(?:\n|$))+/i.exec(code))?.[0].length ?? 0;
  const before = css.slice(0, top).trimEnd(), newline = newlineOf(css);
  // The last statement of a file may go without its semicolon; one with an import after it may not.
  const content = top === 0 ? `${KIT_CSS_IMPORT}${newline}${css}` : `${before}${/;\s*$/.test(withoutComments(before)) || css.slice(top).trim() ? "" : ";"}${newline}${KIT_CSS_IMPORT}${css.slice(before.length)}`;
  return { content, changed: true, removedDuplicates: 0 };
}

interface PackageJson {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  workspaces?: unknown;
  /** Such as `pnpm@9.15.0`. */
  packageManager?: string;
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

/** The folder of the app and those above it, up to the root of its repository, which is also where a workspace ends. */
function foldersOfRepository(cwd: string): string[] {
  const folders: string[] = [];
  for (let dir = resolve(cwd); ; dir = dirname(dir)) {
    folders.push(dir);
    if (existsSync(join(dir, ".git")) || dir === dirname(dir)) return folders;
  }
}

/** A package is listed by the app, or by a package.json above it (a workspace root). */
function isInstalled(cwd: string, name: string): boolean {
  return foldersOfRepository(cwd).some((dir) => hasDependency(readPackageJson(dir), name));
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
  for (const dir of foldersOfRepository(cwd)) {
    const found = LOCKFILES.find(([file]) => existsSync(join(dir, file)));
    if (found) return found[1];
    // A new app may name its package manager before it has a lockfile.
    const named = LOCKFILES.find(([, manager]) => String(readPackageJson(dir)?.packageManager).startsWith(`${manager}@`));
    if (named) return named[1];
  }
  // An app that says nothing yet has the one that runs this: `pnpm dlx`, `yarn dlx` and `bunx` set `pnpm/9.15.0 npm/? …`.
  const runner = process.env.npm_config_user_agent?.split("/")[0];
  return LOCKFILES.find(([, manager]) => manager === runner)?.[1] ?? "npm";
}

const INSTALL: Record<PackageManager, string> = { pnpm: "pnpm add -D", npm: "npm install -D", yarn: "yarn add -D", bun: "bun add -d" };

export const installCommand = (cwd: string, packages: string[]): string => `${INSTALL[detectPackageManager(cwd)]} ${packages.join(" ")}`;

const KIT_PACKAGE = "@revido/kit";

const kitPackage = () => JSON.parse(readFileSync(new URL("../../../package.json", import.meta.url), "utf8")) as { version: string; peerDependencies: Record<string, string> };

/** The version of the Kit that this command is part of. */
export const kitVersion = (): string => kitPackage().version;

/**
 * The packages that every screen of the Kit needs beside React and Tailwind, where the app does not list them. npm, pnpm
 * and Bun add them by themselves, and Yarn does not. By major version, such as `motion@14`.
 */
function missingPeers(cwd: string): string[] {
  if (detectPackageManager(cwd) !== "yarn") return [];
  const { peerDependencies } = kitPackage();
  return ["lucide-react", "motion"].filter((name) => !isInstalled(cwd, name)).map((name) => `${name}@${/\d+/.exec(peerDependencies[name]!)![0]}`);
}

/** The command that adds the Kit to the app itself, in exactly the version that is running, as the README has it. */
export function addKitCommand(cwd: string): { command: PackageManager; args: string[] } {
  const command = detectPackageManager(cwd);
  const args = {
    npm: ["install", "--save-exact"],
    // At the root of a workspace, pnpm and Yarn 1 add a package only when told that the root is meant.
    pnpm: ["add", "--save-exact", ...(existsSync(join(cwd, "pnpm-workspace.yaml")) ? ["--workspace-root"] : [])],
    yarn: ["add", "--exact", ...(isYarnOneRoot(cwd) ? ["--ignore-workspace-root-check"] : [])],
    bun: ["add", "--exact"],
  }[command];
  return { command, args: [...args, `${KIT_PACKAGE}@${kitVersion()}`, ...missingPeers(cwd)] };
}

/** Later versions of Yarn do not know the option. */
const isYarnOneRoot = (cwd: string) => readPackageJson(cwd)?.workspaces !== undefined && readIfPresent(join(cwd, "yarn.lock")).includes("# yarn lockfile v1");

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

/** The stylesheet that builds Tailwind for this app: the entry the class rules need. */
export function findKitStylesheet(cwd: string): string | undefined {
  const sheets = findTailwindStylesheets(cwd);
  return sheets.find((file) => kitCssImports(readStylesheet(join(cwd, file))).length > 0) ?? sheets[0];
}

/** The Kit's styles are imported by a stylesheet that builds Tailwind, or by one it imports. */
export function hasKitStyles(cwd: string): boolean {
  return findTailwindStylesheets(cwd).some((file) => {
    const path = join(cwd, file);
    return [...importedStylesheets(readStylesheet(path), path).values()].some((css) => kitCssImports(css).length > 0);
  });
}

/** The ESLint config, as it is or as it will be, reads TypeScript with this package. */
function needsParser(cwd: string, edits: { file: string; content: string }[]): boolean {
  const config = edits.find(({ file }) => file.startsWith("eslint.config"))?.content ?? readStylesheet(join(cwd, "eslint.config.mjs"));
  return /from\s+["']typescript-eslint["']/.test(config);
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
  const add = isInstalled(options.cwd, KIT_PACKAGE) ? undefined : addKitCommand(options.cwd);
  const addText = add && [add.command, ...add.args].join(" ");
  if (add && !readPackageJson(options.cwd)) {
    throw new Error(`${options.cwd} has no package.json that can be read, so the Kit cannot be added. Nothing was changed. In the folder of your app, run: ${addText}\nThen run init again.`);
  }
  const framework = detectFramework(options.cwd);
  const packageManager = detectPackageManager(options.cwd);
  const globalFile = findGlobalCssFile(options.cwd, framework);
  const globalPath = join(options.cwd, globalFile);
  const globalCss = readIfPresent(globalPath);
  const oldDirectives = hasTailwindDirectives(globalCss);
  const isLoaded = oldDirectives || loadsTailwind(globalCss, globalPath);
  const others = (isLoaded ? [] : findTailwindStylesheets(options.cwd)).map((file) => {
    const path = join(options.cwd, file);
    const sheets = importedStylesheets(readStylesheet(path), path);
    // One that imports the global stylesheet builds it too, so the Kit import can stay there.
    return { file, buildsGlobal: sheets.has(globalPath), hasKit: [...sheets.values()].some((content) => kitCssImports(content).length > 0) };
  });
  const elsewhere = others.find(({ hasKit }) => hasKit) ?? others.find(({ buildsGlobal }) => buildsGlobal) ?? others[0];
  if (others.length > 1 && !elsewhere!.hasKit && !elsewhere!.buildsGlobal) {
    throw new Error(`Several stylesheets load Tailwind: ${others.map(({ file }) => file).join(", ")}. Nothing was changed. Add ${KIT_CSS_IMPORT} below the Tailwind import in the one your app uses.`);
  }
  const cssFile = elsewhere && !elsewhere.buildsGlobal ? elsewhere.file : globalFile;
  const cssPath = join(options.cwd, cssFile);
  const exists = existsSync(cssPath);
  const css = cssFile === globalFile ? globalCss : readIfPresent(cssPath);
  // The import may sit in another stylesheet that builds with this one.
  const hasKitNearby = elsewhere?.hasKit && kitCssImports(css).length === 0;
  const ensured = hasKitNearby ? { content: css, changed: false, removedDuplicates: 0 } : ensureKitCssImport(css);
  const tailwind = isLoaded || elsewhere ? { content: ensured.content, changed: false } : ensureTailwindImport(ensured.content);
  const isCssChanged = ensured.changed || tailwind.changed;
  const steps = [lintStep(options.cwd, cssFile), providerStep(options.cwd, framework), scriptStep(options.cwd)].filter((step) => step !== undefined);
  const edits = steps.flatMap(({ edit }) => (edit ? [edit] : []));
  const changed = add !== undefined || isCssChanged || edits.length > 0;

  const summary = [
    `Framework       ${FRAMEWORK_LABEL[framework]}`,
    `Package manager ${packageManager}`,
    `${exists ? "Update" : "Create"}          ${cssFile}`,
  ];
  if (add) summary.splice(2, 0, `+ ${addText}`);
  if (tailwind.changed) summary.push(`+ ${TAILWIND_CSS_IMPORT}`);
  if (ensured.changed) summary.push(`+ ${KIT_CSS_IMPORT}`);
  if (ensured.removedDuplicates) summary.push(`- ${ensured.removedDuplicates} duplicate import(s)`);
  if (!ensured.changed) summary.push("= @revido/kit/css already imported");
  summary.push(...steps.map((step) => step.summary));
  io.out(renderBox("Revido Kit init", summary));
  if (oldDirectives) {
    io.err(`${cssFile} uses @tailwind directives from Tailwind 3. Replace them with ${TAILWIND_CSS_IMPORT} above the Kit import; until then the app is nearly unstyled.`);
  }
  if (cssFile !== globalFile && kitCssImports(globalCss).length) {
    io.err(`Remove ${KIT_CSS_IMPORT} from ${globalFile}. Tailwind is loaded by ${cssFile}, and only there does it build the Kit's styles.`);
  }
  if (!isInstalled(options.cwd, "tailwindcss")) {
    io.err(`Tailwind CSS is not in package.json. The Kit is nearly unstyled without it: install ${TAILWIND_PACKAGES[framework]} (version 4) and add the plugin to your build. See https://tailwindcss.com/docs/installation`);
  }

  const peers = add ? [] : missingPeers(options.cwd);
  if (peers.length) io.err(`The Kit needs packages that Yarn does not add by itself. Run: yarn add ${peers.join(" ")}`);

  for (const { manual } of steps) if (manual) io.out(manual);
  const missing = ["eslint", "eslint-plugin-better-tailwindcss", ...(needsParser(options.cwd, edits) ? ["typescript-eslint"] : [])].filter((name) => !isInstalled(options.cwd, name));
  if (missing.length) io.out(`The lint rules and "revido check" need: ${installCommand(options.cwd, missing)}`);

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
  if (!options.yes) {
    const answer = await io.confirm("Apply these changes?");
    // An agent reads the exit code: nothing done is not success.
    if (answer === undefined) throw new Error("init asks before it changes anything, and there is no terminal to ask in. Nothing was changed. To apply these changes, run it again with --yes.");
    if (!answer) {
      io.out("Aborted. Re-run with --yes to apply without prompting.");
      return { ...result, skipped: true };
    }
  }

  if (add) {
    // Before the files: an app never imports a package it does not have.
    if (!io.run(add.command, add.args, options.cwd) || !isInstalled(options.cwd, KIT_PACKAGE)) {
      throw new Error(`The Kit was not installed, so init wrote no files. Run: ${addText}\nThen run init again.`);
    }
    io.out(`Added ${add.args.filter((arg) => !arg.startsWith("-") && arg !== "add" && arg !== "install").join(", ")}.`);
  }
  if (isCssChanged) {
    mkdirSync(dirname(cssPath), { recursive: true });
    writeFileSync(cssPath, tailwind.content);
    io.out(`Updated ${cssFile}.`);
  }
  // The package manager has just written package.json, so the script goes into the new one.
  const script = add ? scriptStep(options.cwd)?.edit : undefined;
  const files = add ? [...edits.filter(({ file }) => file !== "package.json"), ...(script ? [script] : [])] : edits;
  for (const { file, content, isNew } of files) {
    writeFileSync(join(options.cwd, file), content);
    io.out(`${isNew ? "Created" : "Updated"} ${file}.`);
  }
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
