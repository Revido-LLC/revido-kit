import type { ReactNode } from "react";

/** Draws the part that the address asks for. Only the names in `parts` exist, and another one says so. */
export function showPart(parts: Record<string, () => ReactNode>, name: string | null): ReactNode {
  const show = new Map(Object.entries(parts)).get(name ?? "");
  if (!show) throw new Error(`No part "${name}" here. Choose from: ${Object.keys(parts).join(", ")}`);
  return show();
}
