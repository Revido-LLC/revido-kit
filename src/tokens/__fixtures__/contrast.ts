import { contrastReport, resolver } from "../contrast";
import type { Mode, ThemeInput } from "../types";

export const MODES: Mode[] = ["light", "dark"];
export { resolver };

/** Existing test helper, now backed by the runtime AA matrix. */
export function wcagAaFailures(theme: ThemeInput, mode: Mode): string[] {
  return contrastReport(theme)
    .filter((result) => result.mode === mode && !result.pass)
    .map(({ foreground, background, ratio, minimum }) => `${foreground} on ${background}: ${ratio.toFixed(2)} < ${minimum}`);
}
