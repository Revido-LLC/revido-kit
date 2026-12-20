/**
 * `revido init`: points an app's global stylesheet at the Kit.
 *
 * Detects Next.js vs Vite and the package manager from lockfiles, prints the
 * file changes, then idempotently adds `@import "@revido/kit/css";` (never a
 * second copy, and pre-existing duplicates are collapsed).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { CliIO } from "../io";

export const KIT_CSS_IMPORT = '@import "@revido/kit/css";';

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

function kitCssImports(css: string): RegExpMatchArray[] {
  return [...css.matchAll(new RegExp(KIT_CSS_IMPORT_REGEX))];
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

export async function initProject(options: InitOptions, io: CliIO): Promise<InitResult> {
  const framework = detectFramework(options.cwd);
  const packageManager = detectPackageManager(options.cwd);
  const cssFile = findGlobalCssFile(options.cwd, framework);
  const cssPath = join(options.cwd, cssFile);
  const exists = existsSync(cssPath);
  const ensured = ensureKitCssImport(exists ? readFileSync(cssPath, "utf8") : "");

  const summary = [
    `Framework       ${FRAMEWORK_LABEL[framework]}`,
    `Package manager ${packageManager}`,
    `${exists ? "Update" : "Create"}          ${cssFile}`,
  ];
  if (ensured.changed) summary.push(`+ ${KIT_CSS_IMPORT}`);
  if (ensured.removedDuplicates) summary.push(`- ${ensured.removedDuplicates} duplicate import(s)`);
  if (!ensured.changed) summary.push("= @revido/kit/css already imported");
  io.out(renderBox("Revido Kit init", summary));

  const result: InitResult = {
    framework,
    packageManager,
    cssFile,
    changed: ensured.changed,
    skipped: false,
    dryRun: options.dryRun,
  };

  if (!ensured.changed) {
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
  writeFileSync(cssPath, ensured.content);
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
