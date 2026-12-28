import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Browser APIs the Kit reaches through one helper. `Intl` formatters are slow to build, so they come from a cache; a
 * `ResizeObserver` needs the same check for a browser without it and the same cleanup everywhere.
 */
const HELPERS = [
  { api: /\bIntl\.\w*Format\(/, helper: "lib/intl-formatters.ts", use: "a cached…Format() helper" },
  { api: /\bnew ResizeObserver\(/, helper: "lib/use-resize-observer.ts", use: "useResizeObserver() or observeResize()" },
];

/** Uses of a wrapped API outside its helper. */
function violations(file: string, source: string): string[] {
  return source.split("\n").flatMap((line, index) =>
    HELPERS.filter(({ api, helper }) => file !== helper && api.test(line)).map(({ helper, use }) => `${file}:${index + 1}: use ${use} from ${helper}`));
}

/** Everything that ships. Examples show what an app writes, and an app cannot import these helpers. */
const sources = readdirSync(__dirname, { recursive: true, encoding: "utf8" })
  .filter((file) => /\.tsx?$/.test(file) && !/\.(test|examples)\.tsx?$/.test(file) && !/^generated\/|__fixtures__/.test(file));

describe("shared helpers", () => {
  it("recognises a hand-made formatter or observer", () => {
    for (const sample of [
      "const format = new Intl.NumberFormat(locale).format;",
      "const names = Intl.ListFormat(locale, { type: \"unit\" });",
      "const observer = new ResizeObserver(measure);",
    ]) expect(violations("components/card/card.tsx", sample), sample).toHaveLength(1);
    expect(violations("components/card/card.tsx", "const options: Intl.NumberFormatOptions = {}; const names = new Intl.DisplayNames([locale]);")).toEqual([]);
    expect(violations("lib/use-resize-observer.ts", "const observer = new ResizeObserver(measure);")).toEqual([]);
  });

  it("finds the sources, the helpers among them", () => {
    expect(sources.length).toBeGreaterThan(300);
    for (const { helper } of HELPERS) expect(sources).toContain(helper);
  });

  it("builds formatters and resize observers only in their helper", () => {
    expect(sources.flatMap((file) => violations(file, readFileSync(resolve(__dirname, file), "utf8")))).toEqual([]);
  });
});
