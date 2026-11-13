import { describe, expect, it } from "vitest";
import { baseUtility, classifyClass, findRestyle } from "../eslint/restyle.js";

describe("classifyClass", () => {
  it.each([
    ["mt-4", "placement"], ["-mt-2", "placement"], ["md:w-full", "placement"], ["col-span-2", "placement"],
    ["text-left", "placement"], ["sr-only", "placement"], ["truncate", "placement"], ["absolute", "placement"],
    ["text-muted-foreground", "color"], ["hover:text-foreground", "color"], ["bg-card", "color"],
    ["border-border", "color"], ["border-t-primary", "color"], ["opacity-50", "color"],
    ["text-xs", "type"], ["text-2xs", "type"], ["text-body", "type"], ["font-medium", "type"], ["uppercase", "type"],
    ["p-4", "spacing"], ["!p-0", "spacing"], ["gap-1.5", "spacing"], ["space-y-3", "spacing"],
    ["h-7", "size"], ["size-5", "size"], ["[&_svg]:size-4", "size"],
    ["rounded-full", "shape"], ["border", "shape"], ["border-2", "shape"], ["border-t", "shape"], ["shadow-none", "shape"],
    ["group", null], ["cursor-pointer", null], ["transition-colors", null],
  ] as const)("%s → %s", (token, group) => expect(classifyClass(token)).toBe(group));

  it("strips variants, important and negative prefixes", () => {
    expect(baseUtility("data-[state=open]:hover:!-mt-2")).toBe("mt-2");
    expect(baseUtility("[&_svg]:size-4")).toBe("size-4");
  });
});

describe("findRestyle", () => {
  it("reports owned classes with hints and ignores placement", () => {
    expect(findRestyle("Label", ["mt-2", "text-muted-foreground", "text-body"])).toEqual({
      classes: ["text-muted-foreground", "text-body"],
      hints: ['tone="muted"', 'size="md"'],
    });
    expect(findRestyle("Button", ["w-full", "ml-auto"])).toBeNull();
  });
  it("applies per-component allowances", () => {
    expect(findRestyle("Skeleton", ["h-4", "w-32", "rounded-full"])).toBeNull();
    expect(findRestyle("CardContent", ["pt-6"])).toBeNull();
    expect(findRestyle("CardHeader", ["border-b", "pb-4"])).toBeNull();
    expect(findRestyle("CardHeader", ["bg-muted"])?.classes).toEqual(["bg-muted"]);
    expect(findRestyle("Card", ["space-y-3"])).toBeNull();
    expect(findRestyle("Card", ["p-4"])).toEqual({ classes: ["p-4"], hints: ['padding="md"'] });
    expect(findRestyle("Icon", ["size-5", "text-muted-foreground"])?.hints).toEqual(["the size prop", "the tone prop"]);
  });
  it("names existing options for restated classes", () => {
    expect(findRestyle("Input", ["h-8"])?.hints).toEqual(["h-8 is already the default height; remove it"]);
    expect(findRestyle("Button", ["rounded-full"])?.hints).toEqual(["rounded-full is already the default shape; remove it"]);
  });
  it("keeps variant-prefixed tokens, dedupes, and allows prefixed gaps", () => {
    expect(findRestyle("Button", ["hover:text-foreground", "hover:text-foreground"])?.classes).toEqual(["hover:text-foreground"]);
    expect(findRestyle("Page", ["gap-1.5", "md:space-y-3"])).toBeNull();
    expect(findRestyle("Unknown", ["p-4"])).toEqual({ classes: ["p-4"], hints: [] });
  });
});
