/**
 * Development sync runner: rebuild the generated tokens and docs when `src/`
 * changes.
 *
 *   tsx scripts/dev.ts                  watch src/ and rebuild on change
 *   tsx scripts/dev.ts --sync           one-shot rebuild, then exit
 *   tsx scripts/dev.ts --component=badge
 *                                       narrow the rebuild to one component
 *                                       (watch: only its folder + tokens;
 *                                       sync: docs only, tokens are unchanged)
 *   tsx scripts/dev.ts --debounce-ms=500
 *
 * Uses only Node built-ins: `fs.watch` (recursive) plus a debounce and a
 * cooldown so the generated writes from a build never trigger another build.
 */
import { spawnSync } from "node:child_process";
import { watch, type FSWatcher } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

export interface DevOptions {
  sync: boolean;
  component?: string;
  debounceMs: number;
}

/** Ignore generated output and anything outside the watched source tree. */
const SOURCE_EXTENSION = /\.(?:ts|tsx|css|json|md)$/;
const GENERATED_PREFIX = "src/generated/";

export function parseDevArgs(argv: string[]): DevOptions {
  const { values } = parseArgs({
    args: argv,
    options: {
      sync: { type: "boolean", default: false },
      component: { type: "string" },
      "debounce-ms": { type: "string" },
    },
  });
  const debounceMs = Number(values["debounce-ms"] ?? 250);
  return {
    sync: values.sync ?? false,
    component: values.component,
    debounceMs: Number.isFinite(debounceMs) && debounceMs >= 0 ? debounceMs : 250,
  };
}

function normalize(path: string): string {
  return path.split(sep).join("/").replace(/^\.\//, "");
}

/**
 * Whether a path reported by the watcher should trigger a rebuild. `path` is
 * relative to the project root (e.g. `src/components/badge/badge.tsx`).
 */
export function shouldRebuild(changedPath: string, component?: string): boolean {
  const path = normalize(changedPath);
  if (!path.startsWith("src/")) return false;
  if (path.startsWith(GENERATED_PREFIX)) return false;
  if (/(?:^|\/)node_modules\//.test(path)) return false;
  if (!SOURCE_EXTENSION.test(path)) return false;
  if (component) {
    const inComponent = path.startsWith(`src/components/${component}/`);
    const inTokens = path.startsWith("src/tokens/") || path.startsWith("src/styles/");
    if (!inComponent && !inTokens) return false;
  }
  return true;
}

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function tsxCli(): string {
  return createRequire(import.meta.url).resolve("tsx/cli");
}

/** Runs one build script through tsx; returns its exit code. */
export function runScript(script: string, root = projectRoot): number {
  const result = spawnSync(process.execPath, [tsxCli(), join(root, "scripts", script)], {
    cwd: root,
    stdio: "inherit",
  });
  return result.status ?? 1;
}

/** One-shot rebuild. A component filter only needs the docs pass. */
export function runSync(options: { root?: string; component?: string } = {}): number {
  const root = options.root ?? projectRoot;
  const scripts = options.component ? ["build-docs.ts"] : ["build-tokens.ts", "build-docs.ts"];
  if (options.component) {
    console.log(`--component=${options.component}: running build-docs only (tokens did not change).`);
  }
  for (const script of scripts) {
    const code = runScript(script, root);
    if (code !== 0) return code;
  }
  return 0;
}

export interface WatchHandle {
  close: () => void;
}

export interface WatchOptions {
  root?: string;
  component?: string;
  debounceMs?: number;
  /** How long to ignore watcher events after a build finished. */
  cooldownMs?: number;
  /** Override the build for tests. */
  run?: () => number;
  onBuild?: (code: number) => void;
}

/**
 * Watches `src/` and rebuilds after a debounce. Returns a handle whose
 * `close()` stops the watcher and any pending rebuild.
 */
export function watchSource(options: WatchOptions = {}): WatchHandle {
  const root = options.root ?? projectRoot;
  const debounceMs = options.debounceMs ?? 250;
  const cooldownMs = options.cooldownMs ?? 1_000;
  const run = options.run ?? (() => runSync({ root, component: options.component }));

  let timer: ReturnType<typeof setTimeout> | undefined;
  let building = false;
  let ignoreUntil = 0;

  const build = () => {
    timer = undefined;
    building = true;
    try {
      const code = run();
      options.onBuild?.(code);
    } finally {
      building = false;
      ignoreUntil = Date.now() + cooldownMs;
    }
  };

  const watcher: FSWatcher = watch(join(root, "src"), { recursive: true }, (_event, filename) => {
    if (!filename) return;
    const path = `src/${normalize(filename.toString())}`;
    if (!shouldRebuild(path, options.component)) return;
    // A build's own writes arrive here too; the flag and cooldown drop them.
    if (building || Date.now() < ignoreUntil) return;
    if (timer) clearTimeout(timer);
    timer = setTimeout(build, debounceMs);
  });

  return {
    close: () => {
      if (timer) clearTimeout(timer);
      timer = undefined;
      watcher.close();
    },
  };
}

const isMain = process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const options = parseDevArgs(process.argv.slice(2));
  if (options.sync) {
    process.exitCode = runSync({ component: options.component });
  } else {
    console.log(`watching src/${options.component ? ` (component: ${options.component})` : ""} — Ctrl+C to stop`);
    const handle = watchSource({ component: options.component, debounceMs: options.debounceMs });
    const stop = () => {
      handle.close();
      process.exit(0);
    };
    process.on("SIGINT", stop);
    process.on("SIGTERM", stop);
  }
}
