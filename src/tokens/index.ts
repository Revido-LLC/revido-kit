/**
 * @revido/kit/tokens — token source and theming API.
 *
 * - `revidoTheme`: the default theme input.
 * - `createTheme()`: derive a client theme (usually just a new accent).
 * - `defineTokens()`: every token for a theme, with descriptions (used by the
 *   /design hub, docs and agents).
 */
export { revidoTheme, createTheme } from "./theme";
export { defineTokens } from "./definitions";
export { renderTokensCss, renderThemeCss, renderTokensJson, themeVariables } from "./render";
export { contrastReport, contrastRatio, clampToSrgb, CONTRAST_PAIRS } from "./contrast";
export type { ContrastResult } from "./contrast";
export { hexToOklch } from "./color";
export { NEUTRAL_STEPS, ACCENT_STEPS, SCALE_STEPS, neutral, accent, scale, scaleEntries, oklch } from "./ramp";
export type { ScaleName } from "./ramp";
export type { CurrentItemLook, Theme, ThemeInput, PageStep, PerMode, Strength, SurfaceName, OutgoingName, SurfaceStep, DarkPageStep, DarkSurfaceStep, MainColor, TokenDef, TokenType, Mode } from "./types";
export { createKitThemeSnapshot, type KitThemeSnapshot } from "./theme-snapshot";
