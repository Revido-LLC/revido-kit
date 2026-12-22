#!/usr/bin/env tsx
/**
 * Measures how well a coding agent builds Kit screens from the packed package alone.
 *
 *   pnpm eval                                  check the tasks and the grader, call no agent
 *   pnpm eval --agent=claude                   every task
 *   pnpm eval --agent=claude --only=03,05      some tasks
 *   pnpm eval --agent=codex --model=<id>
 *   options: --timeout=<minutes per task, 15>  --min-pass=<0..1, 0>  --tarball=<path>  --keep
 *
 * One Next.js app is installed once from the tarball, then copied for each task. The agent sees only what a
 * consumer sees: the installed package and its shipped skill. See README.md.
 */
import { execFileSync, spawn, spawnSync, type ChildProcess } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { basename, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { chromium } from "@playwright/test";
import { gradeSource, passed, scorecard, taskRules, type Check, type TaskResult } from "./grade";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, "../..");
const TASKS = join(HERE, "tasks");
const RESULTS = join(HERE, "results");

const { values: options } = parseArgs({
  options: {
    agent: { type: "string" }, model: { type: "string" }, only: { type: "string" }, tarball: { type: "string" },
    timeout: { type: "string", default: "15" }, "min-pass": { type: "string", default: "0" }, keep: { type: "boolean", default: false },
  },
});

function readTasks() {
  const only = options.only?.split(",").map((id) => id.trim()).filter(Boolean);
  const tasks = readdirSync(TASKS).filter((name) => name.endsWith(".md")).sort()
    .filter((name) => !only || only.some((id) => name.startsWith(id)))
    .map((name) => ({ id: basename(name, ".md"), body: readFileSync(join(TASKS, name), "utf8") }));
  const problems = tasks.flatMap(({ id, body }) => [
    ...(body.includes("## Acceptance") ? [] : [`${id}: missing ## Acceptance`]),
    ...(taskRules(body).some((rule) => rule.kind === "requires") ? [] : [`${id}: ## Checks needs at least one "requires" line`]),
  ]);
  if (!tasks.length) problems.push("No task matches");
  if (problems.length) throw new Error(problems.join("\n"));
  return tasks;
}

/** Model-written code runs in the agent, the build and the server, so none of them inherits this shell's credentials. */
function cleanEnv(...extra: string[]): NodeJS.ProcessEnv {
  const keep = ["PATH", "HOME", "USER", "LANG", "TMPDIR", "SHELL", "CI", ...extra];
  return { NODE_ENV: undefined, NEXT_TELEMETRY_DISABLED: "1", ...Object.fromEntries(keep.flatMap((name) => process.env[name] ? [[name, process.env[name]]] : [])) } as unknown as NodeJS.ProcessEnv;
}

const run = (command: string, args: string[], cwd: string) =>
  spawnSync(command, args, { cwd, encoding: "utf8", timeout: 5 * 60_000, env: cleanEnv() });
const check = (name: string, result: ReturnType<typeof run>): Check =>
  ({ name, ok: result.status === 0, ...(result.status === 0 ? {} : { detail: `${result.stdout ?? ""}${result.stderr ?? ""}`.trim().slice(-600) }) });

/** A clean app with the packed Kit installed, exactly like a consumer's. */
function stageTemplate(work: string): string {
  let tarball = options.tarball && resolve(options.tarball);
  if (!tarball) {
    execFileSync("pnpm", ["pack", "--pack-destination", work], { cwd: REPO, stdio: "inherit", env: cleanEnv() });
    tarball = join(work, readdirSync(work).find((name) => name.endsWith(".tgz"))!);
  }
  const app = join(work, "template");
  cpSync(join(REPO, "smoke/next"), app, { recursive: true });
  rmSync(join(app, "lint-fixture"), { recursive: true });
  const pkg = JSON.parse(readFileSync(join(app, "package.json"), "utf8").replace("KIT_TARBALL", tarball));
  pkg.name = "kit-eval-app";
  pkg.dependencies["@internationalized/date"] = JSON.parse(readFileSync(join(REPO, "package.json"), "utf8")).dependencies["@internationalized/date"];
  writeFileSync(join(app, "package.json"), `${JSON.stringify(pkg, null, 2)}\n`);
  writeFileSync(join(app, "eslint.config.mjs"), `import { kitEslint } from "@revido/kit/eslint";

export default [
  { files: ["app/**/*.tsx"], languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } } },
  ...kitEslint({ files: ["app/**/*.tsx"], tailwindEntry: "app/globals.css" }),
];
`);
  writeFileSync(join(app, "app/page.tsx"), `export default function Page() {\n  return null;\n}\n`);
  writeFileSync(join(app, "AGENTS.md"), "# Agent notes\n\nThis app uses `@revido/kit`. Read `node_modules/@revido/kit/skills/revido-kit/SKILL.md` before writing UI.\n");
  writeFileSync(join(app, "CLAUDE.md"), "Read AGENTS.md.\n");
  execFileSync("pnpm", ["install", "--ignore-workspace", "--no-frozen-lockfile", "--config.auto-install-peers=false"], { cwd: app, stdio: "inherit", env: cleanEnv() });
  mkdirSync(join(app, ".claude/skills"), { recursive: true });
  symlinkSync("../../node_modules/@revido/kit/skills/revido-kit", join(app, ".claude/skills/revido-kit"));
  return app;
}

function askAgent(agent: string, prompt: string, cwd: string): Promise<Check> {
  const model = options.model ? ["--model", options.model] : [];
  const [command, args] = agent === "claude"
    ? ["claude", ["-p", "--permission-mode", "acceptEdits", "--setting-sources", "project", "--strict-mcp-config",
      "--allowedTools", "Read,Glob,Grep,Edit,Write,Skill,Bash(npx @revido/kit:*),Bash(pnpm exec revido:*),Bash(pnpm exec tsc:*),Bash(pnpm exec eslint:*)", ...model]] as const
    : ["codex", ["exec", "--sandbox", "workspace-write", "--skip-git-repo-check", ...model, "-"]] as const;
  return new Promise((done) => {
    const child = spawn(command, args, { cwd, env: cleanEnv(agent === "claude" ? "ANTHROPIC_API_KEY" : "OPENAI_API_KEY", ...(agent === "claude" ? [] : ["CODEX_API_KEY"])), stdio: ["pipe", "pipe", "pipe"] });
    let output = "";
    let timedOut = false;
    const timer = setTimeout(() => { timedOut = true; child.kill("SIGTERM"); }, Number(options.timeout) * 60_000);
    for (const stream of [child.stdout, child.stderr]) stream.on("data", (chunk: Buffer) => { output = (output + chunk.toString()).slice(-4_000); });
    child.on("error", (error) => { clearTimeout(timer); done({ name: "agent finished", ok: false, detail: error.message }); });
    child.on("close", (code) => {
      clearTimeout(timer);
      done({ name: "agent finished", ok: code === 0 && !timedOut, ...(code === 0 && !timedOut ? {} : { detail: timedOut ? `stopped after ${options.timeout} minutes` : output.slice(-600) }) });
    });
    child.stdin.end(prompt);
  });
}

const freePort = () => new Promise<number>((done) => {
  const server = createServer().listen(0, "127.0.0.1", () => {
    const { port } = server.address() as { port: number };
    server.close(() => done(port));
  });
});

/** Serve the built page and look at it the way a person does: both themes, desktop and phone. */
async function inspect(app: string): Promise<Check[]> {
  const port = await freePort();
  const server: ChildProcess = spawn(join(app, "node_modules/.bin/next"), ["start", "-p", String(port), "-H", "127.0.0.1"], { cwd: app, stdio: "ignore", env: cleanEnv() });
  const browser = await chromium.launch();
  const axe = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
  const checks: Check[] = [];
  try {
    const url = `http://127.0.0.1:${port}`;
    for (let attempt = 0; attempt < 60; attempt++) {
      if (await fetch(url).then(() => true, () => false)) break;
      await new Promise((done) => setTimeout(done, 500));
    }
    for (const theme of ["light", "dark"] as const) for (const width of [1280, 390]) {
      const page = await browser.newPage({ viewport: { width, height: 844 }, colorScheme: theme });
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => { if (message.type() === "error" && !message.text().includes("favicon")) errors.push(message.text()); });
      await page.goto(url, { waitUntil: "networkidle" });
      await page.evaluate((dark) => document.documentElement.classList.toggle("dark", dark), theme === "dark");
      await page.waitForTimeout(400);
      const text = (await page.locator("body").innerText()).trim();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      await page.evaluate(axe);
      const violations = await page.evaluate(async () => {
        const result = await (window as unknown as { axe: { run(): Promise<{ violations: { id: string; impact: string; nodes: { html: string }[] }[] }> } }).axe.run();
        return result.violations.filter(({ impact }) => impact === "serious" || impact === "critical").map(({ id, nodes }) => `${id}: ${nodes[0]?.html.slice(0, 120)}`);
      });
      const problems = [...errors, ...violations, ...(text ? [] : ["the page is empty"]), ...(overflow > 1 ? [`scrolls sideways by ${overflow}px`] : [])];
      checks.push({ name: `renders cleanly, ${theme} ${width}px`, ok: problems.length === 0, ...(problems.length ? { detail: problems.join("; ").slice(0, 600) } : {}) });
      await page.close();
    }
  } catch (error) {
    checks.push({ name: "renders", ok: false, detail: error instanceof Error ? error.message : String(error) });
  } finally {
    await browser.close();
    server.kill("SIGTERM");
  }
  return checks;
}

const PROMPT = `Build the screen described below in this Next.js app. Put it in app/page.tsx; add client components under app/ when it needs state. Use @revido/kit for all UI.
Before you finish, run "pnpm exec tsc --noEmit" and "pnpm exec eslint app --max-warnings 0" and fix every problem.

`;

async function runTask(agent: string, template: string, work: string, task: { id: string; body: string }): Promise<TaskResult> {
  const app = join(work, task.id);
  cpSync(template, app, { recursive: true, verbatimSymlinks: true });
  const before = new Map(sources(app));
  const started = Date.now();
  // The agent gets the brief, never the grading patterns.
  const finished = await askAgent(agent, PROMPT + task.body.replace(/^## Checks[\s\S]*$/m, "").trim(), app);
  const seconds = (Date.now() - started) / 1000;
  const changed = sources(app).filter(([path, text]) => before.get(path) !== text);
  const checks: Check[] = [finished, { name: "wrote a screen", ok: changed.length > 0 }, ...gradeSource(changed.map(([, text]) => text).join("\n"), taskRules(task.body))];
  checks.push(check("types", run("pnpm", ["exec", "tsc", "--noEmit"], app)), check("kit lint", run("pnpm", ["exec", "eslint", "app", "--max-warnings", "0"], app)));
  const build = check("builds", run("pnpm", ["build"], app));
  checks.push(build, ...(build.ok ? await inspect(app) : []));
  return { task: task.id, agent, checks, seconds };
}

function sources(app: string): [string, string][] {
  return readdirSync(join(app, "app"), { recursive: true, encoding: "utf8" }).filter((name) => /\.tsx?$/.test(name)).map((name) => [name, readFileSync(join(app, "app", name), "utf8")]);
}

async function main() {
  const tasks = readTasks();
  const agent = options.agent;
  if (!agent) {
    console.log(`${tasks.length} tasks are ready: ${tasks.map(({ id }) => id).join(", ")}\nNo agent was called. Add --agent=claude or --agent=codex to run them.`);
    return;
  }
  if (agent !== "claude" && agent !== "codex") throw new Error(`Unknown agent "${agent}". Use claude or codex.`);
  if (spawnSync(agent, ["--version"]).error) throw new Error(`The "${agent}" command is not installed.`);
  const work = mkdtempSync(join(tmpdir(), "kit-eval-"));
  try {
    const template = stageTemplate(work);
    const results: TaskResult[] = [];
    for (const task of tasks) {
      console.log(`\n${task.id}…`);
      const result = await runTask(agent, template, work, task);
      results.push(result);
      console.log(passed(result) ? "pass" : result.checks.filter(({ ok }) => !ok).map(({ name, detail }) => `  FAIL ${name}${detail ? `: ${detail}` : ""}`).join("\n"));
    }
    const { version } = JSON.parse(readFileSync(join(template, "node_modules/@revido/kit/package.json"), "utf8")) as { version: string };
    const label = options.model ? `${agent} ${options.model}` : agent;
    const now = new Date().toISOString();
    mkdirSync(RESULTS, { recursive: true });
    const out = join(RESULTS, `${now.slice(0, 16).replaceAll(":", "")}-${agent}`);
    writeFileSync(`${out}.md`, scorecard(results, { date: now.slice(0, 10), kitVersion: version, agent: label }));
    writeFileSync(`${out}.json`, `${JSON.stringify({ date: now, kitVersion: version, agent: label, results }, null, 2)}\n`);
    console.log(`\n${readFileSync(`${out}.md`, "utf8")}\nSaved ${relative(process.cwd(), out)}.md`);
    const rate = results.filter(passed).length / results.length;
    if (rate < Number(options["min-pass"])) throw new Error(`Pass rate ${rate.toFixed(2)} is below ${options["min-pass"]}`);
  } finally {
    if (options.keep) console.log(`Kept ${work}`);
    else if (existsSync(work)) rmSync(work, { recursive: true, force: true });
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
