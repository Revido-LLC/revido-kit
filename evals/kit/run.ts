#!/usr/bin/env tsx
/**
 * Kit agent eval runner (A3).
 *
 * Full loop (pack Kit → scratch Next app → agent CLI → grade) is opt-in.
 * Without `--agent=claude|codex`, this is a dry-run that validates the scaffold
 * and writes a stub scorecard under results/.
 *
 * Usage:
 *   pnpm --filter @revido-llc/kit eval
 *   pnpm exec tsx evals/kit/run.ts --agent=claude --tasks=5
 */

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, "../..");
const TASKS_DIR = path.join(HERE, "tasks");
const RESULTS_DIR = path.join(HERE, "results");
const SMOKE_FIXTURE = path.join(REPO_ROOT, "smoke/next");

function parseArgs(argv: string[]) {
  let agent: "claude" | "codex" | "dry-run" = "dry-run";
  let taskLimit = 5;
  for (const arg of argv) {
    if (arg.startsWith("--agent=")) {
      const value = arg.slice("--agent=".length);
      if (value === "claude" || value === "codex") agent = value;
    }
    if (arg.startsWith("--tasks=")) {
      taskLimit = Math.max(1, Number.parseInt(arg.slice("--tasks=".length), 10) || 5);
    }
  }
  return { agent, taskLimit };
}

function listTasks(limit: number): string[] {
  return readdirSync(TASKS_DIR)
    .filter((name) => name.endsWith(".md"))
    .sort()
    .slice(0, limit)
    .map((name) => path.join(TASKS_DIR, name));
}

function validateScaffold(tasks: string[]): string[] {
  const errors: string[] = [];
  if (!existsSync(SMOKE_FIXTURE)) {
    errors.push(`Missing smoke fixture: ${SMOKE_FIXTURE}`);
  }
  if (tasks.length === 0) {
    errors.push(`No tasks in ${TASKS_DIR}`);
  }
  for (const file of tasks) {
    const body = readFileSync(file, "utf8");
    if (!body.includes("## Acceptance")) {
      errors.push(`${path.basename(file)}: missing ## Acceptance`);
    }
  }
  return errors;
}

function main() {
  const { agent, taskLimit } = parseArgs(process.argv.slice(2));
  const tasks = listTasks(taskLimit);
  const errors = validateScaffold(tasks);

  if (errors.length > 0) {
    console.error("evals/kit scaffold invalid:");
    for (const error of errors) console.error(`  - ${error}`);
    process.exit(1);
  }

  const date = new Date().toISOString().slice(0, 10);
  mkdirSync(RESULTS_DIR, { recursive: true });

  if (agent === "dry-run") {
    const stub = [
      `# Kit agent eval — ${date} (dry-run)`,
      "",
      "Scaffold OK. Agent CLI not invoked.",
      "",
      "| Task | Agent | kitEslint | tsc | axe | render |",
      "|---|---|---|---|---|---|",
      ...tasks.map((file) => {
        const id = path.basename(file, ".md");
        return `| ${id} | — | pending | pending | pending | pending |`;
      }),
      "",
      "Re-run with `--agent=claude` or `--agent=codex` to grade.",
      "",
    ].join("\n");
    const out = path.join(RESULTS_DIR, `${date}-dry-run.md`);
    writeFileSync(out, stub);
    console.log(`Wrote ${path.relative(REPO_ROOT, out)}`);
    console.log(`Tasks: ${tasks.map((t) => path.basename(t)).join(", ")}`);
    console.log(`Smoke fixture: ${path.relative(REPO_ROOT, SMOKE_FIXTURE)}`);
    return;
  }

  console.error(
    [
      `Full agent eval for "${agent}" is not automated in this scaffold yet.`,
      "Next: pack Kit (`pnpm --filter @revido-llc/kit pack`), copy smoke/next,",
      `run \`${agent === "claude" ? "claude -p" : "codex exec"}\` per task, then grade.`,
      "See evals/kit/README.md and docs/plans/kit-agent-readiness.md › A3.",
    ].join("\n"),
  );
  process.exit(2);
}

main();
