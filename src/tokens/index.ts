/**
 * @revido-llc/kit/tokens — token source and theming API.
 *
 * - `revidoTheme`: the default theme input.
 * - `createTheme()`: derive a client theme (usually just a new accent).
 * - `defineTokens()`: every token for a theme, with descriptions (used by the
 *   /design hub, docs and agents).
 */
export { revidoTheme, createTheme } from "./theme";
export { defineTokens } from "./definitions";
export { renderTokensCss, renderThemeCss, renderTokensJson } from "./render";
export { NEUTRAL_STEPS, ACCENT_STEPS, neutral, accent, oklch } from "./ramp";
export type { ThemeInput, TokenDef, TokenType, Mode } from "./types";
