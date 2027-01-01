import { spawnSync } from "node:child_process";
import { createInterface } from "node:readline/promises";

/** Everything a command needs from the outside world, so tests can fake it. */
export interface CliIO {
  /** Project directory the command runs against (overridden by --cwd). */
  cwd: string;
  out: (text: string) => void;
  err: (text: string) => void;
  /** Asks before writing; resolves false when there is no interactive terminal. */
  confirm: (message: string) => Promise<boolean>;
  /** Runs a command in a folder and shows its output; false when it cannot start or fails. */
  run: (command: string, args: string[], cwd: string) => boolean;
}

function runInTerminal(command: string, args: string[], cwd: string): boolean {
  // On Windows the package managers are scripts, which only a shell can start.
  return spawnSync(command, args, { cwd, stdio: "inherit", shell: process.platform === "win32" }).status === 0;
}

async function askInTerminal(message: string): Promise<boolean> {
  if (!process.stdin.isTTY) return false;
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
