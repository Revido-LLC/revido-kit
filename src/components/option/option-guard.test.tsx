import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = join(__dirname, "..");
// A conversation has a 40px avatar beside two or three lines, not an option's 16px mark beside one label.
const OWN_ANATOMY = ["conversation-row/conversation-row.tsx"];
const sources = () => readdirSync(root, { recursive: true, encoding: "utf8" })
  .filter((file) => file.endsWith(".tsx") && !/\.(test|examples|demo)\.tsx$/.test(file))
  .map((file) => ({ file, source: readFileSync(join(root, file), "utf8") }));

describe("Kit option rendering", () => {
  it("routes list primitives with leading visuals through OptionItemContent", () => {
    const offenders = sources().filter(({ file, source }) => {
      if (OWN_ANATOMY.includes(file)) return false;
      const listPrimitive = /<(?:ListBoxItem|AriaMenuItem|Cmdk\.Item|GridListItem|ToggleButton)\b/.test(source);
      const leadingVisual = /(?:leading|icon|dot|avatar)\??:|OptionLeading|\.(?:leading|icon|dot|avatar)\b|\bleading=/.test(source);
      return listPrimitive && leadingVisual && !source.includes("<OptionItemContent");
    }).map(({ file }) => file);
    expect(offenders, "Use OptionItemContent so leading and selection metrics cannot drift").toEqual([]);
  });
  it("does not reintroduce ad-hoc item icon or dot props", () => {
    const offenders = sources().filter(({ source }) => /<(?:MenuItem|SelectItem|CommandItem)\b[^>]*\b(?:icon|dot)=/.test(source)).map(({ file }) => file);
    expect(offenders).toEqual([]);
  });
});
