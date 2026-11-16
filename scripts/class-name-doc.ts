/** Shared `className` contract text; generated docs and the manifest both use it. */
export const CLASS_NAME_PLACEMENT =
  "Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape.";

/**
 * Description for a `className` prop. A component-specific JSDoc (`own`) keeps
 * its text and gains the placement sentence; empty or inherited (DOM / React
 * Aria) text is replaced by the shared sentence.
 */
export function classNameDescription(existing: string | undefined, own: boolean): string {
  const text = (existing ?? "").trim();
  if (!own || !text) return CLASS_NAME_PLACEMENT;
  if (text.includes(CLASS_NAME_PLACEMENT)) return text;
  return `${text}${/[.!?]$/.test(text) ? "" : "."} ${CLASS_NAME_PLACEMENT}`;
}
