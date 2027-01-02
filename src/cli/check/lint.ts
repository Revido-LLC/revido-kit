/// <reference types="node" />
/** Runs the Kit's lint rules in an app through the app's own ESLint, parser and scope. */
import { type Dirent, readdirSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { join, relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import type { ESLint, Linter, Rule } from "eslint";
import { findKitStylesheet, installCommand } from "../commands/init";
import type { Counts } from "./baseline";
import { UPGRADE_SETTING } from "../../../eslint/remedy.js";
import { CHECK_RULES, ESLINT_RULES, kitRule, type CheckRule, type CheckRuleId } from "./rules";
import { flaggedPlaces, type ElementRange } from "./score";

export interface Finding {
  /** Relative to the project, with forward slashes. */
  file: string;
  line: number;
  column: number;
  rule: CheckRuleId;
  message: string;
}

export interface LintReport {
  findings: Finding[];
  counts: Counts;
  /** UI files the Kit's rules cover. */
  files: number;
  /** Elements in those files, and those with at least one finding. */
  places: number;
  flagged: number;
  /** Findings an `eslint-disable` comment allows. */
  excused: number;
  /** Files ESLint could not read. */
  unreadable: { file: string; line: number; message: string }[];
  /** The app's own ESLint config loads the Kit's rules. */
  isConfigured: boolean;
  /** Kit rules that the app's config turns off, or replaces with its own list. */
  inactive: CheckRuleId[];
  hasProvider: boolean;
  /** With `fix`: the files the repairs change, with their new text. Nothing is written. */
  repaired: { file: string; text: string }[];
}

/** A module as the app itself would load it; undefined when it is not installed. */
async function fromApp(cwd: string, name: string): Promise<Record<string, unknown> | undefined> {
  let path: string;
  try {
    path = createRequire(join(cwd, "package.json")).resolve(name);
  } catch {
    return undefined;
  }
  const module = (await import(pathToFileURL(path).href)) as Record<string, unknown>;
  return { ...(module.default as object | undefined), ...module };
}

async function kitPreset(cwd: string): Promise<typeof import("../../../eslint/index.js")> {
  try {
    return await import("../../../eslint/index.js");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ERR_MODULE_NOT_FOUND") throw error;
    throw new Error(`The class rules need a plugin. Install it: ${installCommand(cwd, ["eslint-plugin-better-tailwindcss"])}`);
  }
}

const OUTPUT = [".next", ".output", "dist", "build", "out", "coverage", "public", "storybook-static"].map((folder) => `**/${folder}/**`);
/** Tests and stories show no screen of the app. They are left out whatever the ESLint config covers, so the count stays the same when that changes. */
const TESTS = /\.(?:test|spec|stories)\.[^/]+$|(?:^|\/)(?:__tests__|__mocks__)\/|^(?:e2e|tests?|fixtures)\//;

/** The Kit's preset for an app whose own config does not load it yet. */
async function presetConfig(cwd: string, hasConfig: boolean): Promise<Linter.Config[]> {
  const { kitEslint } = await kitPreset(cwd);
  const stylesheet = findKitStylesheet(cwd);
  const preset = kitEslint(stylesheet ? { tailwindEntry: join(cwd, stylesheet) } : {});
  if (hasConfig) return preset;
  const parser = (await fromApp(cwd, "typescript-eslint"))?.parser ?? (await fromApp(cwd, "@typescript-eslint/parser"));
  if (!parser) throw new Error(`ESLint cannot read TypeScript here yet. Install its parser: ${installCommand(cwd, ["typescript-eslint"])}`);
  return [
    { ignores: OUTPUT },
    { files: ["**/*.{ts,tsx,js,jsx}"], languageOptions: { parser: parser as Linter.Parser, parserOptions: { ecmaFeatures: { jsx: true } } } },
    ...preset,
  ];
}

interface FileElements {
  ranges: ElementRange[];
  lineStarts: number[];
}

/** Reports nothing: it only notes where the elements are, while ESLint has the file open. */
function elementCounter(seen: Map<string, FileElements>, onProvider: () => void): Rule.RuleModule {
  return {
    create(context) {
      const ranges: ElementRange[] = [];
      const listener = {
        JSXOpeningElement(node: { range?: [number, number]; name?: { name?: unknown } }) {
          if (node.range) ranges.push({ start: node.range[0], end: node.range[1] });
          if (typeof node.name?.name === "string" && /^(?:Next)?KitProvider$/.test(node.name.name)) onProvider();
        },
        "Program:exit"() {
          const { sourceCode } = context;
          seen.set(context.filename, { ranges, lineStarts: sourceCode.lines.map((_, index) => sourceCode.getIndexFromLoc({ line: index + 1, column: 0 })) });
        },
      };
      return listener as unknown as Rule.RuleListener;
    },
  };
}

const SKIPPED = new Set(["node_modules", "dist", "build", "out", "coverage", "public", "storybook-static"]);

const CODE = /(?<!\.d)\.[jt]sx?$/;

/** The code files at these paths. ESLint's own ignores come after this. */
function codeFiles(path: string): string[] {
  let entries: Dirent[];
  try {
    if (statSync(path).isFile()) return CODE.test(path) ? [path] : [];
    entries = readdirSync(path, { withFileTypes: true });
  } catch {
    throw new Error(`${path} does not exist.`);
  }
  return entries.flatMap((entry) => {
    if (entry.isDirectory()) return entry.name.startsWith(".") || SKIPPED.has(entry.name) ? [] : codeFiles(join(path, entry.name));
    return entry.isFile() && CODE.test(entry.name) ? [join(path, entry.name)] : [];
  });
}

const severityOf = (entry: unknown): number => {
  const level = Array.isArray(entry) ? entry[0] : entry;
  return level === "error" || level === 2 ? 2 : level === "warn" || level === 1 ? 1 : 0;
};

const hasMessage = (entry: unknown, message: string) => JSON.stringify(entry).includes(JSON.stringify(message).slice(1, -1));
const leavesOut = (entry: unknown, part: string) => Array.isArray(entry) && Boolean((entry[1] as { except?: string[] } | undefined)?.except?.includes(part));

/** The rule is on in this config: with the Kit's own message when ESLint shares it with the app, and not left out by `allowOwnParts`. */
const isActive = (rule: CheckRule, rules: Partial<Linter.RulesRecord>): boolean =>
  rule.eslint.some((name) => severityOf(rules[name]) > 0 && (rule.part ? !leavesOut(rules[name], rule.part) : rule.message === undefined || name.startsWith("revido-kit/") || hasMessage(rules[name], rule.message)));

/**
 * With `fix`, the findings are the ones that stay after every repair a Kit rule knows, and `repaired` holds the new
 * text of the files. That leaves the writing, and the question whether to write, to the command.
 */
export async function lintApp(cwd: string, paths: string[], options: { fix?: boolean } = {}): Promise<LintReport> {
  try {
    return await lint(cwd, paths, options.fix ?? false);
  } catch (error) {
    // The app's ESLint config loads a package that is not there, as right after `revido init`.
    const missing = (error as NodeJS.ErrnoException).code === "ERR_MODULE_NOT_FOUND" ? /^Cannot find package '([^']+)'/.exec((error as Error).message)?.[1] : undefined;
    if (!missing) throw error;
    throw new Error(`Your ESLint config needs ${missing}. Install it: ${installCommand(cwd, [missing])}`);
  }
}

async function lint(cwd: string, paths: string[], fix: boolean): Promise<LintReport> {
  const Eslint = (await fromApp(cwd, "eslint"))?.ESLint as (typeof ESLint) | undefined;
  if (!Eslint) throw new Error(`The check uses ESLint. Install it: ${installCommand(cwd, ["eslint", "eslint-plugin-better-tailwindcss", "typescript-eslint"])}`);
  const version = String((Eslint as { version?: string }).version ?? "");
  if (Number.parseInt(version, 10) < 9) throw new Error(`The check needs ESLint 9 or 10; this app has ${version}. Update it: ${installCommand(cwd, ["eslint"])}`);
  const hasConfig = Boolean(await new Eslint({ cwd }).findConfigFile());

  const filesIn = (places: string[]) => [...new Set(places.flatMap((path) => codeFiles(resolve(cwd, path))))].filter((file) => !TESTS.test(relative(cwd, file).split(sep).join("/")));
  const files = filesIn(paths.length ? paths : ["."]);

  const elements = new Map<string, FileElements>();
  let hasProvider = false;
  const counter = elementCounter(elements, () => { hasProvider = true; });
  /** ESLint with the app's config, and the files in it that the Kit's rules cover. The others are not read: that is most of the time it takes. */
  const prepare = async (extra: Linter.Config[]) => {
    const eslint = new Eslint({
      cwd,
      ...(hasConfig ? {} : { overrideConfigFile: true }),
      overrideConfig: [
        ...extra,
        { plugins: { "revido-check": { rules: { elements: counter } } }, rules: { "revido-check/elements": "error" } },
        ...(fix ? [{ settings: { [UPGRADE_SETTING]: true } }] : []),
      ],
      // Only the Kit's rules: an app's other rules are its own business, and slow.
      ruleFilter: ({ ruleId }) => ruleId === "revido-check/elements" || ESLINT_RULES.has(ruleId),
      ...(fix ? { fix: ({ ruleId, message }: Linter.LintMessage) => kitRule(ruleId, message) !== undefined } : {}),
    });
    /** The rules for a file, when the Kit's are among them. */
    const kitRules = async (file: string): Promise<Partial<Linter.RulesRecord> | undefined> => {
      if (await eslint.isPathIgnored(file)) return undefined;
      const rules = ((await eslint.calculateConfigForFile(file)) as Linter.Config | undefined)?.rules ?? {};
      return Object.entries(rules).some(([name, entry]) => name.startsWith("revido-kit/") && severityOf(entry) > 0) ? rules : undefined;
    };
    const covered = new Map<string, Partial<Linter.RulesRecord>>();
    for (const file of files) {
      const rules = await kitRules(file);
      if (rules) covered.set(file, rules);
    }
    return { eslint, covered, kitRules };
  };

  const own = await prepare(hasConfig ? [] : await presetConfig(cwd, false));
  let { eslint, covered } = own;
  let isConfigured = hasConfig && covered.size > 0;
  // None of the given files is covered: the config may leave out just these, and then so does the check.
  if (hasConfig && !isConfigured && paths.length) for (const file of filesIn(["."])) if (await own.kitRules(file)) { isConfigured = true; break; }
  if (hasConfig && !isConfigured) ({ eslint, covered } = await prepare(await presetConfig(cwd, true)));
  const results = covered.size ? await eslint.lintFiles([...covered.keys()]) : [];

  const report: LintReport = { findings: [], counts: {}, files: 0, places: 0, flagged: 0, excused: 0, unreadable: [], isConfigured, inactive: [], hasProvider, repaired: [] };
  for (const result of results) {
    const file = relative(cwd, result.filePath).split(sep).join("/");
    const { ranges, lineStarts } = elements.get(result.filePath) ?? { ranges: [], lineStarts: [] };
    const offsets: number[] = [];
    // A repair that ESLint cannot read back is no repair.
    if (result.output !== undefined && !result.messages.some(({ fatal }) => fatal)) report.repaired.push({ file, text: result.output });
    const add = (rule: CheckRuleId, { line, column, message }: Pick<Linter.LintMessage, "line" | "column" | "message">) => {
      report.findings.push({ file, line, column, rule, message });
      offsets.push((lineStarts[line - 1] ?? 0) + column - 1);
      const rules = (report.counts[file] ??= {});
      rules[rule] = (rules[rule] ?? 0) + 1;
    };
    for (const each of result.messages) {
      if (each.fatal) report.unreadable.push({ file, line: each.line ?? 1, message: each.message });
      const rule = kitRule(each.ruleId, each.message);
      if (rule) add(rule, each);
    }
    for (const { ruleId, message, line, column, suppressions } of result.suppressedMessages) {
      if (!kitRule(ruleId, message)) continue;
      // `eslint-suppressions.json` holds what was there before; a comment is a choice, and that needs a reason.
      const isSilent = suppressions.some(({ kind, justification }) => kind === "directive" && !justification.trim());
      if (isSilent) add("silent-exception", { line, column, message: `No reason: a comment turns ${ruleId} off here. Follow the rule, or write why not after "--". It says: ${message}` });
      else report.excused += 1;
    }
    if (ranges.length > 0 || offsets.length > 0) report.files += 1;
    const { places, flagged } = flaggedPlaces(ranges, offsets);
    report.places += places;
    report.flagged += flagged;
  }
  if (covered.size) report.inactive = CHECK_RULES.filter((rule) => rule.eslint.length > 0 && ![...covered.values()].some((rules) => isActive(rule, rules))).map(({ id }) => id);
  return report;
}
