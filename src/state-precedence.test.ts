import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * State-precedence audit: a disabled control must never look hoverable or
 * pressable. These read the source so a new variant or control cannot quietly
 * reintroduce a hover affordance on a disabled element.
 */

const src = (path: string) => readFileSync(resolve(__dirname, path), "utf8");

/** Keys of an object literal between `open` and the next `close` marker. */
function keys(source: string, open: RegExp, close: RegExp, keyPattern: RegExp): string[] {
  const start = source.search(open);
  if (start === -1) throw new Error(`Missing ${open}`);
  const rest = source.slice(start);
  const end = rest.search(close);
  if (end === -1) throw new Error(`Missing ${close}`);
  return [...rest.slice(0, end).matchAll(keyPattern)].map((match) => match[1]!);
}

const button = src("components/button/button.tsx");
const control = src("lib/control-styles.ts");

describe("state precedence: disabled beats hover and press", () => {
  it("routes button variants through cvaMerged so a caller cannot double up conflicting state classes", () => {
    expect(button).toContain("buttonVariants = cvaMerged(");
    expect(button).not.toMatch(/buttonVariants = cva\(/);
  });

  it("button blocks pointer-driven hover and press when disabled or aria-disabled", () => {
    expect(button).toContain("disabled:pointer-events-none");
    expect(button).toContain("aria-disabled:pointer-events-none");
  });

  it("keeps a reasoned-disabled button hoverable for its tooltip, but never actionable-looking", () => {
    expect(button).toContain("aria-disabled:pointer-events-auto");
    expect(button).toContain("aria-disabled:cursor-not-allowed");
  });

  it("EXPLAINED_DISABLED_HOVER covers every buttonVariants variant", () => {
    const variants = keys(button, /variant: \{/, /\n\s{6}\},/, /^\s{8}"?([\w-]+)"?:/gm);
    expect(variants).toEqual(expect.arrayContaining(["primary", "secondary", "outline", "primary-outline", "ghost", "quiet", "danger", "link"]));
    expect(button).toContain("const EXPLAINED_DISABLED_HOVER: Record<ButtonVariant, string>");
    const explained = keys(button, /const EXPLAINED_DISABLED_HOVER[^=]*= \{/, /\n\};/, /^\s{2}"?([\w-]+)"?:/gm);
    expect(explained.sort()).toEqual([...variants].sort());
  });

  it("every explained disabled hover restates the variant's resting look on hover", () => {
    const block = /const EXPLAINED_DISABLED_HOVER[^=]*= \{([\s\S]*?)\n\};/.exec(button)?.[1] ?? "";
    const classes = [...block.matchAll(/^\s{2}"?[\w-]+"?: "([^"]*)"/gm)].map((match) => match[1]!);
    expect(classes).toHaveLength(8);
    for (const className of classes) expect(className).toMatch(/^aria-disabled:hover:/);
  });

  it("control surfaces mute disabled fields for native and data-disabled state", () => {
    for (const guard of [
      "disabled:cursor-not-allowed",
      "disabled:opacity-50",
      "data-disabled:cursor-not-allowed",
      "data-disabled:opacity-50",
    ]) {
      expect(control, guard).toContain(guard);
    }
  });

  it("checkbox and switch drop the pointer affordance and dim when disabled", () => {
    const checkbox = src("components/checkbox/checkbox.tsx");
    const toggle = src("components/switch/switch.tsx");
    for (const [name, source] of [
      ["checkbox", checkbox],
      ["switch", toggle],
    ] as const) {
      expect(source, name).toMatch(/isDisabled[^\n]*cursor-not-allowed/);
      expect(source, name).toMatch(/isDisabled[^\n]*opacity-50/);
    }
    // The switch track only lightens on hover while it is enabled.
    expect(toggle).toContain("isHovered && !isDisabled");
  });
});
