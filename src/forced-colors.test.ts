import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

/**
 * Forced colors (Windows high contrast) remove every background and shadow. A mark that is only a background says what
 * it is with one of the `forced-*` utilities of `styles/utilities.css`, so no component has a rule of its own.
 */
const SHARED = ["forced-mark", "forced-on", "forced-on-mark", "forced-track", "forced-chosen", "forced-data"];
const read = (path: string) => readFileSync(join(__dirname, path), "utf8");

it("defines each shared utility for forced colors only", () => {
  const css = read("styles/utilities.css");
  for (const name of SHARED) expect(css).toMatch(new RegExp(`@utility ${name} \\{\\s*@media \\(forced-colors: active\\)`));
});

it.each([
  ["components/switch/switch.tsx", ["forced-track", "forced-on", "forced-mark", "forced-on-mark"]],
  ["components/slider/slider.tsx", ["forced-track", "forced-on"]],
  ["lib/segment-styles.ts", ["forced-chosen"]],
  ["lib/chart-scale.ts", ["forced-data"]],
  ["components/radio-group/radio-group.tsx", ["forced-mark"]],
  ["components/meter/meter.tsx", ["forced-track", "forced-data"]],
  ["components/calendar/calendar.tsx", ["forced-chosen"]],
])("%s keeps its marks visible", (file, names) => {
  const source = read(file);
  for (const name of names) expect(source, name).toMatch(new RegExp(`(?<![\\w-])${name}(?![\\w-])`));
});

it("has no component with forced colors of its own but for the place of an outline", () => {
  const files = readdirSync(join(__dirname, "components"), { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".tsx") && !file.includes(".test."));
  const own = files.flatMap((file) => [...read(`components/${file}`).matchAll(/forced-colors:[\w:-]+/g)].map(([token]) => `${file}: ${token}`));
  expect(own.filter((token) => !/outline/.test(token))).toEqual([]);
});
