import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * One name per idea. Agents copy whichever spelling they meet first, so the
 * Kit never keeps a deprecated alias next to the canonical name (Button
 * `default` = `primary`, `destructive` = `danger`, Badge shadcn variants…).
 */
const COMPONENTS = join(__dirname, "components");

function componentSources(): Array<{ file: string; source: string }> {
  return readdirSync(COMPONENTS, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".tsx") && !/\.(test|examples|demo)\.tsx$/.test(file))
    .map((file) => ({ file, source: readFileSync(join(COMPONENTS, file), "utf8") }));
}

describe("Kit vocabulary", () => {
  it("keeps no deprecated aliases in component APIs", () => {
    const offenders = componentSources()
      .filter(({ source }) => source.includes("@deprecated"))
      .map(({ file }) => file);
    expect(offenders, "Remove the alias and migrate its callers instead of deprecating").toEqual([]);
  });

  it('says "danger", never "destructive", for the red intent', () => {
    const offenders = componentSources()
      .filter(({ source }) => /["']destructive["']/.test(source))
      .map(({ file }) => file);
    expect(offenders).toEqual([]);
  });
});
