import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const sources = ["components", "editor", "map", "agent", "compose", "lib"].flatMap((dir) =>
  readdirSync(resolve(__dirname, dir), { recursive: true, encoding: "utf8" })
    .filter((file) => /\.tsx?$/.test(file) && !/\.(test|examples|recipe|demo)\./.test(file))
    .map((file) => ({ file: `${dir}/${file}`, source: readFileSync(resolve(__dirname, dir, file), "utf8") })));

/** Text fields keep a soft halo because their border turns solid `ring` at the same time. */
const FIELD_HALO = /focus[\w-]*:border-ring/;

/** A focus ring needs 3:1 against its surface; the ring token is only checked at full strength. */
export function faintFocusRings(source: string): string[] {
  return source.split("\n").filter((line) => !FIELD_HALO.test(line)).flatMap((line) => line.match(/focus[\w-]*(?:\[[^\]]*\])?:ring-ring\/\d+/g) ?? []);
}

/** Icons that mean "previous/next" or "into": they must point the other way in right-to-left text. */
export function unmirroredIcons(source: string): string[] {
  const lines = source.split("\n");
  return lines.flatMap((line, index) => (line.match(/<(?:ChevronLeft|ChevronRight|ArrowLeft|ArrowRight)\b[^>]*>/g) ?? [])
    .filter((tag) => !tag.includes("rtl:") && !/direction-exception: \S/.test(`${lines[index - 1] ?? ""}${line}`)));
}

describe("focus and reading direction", () => {
  it("recognises the mistakes it guards against", () => {
    expect(faintFocusRings('"focus-visible:ring-3 focus-visible:ring-ring/35"')).toEqual(["focus-visible:ring-ring/35"]);
    expect(faintFocusRings('"focus:border-ring focus:ring-ring/28"')).toEqual([]);
    expect(unmirroredIcons('<ChevronRight aria-hidden className="size-4" />')).toHaveLength(1);
    expect(unmirroredIcons('<ChevronRight aria-hidden className="size-4 rtl:rotate-180" />')).toEqual([]);
  });

  it("draws every focus ring at full strength", () => {
    expect(sources.flatMap(({ file, source }) => faintFocusRings(source).map((hit) => `${file}: ${hit}`))).toEqual([]);
  });

  it("mirrors directional icons", () => {
    expect(sources.flatMap(({ file, source }) => unmirroredIcons(source).map((hit) => `${file}: ${hit}`))).toEqual([]);
  });

  it("asks an element for its direction, a width and a mounted page in one way", () => {
    const hits = (pattern: RegExp, home: string) => sources.filter(({ file, source }) => file !== home && pattern.test(source)).map(({ file }) => file);
    expect(hits(/getComputedStyle\([^)]*\)\.direction|\bstyle\.direction\b/, "lib/local-direction.ts"), "use directionOf").toEqual([]);
    // `md:` and `at-md:` are in rem, which is not the same width when the browser has a larger font.
    expect(hits(/useMediaQuery\([^)]*\d+px|matchMedia\([^)]*\d+px|useIs(?:AtLeast|Below)\([^)]*\d{3}/, ""), "write the width in rem").toEqual([]);
    expect(hits(/useSyncExternalStore\([^;]*=> (?:true|false), \(\) => (?:true|false)\)/, "lib/use-mounted.ts"), "use useMounted").toEqual([]);
    expect(hits(/linear-gradient\(to [^)]*(?:transparent|#000)/, ""), "use scroll-fade-x with useScrollFade").toEqual([]);
  });
});
