import { clampToSrgb } from "./color";
import { themeVariables } from "./render";
import { revidoTheme } from "./theme";
import type { Mode, ThemeInput } from "./types";

/** A portable snapshot of the Kit variables in one display mode. */
export interface KitThemeSnapshot {
  version: 1;
  mode: Mode;
  variables: Record<`--${string}`, string>;
}

/** Capture resolved variables once for a preview, its overlays, and an exported project. Colors are the ones in the Kit's stylesheet: within what every screen can show. */
export function createKitThemeSnapshot(theme: ThemeInput = revidoTheme, mode: Mode = "light"): KitThemeSnapshot {
  return { version: 1, mode, variables: themeVariables(theme, mode, clampToSrgb) };
}
