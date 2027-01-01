import { describe, expect, it } from "vitest";
import { baseUtility, classifyClass, findRestyle } from "../eslint/restyle.js";

describe("classifyClass", () => {
  it.each([
    ["mt-4", "placement"], ["-mt-2", "placement"], ["md:w-full", "placement"], ["col-span-2", "placement"],
    ["text-left", "placement"], ["sr-only", "placement"], ["truncate", "placement"], ["absolute", "placement"],
    ["text-muted-foreground", "color"], ["hover:text-foreground", "color"], ["bg-card", "color"],
    ["border-border", "color"], ["border-t-primary", "color"], ["opacity-50", "color"],
    ["text-xs", "type"], ["text-2xs", "type"], ["text-body", "type"], ["text-reading", "type"], ["font-medium", "type"], ["uppercase", "type"],
    ["p-4", "spacing"], ["!p-0", "spacing"], ["gap-1.5", "spacing"], ["space-y-3", "spacing"],
    ["h-7", "size"], ["size-5", "size"], ["[&_svg]:size-4", "size"], ["min-h-8", "size"],
    ["min-h-0", "placement"], ["md:min-h-0", "placement"],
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
      hints: ['`tone="muted"`', '`size="md"`'],
      notes: [],
    });
    expect(findRestyle("Button", ["w-full", "ml-auto"])).toBeNull();
  });
  it("applies per-component allowances", () => {
    expect(findRestyle("Skeleton", ["h-4", "w-32", "rounded-full"])).toBeNull();
    expect(findRestyle("CardContent", ["pt-6"])).toBeNull();
    expect(findRestyle("CardHeader", ["border-b", "pb-4"])).toBeNull();
    expect(findRestyle("CardHeader", ["bg-muted"])?.classes).toEqual(["bg-muted"]);
    expect(findRestyle("Card", ["space-y-3"])).toBeNull();
    expect(findRestyle("Card", ["p-4"])).toEqual({ classes: ["p-4"], hints: ['`padding="md"`'], notes: [] });
    expect(findRestyle("Icon", ["size-5", "text-muted-foreground"])?.hints).toEqual(["the `size` prop", "the `tone` prop"]);
  });
  it("lets free-content containers take their layout height", () => {
    for (const component of ["Card", "Popover", "PopoverContent", "TabPanel", "Page", "PageInset", "DialogBody", "SheetBody"]) {
      expect(findRestyle(component, ["h-full", "min-h-0", "min-h-48", "max-h-[60vh]"]), component).toBeNull();
    }
    expect(findRestyle("Card", ["h-40"])?.classes).toEqual(["h-40"]);
    expect(findRestyle("ChatThread", ["h-full"])).toBeNull();
    expect(findRestyle("ChatThread", ["h-72", "max-h-[80vh]"])).toBeNull();
    expect(findRestyle("ChatThread", ["bg-muted"])?.classes).toEqual(["bg-muted"]);
    expect(findRestyle("Button", ["min-h-0"])).toBeNull();
  });
  it("gives dialog and sheet bodies the Card part allowance", () => {
    expect(findRestyle("DialogBody", ["pt-5"])).toBeNull();
    expect(findRestyle("SheetBody", ["border-t", "px-0", "gap-3"])).toBeNull();
    expect(findRestyle("DialogBody", ["bg-muted"])?.classes).toEqual(["bg-muted"]);
  });
  it("lets Spinner take its colour from the caller", () => {
    expect(findRestyle("Spinner", ["text-foreground-tertiary"])).toBeNull();
    expect(findRestyle("Spinner", ["size-8"])?.classes).toEqual(["size-8"]);
  });
  it("names existing options for restated classes as notes", () => {
    expect(findRestyle("Input", ["h-8"])).toEqual({ classes: ["h-8"], hints: [], notes: ["`h-8` is already the default height; remove it."] });
    expect(findRestyle("Button", ["rounded-full"])?.hints).toEqual(['`shape="pill"`']);
    expect(findRestyle("Button", ["h-8"])?.notes).toEqual(["`h-8` is already the default height; remove it."]);
  });
  it("names Button sizes for heights and icon squares", () => {
    expect(findRestyle("Button", ["h-6", "h-7", "h-9"])?.hints).toEqual(['`size="xs"` (or `"icon-xs"`)', '`size="sm"` (or `"icon-sm"`)', '`size="lg"`']);
    expect(findRestyle("Button", ["size-6", "size-7", "size-8", "size-9"])?.hints).toEqual([
      '`size="icon-xs"`', '`size="icon-sm"`', '`size="icon"`', '`size="icon-lg"`',
    ]);
  });
  it("names only props each icon component has, and only colour hints for colours", () => {
    expect(findRestyle("IconTile", ["size-10", "text-primary"])?.hints).toEqual(["the `size` prop", "the `tone` prop"]);
    expect(findRestyle("StatusIcon", ["size-4", "text-primary"])?.hints).toEqual(["`size={px}`", "the `color` prop"]);
    expect(findRestyle("Icon", ["text-wrap"])).toEqual({ classes: ["text-wrap"], hints: [], notes: [] });
    expect(findRestyle("StatusIcon", ["text-xs"])?.hints).toEqual([]);
  });
  it("keeps variant-prefixed tokens, dedupes, and allows prefixed gaps", () => {
    expect(findRestyle("Button", ["hover:text-foreground", "hover:text-foreground"])?.classes).toEqual(["hover:text-foreground"]);
    expect(findRestyle("Page", ["gap-1.5", "md:space-y-3"])).toBeNull();
    expect(findRestyle("Unknown", ["p-4"])).toEqual({ classes: ["p-4"], hints: [], notes: [] });
  });
  it("suggests IconTile ring variant and ProgressRing size/tone props", () => {
    expect(findRestyle("IconTile", ["ring-4"])?.hints).toEqual(['`variant="ring"`']);
    expect(findRestyle("ProgressRing", ["size-12", "stroke-primary"])?.hints).toEqual(["the `size` prop", "the `tone` prop"]);
  });
});
