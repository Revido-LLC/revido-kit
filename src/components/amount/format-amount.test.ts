import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import * as kit from "../../index";
import { formatAmount } from "./format-amount";

const DIRECTIVE = /^\s*["']use client["']/;
const sourceOf = (file: string) => readFileSync(file, "utf8");

/** The file and every file it imports relatively, transitively. */
function moduleGraph(entry: string, seen = new Set<string>()): Set<string> {
  if (seen.has(entry)) return seen;
  seen.add(entry);
  for (const [, spec] of sourceOf(entry).matchAll(/from\s+["'](\.{1,2}\/[^"']+)["']/g)) {
    const base = resolve(dirname(entry), spec!);
    const file = [`${base}.ts`, `${base}.tsx`, join(base, "index.ts")].find((candidate) => existsSync(candidate));
    if (file) moduleGraph(file, seen);
  }
  return seen;
}

describe("formatAmount (server-safe module)", () => {
  it("lives in a module without a client boundary, all the way down", () => {
    const graph = [...moduleGraph(join(__dirname, "format-amount.ts"))];
    expect(graph.length).toBeGreaterThan(1);
    for (const file of graph) expect(sourceOf(file), file).not.toMatch(DIRECTIVE);
  });

  it("reaches the package root through the amount barrel, not the 'use client' component file", () => {
    // Re-exported through amount.tsx, a server component would receive a client reference instead.
    expect(sourceOf(join(__dirname, "index.ts"))).toMatch(/export \{ formatAmount, [^}]+\} from "\.\/format-amount";/);
    expect(sourceOf(join(__dirname, "amount.tsx"))).not.toMatch(/export\s*(\*|\{[^}]*formatAmount)[^;]*from "\.\/format-amount"/);
    expect(kit.formatAmount).toBe(formatAmount);
    // The parts helper stays internal to Amount.
    expect(kit).not.toHaveProperty("formatAmountParts");
    expect(kit.formatAmount(-5, { locale: "en-US", format: { style: "currency", currency: "USD" } })).toBe("−$5.00");
  });

  it("reuses one Intl.NumberFormat per locale and option set", () => {
    formatAmount(1.25, { locale: "de-DE", format: { style: "currency", currency: "EUR" } });
    const original = Intl.NumberFormat;
    let constructed = 0;
    Intl.NumberFormat = new Proxy(original, { construct: (target, args) => { constructed += 1; return Reflect.construct(target, args); } });
    try {
      expect(formatAmount(2.5, { locale: "de-DE", format: { style: "currency", currency: "EUR" } })).toBe("2,50\u00a0€");
      expect(formatAmount(-3, { locale: "de-DE", format: { style: "currency", currency: "EUR" } })).toBe("−3,00\u00a0€");
      expect(constructed).toBe(0);
    } finally {
      Intl.NumberFormat = original;
    }
  });
});
