/** The findings an app already had. The file may only get smaller, so new ones always show. */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { CheckRule } from "./rules";

export const BASELINE_FILE = "kit-baseline.json";

/** Findings per file and per rule. */
export type Counts = Record<string, Record<string, number>>;

export interface Baseline {
  /** The Kit version it was saved with. */
  kit: string;
  /** The rules that existed then. A rule that came later may be added once. */
  rules: string[];
  files: Counts;
}

export interface Excess {
  file: string;
  rule: string;
  found: number;
  allowed: number;
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

export function readBaseline(cwd: string): Baseline | undefined {
  const path = join(cwd, BASELINE_FILE);
  if (!existsSync(path)) return undefined;
  let data: unknown;
  try {
    data = JSON.parse(readFileSync(path, "utf8"));
  } catch {
    data = undefined;
  }
  const isValid = isRecord(data) && typeof data.kit === "string" && Array.isArray(data.rules) && isRecord(data.files)
    && Object.values(data.files).every((rules) => isRecord(rules) && Object.values(rules).every((count) => Number.isInteger(count) && (count as number) > 0));
  if (!isValid) throw new Error(`${BASELINE_FILE} is damaged. Restore it from git; do not write a new one, or old findings get lost.`);
  return data as unknown as Baseline;
}

const isBefore = (version: string, other: string): boolean => {
  const [a, b] = [version, other].map((each) => each.split(/[.-]/).map(Number)) as [number[], number[]];
  const at = [0, 1, 2].find((index) => a[index] !== b[index]);
  return at !== undefined && (a[at] ?? 0) < (b[at] ?? 0);
};

/** The rules that a baseline speaks for: those that existed then and find no more now. */
export function knownRules(baseline: Baseline | undefined, rules: readonly CheckRule[]): Set<string> {
  if (!baseline) return new Set(rules.map(({ id }) => id));
  const stricter = new Set(rules.filter(({ stricterSince }) => stricterSince && isBefore(baseline.kit, stricterSince)).map(({ id }) => id));
  return new Set(baseline.rules.filter((id) => !stricter.has(id)));
}

/** Sorted, so two branches that fix different files merge without a conflict. */
export function writeBaseline(cwd: string, baseline: Baseline): void {
  const sorted = <T>(record: Record<string, T>) => Object.fromEntries(Object.entries(record).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
  const files = sorted(Object.fromEntries(Object.entries(baseline.files).filter(([, rules]) => Object.keys(rules).length > 0).map(([file, rules]) => [file, sorted(rules)])));
  writeFileSync(join(cwd, BASELINE_FILE), `${JSON.stringify({ kit: baseline.kit, rules: [...baseline.rules].sort(), files }, null, 2)}\n`);
}

export const total = (counts: Counts, rule?: string): number =>
  Object.values(counts).reduce((sum, rules) => sum + Object.entries(rules).reduce((n, [id, count]) => n + (rule === undefined || id === rule ? count : 0), 0), 0);

/**
 * What goes over the baseline. The allowance of a file that is gone (moved, renamed or
 * split) covers the same rule in files the baseline does not know, so moving code is free.
 */
export function overBaseline(found: Counts, baseline: Baseline | undefined, isGone: (file: string) => boolean): Excess[] {
  const spare = new Map<string, number>();
  for (const [file, rules] of Object.entries(baseline?.files ?? {})) {
    if (found[file] || !isGone(file)) continue;
    for (const [rule, count] of Object.entries(rules)) spare.set(rule, (spare.get(rule) ?? 0) + count);
  }
  const over: Excess[] = [];
  for (const [file, rules] of Object.entries(found)) {
    for (const [rule, count] of Object.entries(rules)) {
      let allowed = baseline?.files[file]?.[rule] ?? 0;
      if (!baseline?.files[file] && count > allowed) {
        const taken = Math.min(count - allowed, spare.get(rule) ?? 0);
        spare.set(rule, (spare.get(rule) ?? 0) - taken);
        allowed += taken;
      }
      if (count > allowed) over.push({ file, rule, found: count, allowed });
    }
  }
  return over;
}
