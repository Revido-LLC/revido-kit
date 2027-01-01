import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { controlHeight, controlInputVariants, controlMultilineVariants, controlVariants } from "./lib/control-styles";
import { cardSurface, surfaceTier, tableStyle } from "./lib/surface-styles";
import { labelSize } from "./lib/chip-styles";
import { defineTokens } from "./tokens/definitions";
import { revidoTheme } from "./tokens/theme";

const source = (path: string) => readFileSync(resolve(__dirname, path), "utf8");
const componentFiles = (dir: string): string[] => readdirSync(resolve(__dirname, dir), { withFileTypes: true }).flatMap((entry) => entry.isDirectory() ? componentFiles(`${dir}/${entry.name}`) : entry.name.endsWith(".tsx") && !entry.name.includes(".test.") && !entry.name.includes(".examples.") ? [`${dir}/${entry.name}`] : []);

describe("input family contract", () => {
  const members = [
    "input/input", "input/text-field", "textarea/textarea", "select/select", "combobox/combobox",
    "multi-combobox/multi-combobox", "date-picker/date-picker", "number-field/number-field", "currency-field/currency-field", "one-time-code-field/one-time-code-field",
    "search-field/search-field", "color-picker/color-picker", "model-picker/model-picker",
    "property/property-number", "property/property-select", "property/property-link",
    "property/property-editor", "property/property-toggle", "editable-title/editable-title",
  ];

  it.each(members)("%s reaches the shared control style source", (name) => {
    const text = source(`components/${name}.tsx`);
    expect(text).toMatch(/control-styles|fieldControlVariants|inputStyles|<Button|<NumberField|<TextField/);
  });

  it("uses the same three semantic heights and state tokens", () => {
    expect(controlHeight).toMatchObject({ sm: "h-control-height-sm", md: "h-control-height-md", lg: "h-control-height-lg" });
    for (const size of ["sm", "md", "lg"] as const) {
      const frame = controlVariants({ size });
      const input = controlInputVariants({ size });
      for (const value of [frame, input]) {
        expect(value).toContain(controlHeight[size]);
        expect(value).toContain("bg-background-control");
        expect(value).toContain("focus-visible:ring-3");
        expect(value).toContain("disabled:opacity-50");
        expect(value).toContain("aria-invalid:border-destructive");
      }
    }
  });
  it("keeps multiline fields content-sized while retaining each size's type and surface", () => {
    for (const [size, text] of [["sm", "text-xs"], ["md", "text-body"], ["lg", "text-sm"]] as const) {
      const classes = controlMultilineVariants({ size });
      expect(classes).toContain(text);
      expect(classes).toContain("bg-background-control");
      expect(classes).not.toContain("h-control-height");
      expect(classes).toContain("focus-visible:ring-3");
    }
  });
  it("uses the same three variant surfaces for grouped, bare and multiline controls", () => {
    for (const variant of ["default", "subtle", "ghost"] as const) {
      const expected = variant === "default" ? "bg-background-control" : variant === "subtle" ? "bg-background-input-subtle" : "bg-transparent";
      for (const classes of [controlVariants({ variant }), controlInputVariants({ variant }), controlMultilineVariants({ variant })]) {
        expect(classes, variant).toContain(expected);
        expect(classes).toContain("aria-invalid:border-destructive");
        expect(classes).toContain("disabled:opacity-50");
      }
    }
  });
  it("ties Button, segments and labelled toggles to the control height map", () => {
    for (const path of ["components/button/button.tsx", "lib/segment-styles.ts", "components/switch/switch.tsx"]) {
      expect(source(path), path).toContain("controlHeight");
    }
  });
  it("keeps semantic heights and surfaces correct in every density", () => {
    for (const [density, large] of [["compact", "2rem"], ["balanced", "2.5rem"], ["comfortable", "2.75rem"]] as const) {
      const tokens = defineTokens({ ...revidoTheme, density });
      const get = (name: string) => tokens.find((token) => token.name === name)?.light;
      expect(get("size-control-lg")).toBe(large);
      expect(get("control-height-sm")).toBe("var(--size-control-compact)");
      expect(get("control-height-md")).toBe("var(--size-control)");
      expect(get("control-height-lg")).toBe("var(--size-control-lg)");
      expect(get("background-control")).toBe(get("background-raised"));
      // A dialog is white, like a card, so its fields and tables look the same as on one.
      expect(get("background-dialog")).toBe(get("background-raised"));
    }
  });
  it("shares compact label sizes between Badge and CountChip", () => {
    expect(source("components/badge/badge.tsx")).toContain("labelSize");
    expect(source("components/count-chip/count-chip.tsx")).toContain("labelSize");
    expect(labelSize.sm).toContain("h-(--size-step-5)");
    expect(labelSize.md).toContain("h-(--size-step-6)");
  });
});

describe("surface tier contract", () => {
  const slots = {
    "dialog/dialog": ["overlay"],
    "sheet/sheet": ["overlay"],
    "record-drawer/record-drawer": ["overlay"],
    "peek/peek": ["overlay"],
    "command/command": ["popover"],
    "data-table/data-table": ["header", "row", "groupHeader", "footer"],
    "data-grid/data-grid": ["header", "row"],
    "table/table": ["header", "row", "footer"],
  } as const;
  it("maps every registered slot to its tier style", () => {
    for (const [path, tiers] of Object.entries(slots)) {
      const body = source(`components/${path}.tsx`);
      for (const tier of tiers) {
        expect(body, `${path}: ${tier}`).toContain(tier === "header" || tier === "row" || tier === "groupHeader" || tier === "footer" ? `tableStyle.${tier}` : `surfaceTier.${tier}`);
      }
    }
    // Select, ComboBox, MultiComboBox and RecipientField share one list surface.
    expect(source("lib/list-box-styles.ts")).toContain("surfaceTier.popover");
    for (const path of ["select/select", "combobox/combobox", "multi-combobox/multi-combobox", "recipient-field/recipient-line"]) expect(source(`components/${path}.tsx`), path).toContain("className={listBoxPopoverClassName}");
    // Every tooltip shares one surface.
    expect(source("lib/layer-tooltip.tsx")).toContain("surfaceTier.popover");
    expect(source("components/tooltip/tooltip.tsx")).toContain("className={cn(tooltipSurface(size), className)}");
    expect(surfaceTier.control).toBe("bg-background-control");
    expect(surfaceTier.overlay).toBe("bg-background-dialog");
    expect(tableStyle.header).toBe("bg-background-input-subtle text-xs font-medium text-foreground-tertiary");
    expect(tableStyle.row).toBe("bg-background-raised");
    expect(tableStyle.footer).toContain("bg-background-raised ");
    for (const path of ["data-table/data-table", "data-grid/data-grid"]) {
      expect(source(`components/${path}.tsx`)).not.toMatch(/bg-muted|bg-background-canvas/);
    }
    for (const path of ["dialog/dialog", "sheet/sheet", "peek/peek", "record-drawer/record-drawer"]) {
      expect(source(`components/${path}.tsx`), path).not.toContain("bg-popover");
    }
  });
});

describe("the Kit is built from the Kit", () => {
  const files = [...componentFiles("components"), ...componentFiles("editor"), ...componentFiles("compose")].filter((path) => !path.includes(".demo."));
  const strings = (path: string) => source(path).match(/"[^"\n]*"|`[^`]*`/g) ?? [];

  it("draws the surface of a Card in one place", () => {
    expect(cardSurface).toBe("rounded-card border border-border bg-background-raised shadow-card");
    expect(source("components/card/card.tsx")).toContain("${cardSurface}");
    for (const path of files) {
      for (const classes of strings(path)) {
        // A floating bar has the shadow of a popover, so it is not a Card.
        const card = /\brounded-card\b/.test(classes) && /\bborder-border(?![-/\w])/.test(classes) && /\bbg-background-raised\b/.test(classes) && !classes.includes("shadow-popover");
        expect(card, `${path} draws a Card by hand; use Card or cardSurface: ${classes}`).toBe(false);
      }
    }
  });

  it("puts a glyph in a tile only with IconTile", () => {
    const tile = /<(?:span|div)\b[^>]*size-\(--size-step-(?:6|7|8|9|10)\)[^>]*justify-center[^>]*\brounded-[^>]*>\s*<(?:Icon|[A-Z]\w+)\b[^>]*(?:as=|size-\(--size-step|strokeWidth)/;
    for (const path of files) {
      if (path === "components/icon/icon-tile.tsx") continue;
      expect(source(path).match(tile)?.[0], `${path} draws an icon tile by hand; use IconTile`).toBeUndefined();
    }
  });

  it("takes the glyph of a tone from one map", () => {
    for (const path of ["callout/callout", "notice/notice", "inline-status/inline-status"]) {
      expect(source(`components/${path}.tsx`), path).toContain("toneIcon[tone]");
      expect(source(`components/${path}.tsx`), path).not.toMatch(/TriangleAlert|OctagonAlert/);
    }
  });
});

describe("motion contract", () => {
  it("allows initially hidden motion only in interaction-mounted overlays with an explanation", () => {
    const allowed = new Set(["popover", "menu", "dialog", "sheet", "toast", "tooltip"]);
    for (const path of [...componentFiles("components"), ...componentFiles("map")]) {
      const text = source(path);
      for (const match of text.matchAll(/initial=\{\{\s*opacity:\s*0\s*\}\}/g)) {
        const preceding = text.slice(Math.max(0, match.index - 100), match.index);
        expect(allowed.has(path.split("/")[1]!) && preceding.includes("// motion-exception: mounts after interaction"), path).toBe(true);
      }
    }
  });
  it("never fades a React Aria overlay through inline opacity, which React Aria restores to 0 on touch", () => {
    for (const path of componentFiles("components")) {
      const text = source(path);
      for (const [, name] of text.matchAll(/const (\w+) = m\.create\((?:ModalOverlay|Modal|Popover|Tooltip)\)/g)) {
        for (const [tag] of text.matchAll(new RegExp(`<${name}\\b[\\s\\S]*?\\n\\s*>`, "g"))) {
          expect(tag, path).not.toMatch(/(?:initial|animate|exit)=\{\{[^}]*\bopacity:/);
        }
      }
    }
  });
  it("reveals hover affordances on keyboard focus and keeps one ring and disabled opacity", () => {
    for (const path of [...componentFiles("components"), ...componentFiles("map")]) {
      const text = source(path);
      for (const line of text.split("\n")) {
        if (line.includes("opacity-0") && /(?:group-hover|hover:opacity-100)/.test(line)) {
          expect(line, path).toMatch(/focus-visible(?:\/\w+)?:opacity-100|focus-within.*:opacity-100/);
        }
      }
      expect(text, path).not.toMatch(/focus-visible:ring-(?:1|3|4)\b/);
      expect(text, path).not.toMatch(/disabled:opacity-(?:20|30|40|60|70|80|100)\b/);
    }
  });
  it("ships a CSS entrance that ends visible and honors reduced motion", () => {
    const css = source("styles/utilities.css");
    expect(css).toContain("@utility animate-enter");
    expect(css).toContain("@utility animate-enter-stagger");
    expect(css).toContain("to { opacity: 1; transform: translateY(0); }");
    expect(css).toContain("prefers-reduced-motion: reduce");
  });
});
