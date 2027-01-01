import { describe, expect, it } from "vitest";
import registry from "./generated/registry.json";

/**
 * Example names are headings on the public docs site and descriptions feed the
 * agent manifest, so both must say what the example shows and when to use it.
 * Placeholder copy ("Literal anatomy 1") helps neither reader.
 */

interface ExamplesModule {
  meta?: { component: string; related?: string[]; controls?: Record<string, { options?: readonly string[] }> };
  examples: { name: string; description?: string }[];
}

const MODULES = (import.meta as unknown as { glob: (pattern: string, options: { eager: true }) => Record<string, ExamplesModule> }).glob("./**/*.examples.tsx", { eager: true });

const FILLER_NAME = /\b(literal|static anatomy|anatomy \d|candidate|lorem|foo|demo)\b/i;
const NUMBERED_NAME = /(^|\s)\d+$/;
const MIN_DESCRIPTION = 20;

const ENTRIES = Object.entries(MODULES).flatMap(([file, { examples }]) =>
  examples.map(({ name, description }) => ({ file, name, description: description?.trim() ?? "" })));

/** Entries whose `key` value appears more than once in the same file. */
function repeated(key: "name" | "description"): string[] {
  const seen = new Map<string, number>();
  const id = (entry: (typeof ENTRIES)[number]) => `${entry.file}\n${entry[key].toLowerCase()}`;
  for (const entry of ENTRIES) seen.set(id(entry), (seen.get(id(entry)) ?? 0) + 1);
  return ENTRIES.filter((entry) => entry[key] && seen.get(id(entry))! > 1).map(({ file, name }) => `${file} "${name}"`);
}

describe("Kit example names and descriptions", () => {
  it("related names are components with a page of their own", () => {
    const pages = new Set(registry.components.map(({ component }) => component));
    const offenders = Object.entries(MODULES).flatMap(([file, { meta }]) => (meta?.related ?? []).filter((name) => !pages.has(name)).map((name) => `${file} "${name}"`));
    expect(offenders, "Use the public name of the component, as in src/generated/registry.json").toEqual([]);
  });

  it("finds the examples", () => {
    expect(Object.keys(MODULES).length).toBeGreaterThan(50);
    expect(ENTRIES.length).toBeGreaterThan(300);
  });

  it("names say what the example shows", () => {
    const offenders = ENTRIES.filter(({ name }) => FILLER_NAME.test(name) || NUMBERED_NAME.test(name));
    expect(offenders.map(({ file, name }) => `${file} "${name}"`), "Name the task the example shows, such as \"Delete confirmation\"").toEqual([]);
  });

  it("names are unique within a file", () => {
    expect(repeated("name")).toEqual([]);
  });

  it("every example has a useful description", () => {
    const offenders = ENTRIES.filter(({ description }) => description.length < MIN_DESCRIPTION);
    expect(offenders.map(({ file, name }) => `${file} "${name}"`), "Say in one sentence when to use this or what to notice").toEqual([]);
  });

  // "Compare all eight variants": such a number has to follow the options of the control with that name.
  it("counts of variants, tones, sizes and the like are right", () => {
    const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
    const COUNT = new RegExp(`\\b(\\d+|${WORDS.join("|")}) (?:[\\w-]+ )??([a-z]+)s\\b`, "gi");
    let checked = 0;
    const offenders = Object.entries(MODULES).flatMap(([file, { meta, examples }]) => examples.flatMap(({ name, description = "" }) =>
      [...description.matchAll(COUNT)].flatMap(([text, number, noun]) => {
        const options = meta?.controls?.[noun!.toLowerCase()]?.options;
        if (!options) return [];
        checked += 1;
        // A numbered family counts on its own: `category-1` to `category-8` are eight tones.
        const counts = [options.length, options.filter((option) => /-\d+$/.test(option)).length];
        const count = WORDS.includes(number!.toLowerCase()) ? WORDS.indexOf(number!.toLowerCase()) : Number(number);
        return counts.includes(count) ? [] : [`${file} "${name}": "${text}", but the control has ${options.length}`];
      })));
    expect(offenders).toEqual([]);
    expect(checked).toBeGreaterThanOrEqual(3);
  });

  it("descriptions are not repeated within a file", () => {
    expect(repeated("description")).toEqual([]);
  });
});
