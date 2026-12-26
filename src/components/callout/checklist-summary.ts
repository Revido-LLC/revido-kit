/** Required-item progress, for a Callout or section header rather than a separate row. */
export interface ChecklistSummary {
  /** Number of required items that are complete. */
  done: number;
  /** Number of required items. */
  total: number;
}

/** Count completed requirements; optional conditions never affect readiness. */
export function getChecklistSummary<T extends { state: "done" | "missing" | "blocked" | "optional" }>(items: readonly T[]): ChecklistSummary {
  const required = items.filter((item) => item.state !== "optional");
  return { done: required.filter((item) => item.state === "done").length, total: required.length };
}
