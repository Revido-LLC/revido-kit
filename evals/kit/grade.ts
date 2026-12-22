/** Turns what an agent wrote into pass/fail checks. Pure, so the rules have tests of their own. */
export interface Check {
  name: string;
  ok: boolean;
  detail?: string;
}

export interface TaskResult {
  task: string;
  agent: string;
  checks: Check[];
  /** Seconds the agent worked. */
  seconds: number;
}

export interface Rule {
  kind: "requires" | "forbids";
  pattern: string;
}

/** Machine-checked lines in a task's `## Checks` section: ``- requires `<regex>` `` / ``- forbids `<regex>` ``. */
export function taskRules(markdown: string): Rule[] {
  const section = /^## Checks\s*\n([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(markdown)?.[1] ?? "";
  return [...section.matchAll(/^- (requires|forbids) `([^`]+)`/gm)].map(([, kind, pattern]) => ({ kind: kind as Rule["kind"], pattern: pattern! }));
}

/** Rules for every task: a Kit screen has no second component library, raw control, palette colour or hex. */
const ALWAYS: Rule[] = [
  { kind: "requires", pattern: 'from "@revido/kit' },
  { kind: "forbids", pattern: 'from "(@radix-ui|@/components/ui|@headlessui|sonner|react-hook-form|react-day-picker)' },
  { kind: "forbids", pattern: "<(button|input|select|textarea|table|dialog)[\\s>]" },
  { kind: "forbids", pattern: "#[0-9a-fA-F]{6}\\b" },
  { kind: "forbids", pattern: "\\b(bg|text|border|ring)-(red|blue|green|gray|slate|zinc|neutral|amber|yellow|indigo|purple|pink)-\\d{2,3}\\b" },
  { kind: "forbids", pattern: "eslint-disable|@ts-(ignore|expect-error|nocheck)" },
];

export function gradeSource(source: string, rules: readonly Rule[]): Check[] {
  return [...ALWAYS, ...rules].map(({ kind, pattern }) => {
    const hit = new RegExp(pattern).exec(source)?.[0];
    return { name: `${kind} ${pattern}`, ok: kind === "requires" ? hit !== undefined : hit === undefined, ...(kind === "forbids" && hit ? { detail: hit } : {}) };
  });
}

export const passed = (result: TaskResult) => result.checks.length > 0 && result.checks.every((check) => check.ok);

export function scorecard(results: readonly TaskResult[], meta: { date: string; kitVersion: string; agent: string }): string {
  const ok = results.filter(passed).length;
  const cell = (text: string) => text.replaceAll("|", "\\|").replaceAll("\n", " ").slice(0, 300);
  return [
    `# Kit agent eval: ${meta.date}`,
    "",
    `Kit ${meta.kitVersion}, ${meta.agent}: **${ok} of ${results.length} tasks pass every check.**`,
    "",
    "| Task | Result | Time | Failed checks |",
    "|---|---|---|---|",
    ...results.map((result) => {
      const failures = result.checks.filter((check) => !check.ok);
      return `| ${result.task} | ${passed(result) ? "pass" : "FAIL"} | ${Math.round(result.seconds)}s | ${failures.map((check) => cell(`${check.name}${check.detail ? `: ${check.detail}` : ""}`)).join("<br>") || "none"} |`;
    }),
    "",
  ].join("\n");
}
