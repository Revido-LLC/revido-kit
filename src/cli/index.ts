#!/usr/bin/env node
/// <reference types="node" />
/**
 * Zero-dependency Kit CLI.
 *
 *   revido init [--yes] [--dry-run] [--cwd <dir>]
 *   revido upgrade [--force] [--dry-run]
 *   revido add-recipe <slug> [--force] [--registry <r.json>]
 *   revido help
 *
 * Parsing uses `node:util` parseArgs; every command also works when imported
 * (`runCli`) so tests can drive it without a subprocess.
 */
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { addRecipe } from "./commands/add-recipe";
import { initProject } from "./commands/init";
import { upgradeProject } from "./commands/upgrade";
import { createIO, type CliIO } from "./io";

export type { CliIO } from "./io";

export const CLI_COMMANDS = ["init", "upgrade", "add-recipe", "help"] as const;
export type CliCommand = (typeof CLI_COMMANDS)[number];

export interface CliOptions {
  yes: boolean;
  dryRun: boolean;
  force: boolean;
  cwd: string;
  registry?: string;
  help: boolean;
}

export interface ParsedCli {
  command: CliCommand;
  /** The command's positional argument (recipe slug for add-recipe). */
  argument?: string;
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
      help: { type: "boolean", short: "h", default: false },
    },
  });

  const [first, second] = positionals;
  const command = first ?? "help";
  if (!(CLI_COMMANDS as readonly string[]).includes(command)) {
    throw new Error(`Unknown command "${command}". Run "revido help" to see the available commands.`);
  }

  return {
    command: command as CliCommand,
    argument: second,
    options: {
      yes: values.yes ?? false,
      dryRun: values["dry-run"] ?? false,
      force: values.force ?? false,
      cwd: resolve(values.cwd ?? cwd),
      registry: values.registry,
      help: values.help ?? false,
    },
  };
}

export function helpText(): string {
  return `Revido Kit CLI

Usage: revido <command> [options]

Commands:
  init                  Add the Kit stylesheet import to an app
  upgrade               Rewrite legacy Kit import paths
  add-recipe <slug>     Copy a registry recipe into the project
  help                  Show this message

Options:
  -y, --yes             Accept prompts (non-interactive runs)
      --dry-run         Print changes without writing
      --force           Overwrite files / ignore a dirty git tree
      --cwd <dir>       Project directory (default: current)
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
      case "upgrade":
        upgradeProject(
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
    }
  } catch (error) {
    io.err(`error: ${message(error)}`);
    return 1;
  }
}

const isMain = process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  void runCli(process.argv.slice(2)).then((code) => {
    process.exitCode = code;
  });
}
