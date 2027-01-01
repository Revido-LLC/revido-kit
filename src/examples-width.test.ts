import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

/** A phone of 320px leaves an example 288px or less, so a wider frame has to give way: `w-(--size-step-80) max-w-full`. */
it("gives every wide example a way to fit a small phone", () => {
  const tooWide: string[] = [];
  for (const dir of ["components", "editor", "map"]) for (const name of readdirSync(join(__dirname, dir), { recursive: true, encoding: "utf8" })) {
    if (!/\.(?:examples|demo|recipe)\.tsx$/.test(name)) continue;
    readFileSync(join(__dirname, dir, name), "utf8").split("\n").forEach((line, index) => {
      for (const [classes, min, step] of line.matchAll(/[^"'`]*(?<![\w:-])(min-)?w-\(--(?:size-step-(\d+)|popover-width-\w+)\)[^"'`]*/g)) {
        const isWide = step === undefined || Number(step) * 4 > 280;
        // A least width wins from `max-w-full`, so it cannot give way.
        if (isWide && (min || !/(?<![\w:-])max-w-full/.test(classes))) tooWide.push(`${dir}/${name}:${index + 1}`);
      }
    });
  }
  expect(tooWide).toEqual([]);
});
