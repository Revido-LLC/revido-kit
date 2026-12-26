import { describe, expect, it } from "vitest";
import { contrastRatio, resolver } from "../../tokens/contrast";
import { themeVariables } from "../../tokens/render";
import { createTheme, revidoTheme } from "../../tokens/theme";
import { segmentStyles } from "./segment-styles";

const themes = [revidoTheme, ...["#16A34A", "#7C3AED"].map((brand) => createTheme({ name: "acme", colors: { brand } }))];

/** The one `bg-*` surface token in a class string, ignoring variant-prefixed classes. */
function surfaceToken(classes: string): string {
  const tokens = classes.split(/\s+/).filter((name) => name.startsWith("bg-")).map((name) => name.slice(3));
  expect(tokens, classes).toHaveLength(1);
  return tokens[0]!;
}

describe("segment surfaces", () => {
  it("gives segments a pressed tint with a fast eased transition", () => {
    const segment = segmentStyles.segment.join(" ");
    expect(segment).toContain("pressed:bg-background-active");
    expect(segment).toContain("duration-(--duration-fast)");
    expect(segment).toContain("ease-standard");
    expect(segment).toContain("motion-reduce:transition-none");
  });

  it("draws the edge of the track in dark mode only", () => {
    expect(segmentStyles.track).toContain("shadow-track");
    expect(themeVariables(revidoTheme, "light")["--shadow-track"]).toBe("0 0 #0000");
    expect(themeVariables(revidoTheme, "dark")["--shadow-track"]).toMatch(/^inset 0 0 0 1px /);
  });

  it("paints the selected pill on a different surface from its track, in every theme and mode", () => {
    const track = surfaceToken(segmentStyles.track);
    const pill = surfaceToken(segmentStyles.pill);
    expect(track).not.toBe(pill);
    for (const theme of themes) for (const mode of ["light", "dark"] as const) {
      const { solid } = resolver(theme, mode);
      // Dark mode drops shadow-card, so the pill must stand apart by fill alone.
      expect(contrastRatio(solid(track), solid(pill)), `${theme.name} ${mode}: ${track} vs ${pill}`).toBeGreaterThanOrEqual(1.08);
    }
  });
});
