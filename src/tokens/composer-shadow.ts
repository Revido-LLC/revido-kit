import type { Mode } from "./types";

/** Shadow of a raised composer. @internal */
export const COMPOSER_SHADOW: Record<Mode, string> = {
  light: "0 1px 2px -1px oklch(0 0 0 / 5%), 0 12px 32px -12px oklch(0 0 0 / 14%)",
  dark: "0 16px 40px -8px oklch(0 0 0 / 60%)",
};
