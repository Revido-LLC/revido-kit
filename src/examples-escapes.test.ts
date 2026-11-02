import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/** JSX attribute strings ("…") do not process escapes, so `\n` renders literally. */
const ATTRIBUTE_ESCAPE = /\s[A-Za-z]+="[^"\n]*\\[nt][^"\n]*"/;

function examples(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return examples(path);
    return name.endsWith(".examples.tsx") ? [path] : [];
  });
}

describe("example sources", () => {
  it("never put escape sequences in JSX attribute strings", () => {
    const offenders = examples(join(__dirname)).flatMap((file) =>
      readFileSync(file, "utf8").split("\n").flatMap((line, index) =>
        // Template literals hold the copyable `code` snippets; only JSX attributes matter.
        !line.includes("`") && ATTRIBUTE_ESCAPE.test(line) ? [`${file}:${index + 1}`] : []));
    expect(offenders, "Use {\"…\\n…\"} so the escape is processed").toEqual([]);
  });
});
