import { createInterface } from "node:readline/promises";

/** Everything a command needs from the outside world, so tests can fake it. */
export interface CliIO {
  /** Project directory the command runs against (overridden by --cwd). */
  cwd: string;
  out: (text: string) => void;
  err: (text: string) => void;
  /** Asks before writing; resolves false when there is no interactive terminal. */
  confirm: (message: string) => Promise<boolean>;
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
    ...overrides,
  };
}
