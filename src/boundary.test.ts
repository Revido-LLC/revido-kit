import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Revido Kit must run in any React 19 app (Next, Vite, …). Only the optional
 * `src/next/` adapter may import Next.js, and nothing may reach into an app.
 */
const SRC = join(__dirname);
const FORBIDDEN = [
  { pattern: /from ["']next(\/[^"']*)?["']/, why: "Next.js (only src/next/ may import it)" },
  { pattern: /from ["']@\//, why: "an app path alias (@/…)" },
  { pattern: /from ["']@supabase\//, why: "Supabase (data access belongs to apps)" },
  { pattern: /from ["']@revido\//, why: "a @revido workspace package (the Kit has no app dependencies)" },
  // Anchored to real import/export lines so usage examples in doc comments don't count.
  { pattern: /^\s*(?:import|export|\})[^\n]*from ["']@revido-llc\/kit/m, why: "itself by package name (use a relative import)" },
];

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return files(path);
    return /\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : [];
  });
}

describe("Kit boundary", () => {
  it("keeps the core framework-agnostic and app-independent", () => {
    const violations: string[] = [];
    for (const file of files(SRC)) {
      const rel = relative(SRC, file);
      const source = readFileSync(file, "utf8");
      for (const { pattern, why } of FORBIDDEN) {
        if (rel.startsWith("next/") && why.startsWith("Next.js")) continue;
        if (pattern.test(source)) violations.push(`${rel} imports ${why}`);
      }
    }
    expect(violations).toEqual([]);
  });
});
