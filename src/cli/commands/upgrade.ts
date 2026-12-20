/**
 * `revido upgrade`: rewrites legacy Kit import paths to the current ones.
 *
 * Refuses to touch a dirty git tree (pass --force to override), then collects
 * every replacement per file and applies them with `applyReplacements`, so
 * offsets never shift while a file is being edited.
 */
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { applyReplacements, type TextReplacement } from "../../lib/ast-patch";
import type { CliIO } from "../io";

export interface UpgradeOptions {
  cwd: string;
  force: boolean;
  dryRun: boolean;
}

export interface UpgradeResult {
  dirty: boolean;
  changedFiles: string[];
  scanned: number;
}

export interface GitStatus {
  isRepo: boolean;
  dirty: boolean;
  status: string;
}

/** Old specifier prefix → current one. Specific rules first. */
export const LEGACY_SPECIFIER_REWRITES: ReadonlyArray<readonly [RegExp, string]> = [
  [/^@revido-kit\/core$/, "@revido/kit"],
  [/^@revido-kit\//, "@revido/kit/"],
  [/^@revido-llc\/kit$/, "@revido/kit"],
  [/^@revido-llc\/kit\//, "@revido/kit/"],
  [/^@revido\/kit\/(?:src|dist|lib)\//, "@revido/kit/"],
  [/^@revido\/kit\/styles$/, "@revido/kit/css"],
  [/^@revido\/kit\/theme\.css$/, "@revido/kit/css/theme.css"],
  [/^@revido\/kit\/tokens\.css$/, "@revido/kit/css/tokens.css"],
  [/^@revido\/kit\/fonts\.css$/, "@revido/kit/css/fonts.css"],
  [/^@revido\/kit\/theme$/, "@revido/kit/tokens"],
];

export function rewriteSpecifier(specifier: string): string {
  for (const [pattern, replacement] of LEGACY_SPECIFIER_REWRITES) {
    if (pattern.test(specifier)) return specifier.replace(pattern, replacement);
  }
  return specifier;
}

const SPECIFIER_REGEX = /(["'])(@revido(?:-llc)?(?:-kit)?\/[^"'\n]+)\1/g;

/** Every legacy specifier in a source file, as replacements over the original text. */
export function findImportReplacements(source: string): TextReplacement[] {
  const replacements: TextReplacement[] = [];
  for (const match of source.matchAll(new RegExp(SPECIFIER_REGEX))) {
    const quote = match[1] ?? '"';
    const specifier = match[2];
    if (!specifier) continue;
    const next = rewriteSpecifier(specifier);
    if (next === specifier) continue;
    const start = match.index ?? 0;
    replacements.push({ start, end: start + match[0].length, text: `${quote}${next}${quote}` });
  }
  return replacements;
}

const SKIP_DIRECTORIES = new Set([
  "node_modules",
  ".git",
  "dist",
  "build",
  ".next",
  ".turbo",
  "coverage",
  ".vercel",
]);
const SOURCE_FILE = /\.(?:ts|tsx|js|jsx|mjs|cjs|css)$/;

/** Source files below `root`, skipping dependencies and build output. */
export function sourceFiles(root: string): string[] {
  const files: string[] = [];
  const visit = (directory: string) => {
    let entries;
    try {
      entries = readdirSync(directory, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (entry.isDirectory()) {
        if (!SKIP_DIRECTORIES.has(entry.name)) visit(join(directory, entry.name));
      } else if (entry.isFile() && SOURCE_FILE.test(entry.name)) {
        files.push(join(directory, entry.name));
      }
    }
  };
  visit(root);
  return files;
}

export function readGitStatus(cwd: string): GitStatus {
  const result = spawnSync("git", ["status", "--porcelain"], { cwd, encoding: "utf8" });
  if (result.error || result.status !== 0) return { isRepo: false, dirty: false, status: "" };
  const status = (result.stdout ?? "").trim();
  return { isRepo: true, dirty: status.length > 0, status };
}

export function upgradeProject(options: UpgradeOptions, io: CliIO): UpgradeResult {
  const git = readGitStatus(options.cwd);
  if (git.dirty && !options.force && !options.dryRun) {
    throw new Error(
      `Refusing to upgrade: the git working tree has uncommitted changes.\n${git.status}\n` +
        "Commit or stash them first, or pass --force.",
    );
  }
  if (git.dirty && options.dryRun && !options.force) {
    io.out("Warning: previewing on a dirty git tree (--dry-run writes no files).");
  } else if (git.dirty) {
    io.out("Warning: proceeding on a dirty git tree because --force was passed.");
  }
  if (!git.isRepo) io.out("Not a git repository; skipping the clean-tree check.");

  const files = sourceFiles(options.cwd);
  const changedFiles: string[] = [];
  for (const file of files) {
    const source = readFileSync(file, "utf8");
    const replacements = findImportReplacements(source);
    if (replacements.length === 0) continue;
    const next = applyReplacements(source, replacements);
    if (next === source) continue;
    changedFiles.push(relative(options.cwd, file).split(sep).join("/"));
    if (!options.dryRun) writeFileSync(file, next);
  }

  if (changedFiles.length === 0) {
    io.out("No legacy import paths found.");
  } else {
    io.out(`${options.dryRun ? "Would rewrite" : "Rewrote"} ${changedFiles.length} file(s):`);
    for (const file of changedFiles) io.out(`  ${file}`);
  }
  return { dirty: git.dirty, changedFiles, scanned: files.length };
}
