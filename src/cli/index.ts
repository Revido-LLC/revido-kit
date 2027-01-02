#!/usr/bin/env node
/// <reference types="node" />
/**
 * Zero-dependency Kit CLI.
 *
 *   revido init [--yes] [--dry-run] [--cwd <dir>]
 *   revido check [files] [--save] [--all] [--json] [--cwd <dir>]
 *   revido upgrade [--force] [--dry-run]
 *   revido add-recipe <slug> [--force] [--registry <r.json>]
 *   revido find <words>
 *   revido docs [Component]
 *   revido help
 *
 * Parsing uses `node:util` parseArgs; every command also works when imported
 * (`runCli`) so tests can drive it without a subprocess.
 */
import { realpathSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { addRecipe } from "./commands/add-recipe";
import { checkProject } from "./commands/check";
import { printDocs, printMatches } from "./commands/docs";
import { initProject } from "./commands/init";
import { upgradeProject } from "./commands/upgrade";
import { createIO, type CliIO } from "./io";

export type { CliIO } from "./io";

export const CLI_COMMANDS = ["init", "check", "upgrade", "add-recipe", "find", "docs", "help"] as const;
export type CliCommand = (typeof CLI_COMMANDS)[number];

export interface CliOptions {
  yes: boolean;
  dryRun: boolean;
  force: boolean;
  cwd: string;
  registry?: string;
  /** `check`: write the baseline. */
  save: boolean;
  /** `check`: list every finding. */
  all: boolean;
  /** `check`: print the result as data. */
  json: boolean;
  help: boolean;
}

export interface ParsedCli {
  command: CliCommand;
  /** The command's positional argument (recipe slug, component name or search words). */
  argument?: string;
  /** Everything after the command, one by one (the files of `check`). */
  arguments: string[];
  options: CliOptions;
}

export function parseCliArgs(argv: string[], cwd = process.cwd()): ParsedCli {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      yes: { type: "boolean", short: "y", default: false },
      "dry-run": { type: "boolean", default: false },
      force: { type: "boolean", default: false },
      cwd: { type: "string" },
      registry: { type: "string" },
      save: { type: "boolean", default: false },
      all: { type: "boolean", default: false },
      json: { type: "boolean", default: false },
      help: { type: "boolean", short: "h", default: false },
    },
  });

  const [first, ...rest] = positionals;
  const command = first ?? "help";
  if (!(CLI_COMMANDS as readonly string[]).includes(command)) {
    throw new Error(`Unknown command "${command}". Run "revido help" to see the available commands.`);
  }

  return {
    command: command as CliCommand,
    argument: rest.length ? rest.join(" ") : undefined,
    arguments: rest,
    options: {
      yes: values.yes ?? false,
      dryRun: values["dry-run"] ?? false,
      force: values.force ?? false,
      cwd: resolve(values.cwd ?? cwd),
      registry: values.registry,
      save: values.save ?? false,
      all: values.all ?? false,
      json: values.json ?? false,
      help: values.help ?? false,
    },
  };
}

export function helpText(): string {
  return `Revido Kit CLI

Usage: revido <command> [options]

Commands:
  init                  Set up an app: package, stylesheet, lint rules, provider and check script
  check [files]         Score how far the app uses the Kit and list where it does not
  upgrade               Rewrite old import paths and repair what the lint rules can
  add-recipe <slug>     Copy a registry recipe into the project
  find <words>          Search the installed components
  docs [Component]      Print a component page, or the full index
  help                  Show this message

Options:
  -y, --yes             Accept prompts (non-interactive runs)
      --dry-run         Print changes without writing
      --force           Overwrite files / ignore a dirty git tree
      --cwd <dir>       Project directory (default: current)
      --save            check: accept today's findings in kit-baseline.json, or lower them
      --all             check: list every finding, also accepted ones
      --json            check: print the result as JSON
      --registry <path> r.json to resolve add-recipe slugs from
  -h, --help            Show this message`;
}

function message(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export async function runCli(argv: string[], overrides: Partial<CliIO> = {}): Promise<number> {
  const io = createIO(overrides);

  let parsed: ParsedCli;
  try {
    parsed = parseCliArgs(argv, io.cwd);
  } catch (error) {
    io.err(`error: ${message(error)}`);
    return 1;
  }

  if (parsed.options.help || parsed.command === "help") {
    io.out(helpText());
    return 0;
  }

  try {
    switch (parsed.command) {
      case "init":
        await initProject(
          { cwd: parsed.options.cwd, yes: parsed.options.yes, dryRun: parsed.options.dryRun },
          io,
        );
        return 0;
      case "check": {
        const { cwd, save, all, json } = parsed.options;
        const result = await checkProject({ cwd, paths: parsed.arguments, save, all, json }, io);
        return result.passed ? 0 : 1;
      }
      case "upgrade":
        await upgradeProject(
          { cwd: parsed.options.cwd, force: parsed.options.force, dryRun: parsed.options.dryRun },
          io,
        );
        return 0;
      case "add-recipe":
        if (!parsed.argument) throw new Error("add-recipe needs a recipe slug: revido add-recipe badge");
        addRecipe(
          {
            cwd: parsed.options.cwd,
            slug: parsed.argument,
            force: parsed.options.force,
            dryRun: parsed.options.dryRun,
            registry: parsed.options.registry,
          },
          io,
        );
        return 0;
      case "find":
        if (!parsed.argument) throw new Error("find needs words to search for: revido find date range");
        printMatches(parsed.argument, io);
        return 0;
      case "docs":
        printDocs(parsed.argument, io);
        return 0;
    }
  } catch (error) {
    io.err(`error: ${message(error)}`);
    return 1;
  }
}

/** npm runs the bin through a symlink in node_modules/.bin, so compare real paths. */
export function isEntry(script: string | undefined, moduleUrl: string): boolean {
  if (script === undefined) return false;
  try {
    return realpathSync(script) === realpathSync(fileURLToPath(moduleUrl));
  } catch {
    return false;
  }
}

const isMain = isEntry(process.argv[1], import.meta.url);
if (isMain) {
  // `revido docs button | head` closes the pipe early; that is not an error.
  process.stdout.on("error", (error: NodeJS.ErrnoException) => {
    if (error.code === "EPIPE") process.exit(0);
    throw error;
  });
  void runCli(process.argv.slice(2)).then((code) => {
    process.exitCode = code;
  });
}
