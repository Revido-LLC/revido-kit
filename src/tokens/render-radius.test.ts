import { describe, expect, it } from "vitest";
import { renderThemeCss, themeVariables } from "./render";
import { createTheme, revidoTheme } from "./theme";

/** The value of a `--radius-<name>` declaration inside the rendered @theme block. */
function radius(css: string, name: string): string | undefined {
  return new RegExp(`--radius-${name}: ([^;]+);`).exec(css)?.[1];
}

describe("theme radius scale", () => {
  const css = renderThemeCss();

  it("derives the v1 radius scale from the semantic control and card radii", () => {
    expect(radius(css, "sm")).toBe("calc(var(--radius-control) - 0.125rem)");
    expect(radius(css, "md")).toBe("var(--radius-control)");
    expect(radius(css, "lg")).toBe("var(--radius-card)");
  });

  it("keeps the semantic radii mapped to themselves and the larger scale fixed", () => {
    for (const name of ["control", "card", "dialog", "pill", "button", "badge"]) {
      expect(radius(css, name), name).toBe(`var(--radius-${name})`);
    }
    expect(radius(css, "xl")).toBe("0.75rem");
    expect(radius(css, "2xl")).toBe("1rem");
    expect(radius(css, "3xl")).toBe("1.25rem");
    expect(radius(css, "4xl")).toBe("1.5rem");
  });

  it("computes the same default values as the old fixed scale", () => {
    // control 6px → sm 4px / md 6px; card 8px → lg 8px. Same pixels as before the calc().
    const rem = (px: number) => px / 16;
    expect(rem(revidoTheme.radius.control) - 0.125).toBe(0.25);
    expect(rem(revidoTheme.radius.control)).toBe(0.375);
    expect(rem(revidoTheme.radius.card)).toBe(0.5);
    expect(revidoTheme.radius).toEqual({ control: 6, card: 8, dialog: 10, button: 9999, badge: 9999, composer: 18 });
  });

  it("follows a client theme's custom radius instead of a frozen rem value", () => {
    const sharp = createTheme({ name: "sharp", radius: { control: 10, card: 14 } });
    const vars = themeVariables(sharp, "light");
    expect(vars["--radius-control"]).toBe("0.625rem");
    expect(vars["--radius-card"]).toBe("0.875rem");
    const custom = renderThemeCss(sharp);
    expect(radius(custom, "sm")).toBe("calc(var(--radius-control) - 0.125rem)");
    expect(radius(custom, "md")).toBe("var(--radius-control)");
    expect(radius(custom, "lg")).toBe("var(--radius-card)");
  });
});
