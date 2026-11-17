/** Required-item progress, for a Callout or section header rather than a separate row. */
export interface ChecklistSummary {
  /** Number of required items already complete; use it to show progress toward readiness. */
  done: number;
  /** Total required items; use it with done to show the completion ratio. */
  total: number;
}

/** Count completed requirements; optional conditions never affect readiness. */
export function getChecklistSummary<T extends { state: "done" | "missing" | "blocked" | "optional" }>(items: readonly T[]): ChecklistSummary {
  const required = items.filter((item) => item.state !== "optional");
  return { done: required.filter((item) => item.state === "done").length, total: required.length };
}
