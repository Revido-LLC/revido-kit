/// <reference types="node" />
/**
 * `revido check`: how far an app uses the Kit, and where it does not.
 *
 * Runs the Kit's lint rules, groups what they find and compares it with
 * `kit-baseline.json`. More findings than the baseline allows fail the check,
 * and the baseline can only get smaller.
 */
import { existsSync } from "node:fs";
import { join } from "node:path";
import { BASELINE_FILE, knownRules, overBaseline, readBaseline, total, writeBaseline, type Baseline, type Excess } from "../check/baseline";
import { lintApp, type Finding, type LintReport } from "../check/lint";
import { CHECK_FAMILIES, CHECK_RULES, familyOf, type CheckFamilyId } from "../check/rules";
import { scoreOf } from "../check/score";
import type { CliIO } from "../io";
import { hasKitStyles, kitVersion } from "./init";
import { buildRunsCheck } from "./setup";

export interface CheckOptions {
  cwd: string;
  /** Files or folders; empty for the whole app. */
  paths: string[];
  /** Write the baseline. */
  save: boolean;
  /** List every finding, also those in the baseline. */
  all: boolean;
  json: boolean;
}

export interface CheckResult {
  kit: string;
  passed: boolean;
  /** 0 to 100: the share of elements without a finding. */
  score: number;
  files: number;
  elements: number;
  excused: number;
  families: { id: CheckFamilyId; label: string; found: number; baseline: number; new: number }[];
  /** What the baseline does not allow. */
  over: Excess[];
  /** Findings of rules that came with a newer Kit than the baseline, or got stricter in it. They do not fail until the baseline is saved again. */
  later: Excess[];
  findings: Finding[];
  unreadable: LintReport["unreadable"];
  /** Setup steps that are missing. They do not fail the check. */
  setup: string[];
}

const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
const LISTED = 40;

function setupHints(cwd: string, report: LintReport, isWhole: boolean): string[] {
  const hints: string[] = [];
  if (isWhole && !hasKitStyles(cwd)) hints.push('No stylesheet imports both Tailwind and "@revido/kit/css". Run: npx @revido/kit init --yes');
  if (isWhole && !report.hasProvider) hints.push("No KitProvider found. Put one around the app, so links, dates and messages follow your router and language.");
  if (!report.isConfigured) hints.push("Your ESLint config does not load the Kit's rules, so editors and agents do not see these findings. Run: npx @revido/kit init --yes");
  if (isWhole && !buildRunsCheck(cwd)) hints.push('The build does not run this check, so a wrong screen can still go live. Run: npx @revido/kit init --yes, or put "revido check &&" in front of your build script.');
  if (report.isConfigured && report.inactive.length) hints.push(`Not checked, because your ESLint config turns them off or replaces them: ${report.inactive.join(", ")}.`);
  return hints;
}

function saveBaseline(options: CheckOptions, report: LintReport, baseline: Baseline | undefined, over: Excess[], kit: string, io: CliIO): boolean {
  if (options.paths.length) throw new Error("--save needs the whole app: run it without file names.");
  if (report.unreadable.length) return false;
  const known = new Set(baseline?.rules ?? []);
  // A rule that came with a newer Kit, or got stricter in it, starts with what is there today. Every other count may only go down.
  if (baseline && over.length) {
    io.err(`${BASELINE_FILE} was not saved: it can only get smaller. Fix the new findings first.`);
    return false;
  }
  const inactive = new Set<string>(report.inactive);
  const rules = CHECK_RULES.map(({ id }) => id).filter((id) => !inactive.has(id) || known.has(id));
  writeBaseline(options.cwd, { kit, rules, files: report.counts });
  return true;
}

function printReport(result: CheckResult, options: CheckOptions, baseline: Baseline | undefined, io: CliIO): void {
  io.out(`Revido Kit ${result.kit} check\n`);
  if (!result.files && !result.unreadable.length) io.out("No components in these files, so there is nothing to check.");
  else io.out(`Score ${result.score} of 100: ${count(result.elements, "element")} in ${count(result.files, "file")}, ${result.findings.length ? count(result.findings.length, "finding") : "nothing found"}.`);
  if (result.excused) io.out(`${count(result.excused, "finding")} allowed by a comment in the code.`);

  const found = result.families.filter((family) => family.found || family.baseline);
  if (found.length) {
    const width = Math.max(...found.map(({ label }) => label.length));
    io.out(`\n${" ".repeat(width)}   Found${baseline ? "  Baseline    New" : ""}`);
    for (const family of found) {
      io.out(`${family.label.padEnd(width)}  ${String(family.found).padStart(6)}${baseline ? `  ${String(family.baseline).padStart(8)}  ${String(family.new).padStart(5)}` : ""}`);
    }
  }

  const isOver = new Map(result.over.map((entry) => [`${entry.file}\n${entry.rule}`, entry]));
  const listed = options.all ? result.findings : result.findings.filter(({ file, rule }) => isOver.has(`${file}\n${rule}`));
  const shown = options.all ? listed : listed.slice(0, LISTED);
  for (const family of CHECK_FAMILIES) {
    const own = shown.filter(({ rule }) => familyOf(rule) === family.id);
    if (!own.length) continue;
    io.out(`\n${family.label}. ${family.advice}`);
    for (const { file, line, column, rule, message } of own) io.out(`  ${file}:${line}:${column}  ${rule}  ${message.split("\n")[0]}`);
  }
  if (listed.length > shown.length) io.out(`\n… and ${listed.length - shown.length} more. Add --all to see everything.`);
  for (const { file, line, message } of result.unreadable) io.err(`${file}:${line}  could not be read: ${message}`);

  if (baseline && result.over.length) {
    io.out("\nMore than the baseline allows:");
    for (const { file, rule, found: now, allowed } of result.over.slice(0, LISTED)) io.out(`  ${file}  ${rule}  ${now} found, ${allowed} allowed`);
  }
  if (result.later.length) io.out(`\nNew or stricter rules since the baseline was saved: ${[...new Set(result.later.map(({ rule }) => rule))].join(", ")}, with ${count(result.later.reduce((sum, { found: now, allowed }) => sum + now - allowed, 0), "finding")}. They do not fail the check yet. Fix them, or run "revido check --save" to accept them and stop new ones. Add --all to see them.`);
  if (result.setup.length) io.out(`\nSetup:\n${result.setup.map((hint) => `  ${hint}`).join("\n")}`);
}

export async function checkProject(options: CheckOptions, io: CliIO): Promise<CheckResult> {
  if (!existsSync(join(options.cwd, "package.json"))) throw new Error(`No package.json in ${options.cwd}. Run the check in the app's own folder, or add --cwd <dir>.`);
  const kit = kitVersion();
  const baseline = readBaseline(options.cwd);
  const report = await lintApp(options.cwd, options.paths);
  if (!report.files && !report.unreadable.length && !options.paths.length) throw new Error("No files with components found. Check the folder, and the files your ESLint config covers.");

  const isGone = (file: string) => !existsSync(join(options.cwd, file));
  const excess = overBaseline(report.counts, baseline, isGone);
  const known = knownRules(baseline, CHECK_RULES);
  const over = excess.filter(({ rule }) => known.has(rule));
  const later = excess.filter(({ rule }) => !known.has(rule));
  const perRule = (entries: Excess[], id: CheckFamilyId) => entries.filter(({ rule }) => familyOf(rule) === id).reduce((sum, { found, allowed }) => sum + found - allowed, 0);
  const sumOf = (counts: Parameters<typeof total>[0], id: CheckFamilyId) => CHECK_RULES.filter(({ family }) => family === id).reduce((sum, rule) => sum + total(counts, rule.id), 0);
  const inScope = !baseline ? {} : options.paths.length ? Object.fromEntries(Object.entries(baseline.files).filter(([file]) => report.counts[file])) : baseline.files;
  const score = scoreOf(report.places, report.flagged);

  const result: CheckResult = {
    kit,
    passed: over.length === 0 && report.unreadable.length === 0,
    score,
    files: report.files,
    elements: report.places,
    excused: report.excused,
    families: CHECK_FAMILIES.map(({ id, label }) => ({ id, label, found: sumOf(report.counts, id), baseline: sumOf(inScope, id), new: perRule(over, id) })),
    over,
    later,
    findings: report.findings,
    unreadable: report.unreadable,
    setup: setupHints(options.cwd, report, options.paths.length === 0),
  };

  const saved = options.save && saveBaseline(options, report, baseline, over, kit, io);
  if (saved) result.passed = true;
  else if (options.save) result.passed = false;

  if (options.json) {
    io.out(JSON.stringify(result, null, 2));
    return result;
  }
  printReport(result, options, baseline, io);
  const fewer = baseline && !options.paths.length ? total(baseline.files) - report.findings.length : 0;
  if (saved) io.out(`\nSaved ${BASELINE_FILE} with ${count(report.findings.length, "finding")}. Commit it: from now on only new findings fail the check.`);
  else if (result.passed && fewer > 0) io.out(`\nPassed, with ${fewer} fewer than the baseline. Run "revido check --save" to keep it that way.`);
  else if (result.passed) io.out("\nPassed.");
  else if (!baseline && !options.save) io.out(`\nFailed. Fix them, or run "revido check --save" to accept today's findings and stop new ones.`);
  else io.out("\nFailed.");
  return result;
}
