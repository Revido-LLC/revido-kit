import { spawnSync } from "node:child_process";
import { createInterface } from "node:readline/promises";

/** Everything a command needs from the outside world, so tests can fake it. */
export interface CliIO {
  /** Project directory the command runs against (overridden by --cwd). */
  cwd: string;
  out: (text: string) => void;
  err: (text: string) => void;
  /** Asks before writing; undefined when there is no terminal to ask in, as in CI or for an agent. */
  confirm: (message: string) => Promise<boolean | undefined>;
  /** Runs a command in a folder and shows its output; false when it cannot start or fails. */
  run: (command: string, args: string[], cwd: string) => boolean;
}

/** One command for the shell of Windows, or undefined with a character that it reads as more than text, also in quotes. */
function windowsCommand(parts: string[]): string | undefined {
  if (parts.some((part) => /["%!\r\n]/.test(part))) return undefined;
  return parts.map((part) => /^[\w@./\\:=+-]+$/.test(part) ? part : `"${part}"`).join(" ");
}

function runInTerminal(command: string, args: string[], cwd: string): boolean {
  if (process.platform !== "win32") return spawnSync(command, args, { cwd, stdio: "inherit" }).status === 0;
  // There the package managers are scripts, which only a shell can start. It gets one string: Node does not quote a list
  // of arguments for it, and warns about one (DEP0190).
  const line = windowsCommand([command, ...args]);
  return line !== undefined && spawnSync(line, { cwd, stdio: "inherit", shell: true }).status === 0;
}

async function askInTerminal(message: string): Promise<boolean | undefined> {
  if (!process.stdin.isTTY) return undefined;
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    const answer = (await rl.question(`${message} [Y/n] `)).trim();
    return answer === "" || /^y(?:es)?$/i.test(answer);
  } finally {
    rl.close();
  }
}

export function createIO(overrides: Partial<CliIO> = {}): CliIO {
  return {
    cwd: process.cwd(),
    out: (text) => process.stdout.write(`${text}\n`),
    err: (text) => process.stderr.write(`${text}\n`),
    confirm: askInTerminal,
    run: runInTerminal,
    ...overrides,
  };
}
