/**
 * `revido upgrade`: rewrites legacy Kit import paths to the current ones, then repairs what the Kit's lint rules find
 * and can repair without a choice: an icon size, a prop for a class, a name from a tooltip. What needs words or a
 * decision is counted, for `revido check` to list.
 *
 * Refuses to touch a dirty git tree (pass --force to override), then collects
 * every replacement per file and applies them with `applyReplacements`, so
 * offsets never shift while a file is being edited.
 */
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { applyReplacements, type TextReplacement } from "../../lib/ast-patch";
import { withSteps } from "../check/exact-size";
import { lintApp, type Finding } from "../check/lint";
import { CHECK_RULES, type CheckRuleId } from "../check/rules";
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
  /** Findings of the Kit's rules that were repaired, and the ones left for a person, per rule. Undefined when the rules could not run. */
  repaired?: Partial<Record<CheckRuleId, number>>;
  left?: Partial<Record<CheckRuleId, number>>;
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

/** Where each line starts, as ESLint counts lines. */
const lineStarts = (text: string) => [0, ...[...text.matchAll(/\r\n|[\r\n\u2028\u2029]/g)].map((match) => match.index + match[0].length)];

const perRule = (findings: readonly Finding[]) => {
  const counts: Partial<Record<CheckRuleId, number>> = {};
  for (const { rule } of findings) counts[rule] = (counts[rule] ?? 0) + 1;
  return counts;
};
const total = (counts: Partial<Record<CheckRuleId, number>>) => Object.values(counts).reduce((sum, count) => sum + count, 0);
const inWords = (counts: Partial<Record<CheckRuleId, number>>) => Object.entries(counts).sort(([, a], [, b]) => b - a).map(([rule, count]) => `${rule} ${count}`).join(", ");
const places = (count: number) => `${count} ${count === 1 ? "place" : "places"}`;

/** Repairs what the Kit's rules can, and says what stays for a person. */
async function repair(options: UpgradeOptions, io: CliIO): Promise<Pick<UpgradeResult, "changedFiles" | "repaired" | "left">> {
  const before = await lintApp(options.cwd, []);
  const after = before.findings.length ? await lintApp(options.cwd, [...new Set(before.findings.map(({ file }) => file))], { fix: true }) : before;
  const texts = new Map(after.repaired.map(({ file, text }) => [file, text]));
  const broken = new Set(after.unreadable.map(({ file }) => file));
  const left = perRule([...after.findings, ...before.findings.filter(({ file }) => broken.has(file))]);
  const sized = after.findings.filter(({ rule, file }) => rule === "arbitrary-size" && !broken.has(file));
  for (const file of new Set(sized.map((finding) => finding.file))) {
    const text = texts.get(file) ?? readFileSync(join(options.cwd, file), "utf8");
    const lines = lineStarts(text);
    const steps = withSteps(text, sized.filter((finding) => finding.file === file).map(({ line, column }) => lines[line - 1]! + column - 1));
    if (!steps.count) continue;
    texts.set(file, steps.text);
    left["arbitrary-size"]! -= steps.count;
    if (!left["arbitrary-size"]) delete left["arbitrary-size"];
  }
  const repaired = Object.fromEntries(Object.entries(perRule(before.findings)).map(([rule, count]) => [rule, count - (left[rule as CheckRuleId] ?? 0)]).filter(([, count]) => Number(count) > 0)) as Partial<Record<CheckRuleId, number>>;
  const changedFiles = [...texts.keys()].sort();
  if (!options.dryRun) for (const [file, text] of texts) writeFileSync(join(options.cwd, file), text);

  if (changedFiles.length) {
    io.out(`${options.dryRun ? "Would repair" : "Repaired"} ${places(total(repaired))} in ${changedFiles.length} file(s): ${inWords(repaired)}.`);
    for (const file of changedFiles) io.out(`  ${file}`);
  } else io.out("Nothing the Kit's rules can repair by themselves.");
  if (total(left)) io.out(`Left for you: ${places(total(left))} that need words or a choice: ${inWords(left)}. \`revido check --all\` lists them.`);
  const rules = [...new Set(CHECK_RULES.filter(({ id }) => left[id]).flatMap(({ eslint }) => eslint as readonly string[]))];
  if (rules.length) io.out(`ESLint reports these as errors. Fix them, or keep today's and stop new ones: \`revido check --save\`, and for ESLint itself (9.24 or later) \`npx eslint . ${rules.map((rule) => `--suppress-rule ${rule}`).join(" ")}\`.`);
  if (changedFiles.length && !options.dryRun) io.out("Read the changes and run your type check and tests. With a kit-baseline.json, `revido check --save` then lowers it.");
  for (const { file, line, message } of after.unreadable) io.err(`${file}:${line} was left alone, ESLint cannot read it: ${message}`);
  return { changedFiles, repaired, left };
}

export async function upgradeProject(options: UpgradeOptions, io: CliIO): Promise<UpgradeResult> {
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
  const result: UpgradeResult = { dirty: git.dirty, changedFiles, scanned: files.length };
  try {
    const { changedFiles: repairedFiles, repaired, left } = await repair(options, io);
    return { ...result, changedFiles: [...new Set([...changedFiles, ...repairedFiles])], repaired, left };
  } catch (error) {
    // The import paths are done; the rest needs the app's ESLint.
    io.err(`Only the import paths were looked at. ${error instanceof Error ? error.message : String(error)}`);
    return result;
  }
}
