/** The semantic surface tiers used by Kit components. */
export const surfaceTier = {
  page: "bg-background",
  canvas: "bg-background-canvas",
  raised: "bg-background-raised",
  inset: "bg-background-sunken",
  control: "bg-background-control",
  quietControl: "bg-background-input-subtle",
  popover: "bg-popover",
  overlay: "bg-background-dialog",
} as const;

export const rowState = "hover:bg-background-hover focus-visible:bg-background-hover pressed:bg-background-active selected:bg-background-selected";
export const focusRing = "outline-none focus-visible:ring-3 focus-visible:ring-ring/35";
export const disabledState = "disabled:cursor-not-allowed disabled:opacity-50 data-disabled:cursor-not-allowed data-disabled:opacity-50";

/** Table headers are the only tinted band; detail and data rows sit on the page. */
export const tableStyle = {
  header: `${surfaceTier.inset} text-2xs font-medium text-foreground-secondary`,
  row: surfaceTier.page,
  groupHeader: `${surfaceTier.inset} text-2xs font-medium text-foreground-secondary`,
  footer: `${surfaceTier.page} text-2xs font-medium text-foreground-secondary`,
} as const;

/**
 * The elevated table look (`DataTable appearance="elevated"`): the table is one raised object; the header is
 * a quiet tertiary label over a hairline, rows are separated by hairlines only, and there is no tinted band.
 */
export const elevatedTableStyle = {
  frame: `${surfaceTier.raised} shadow-card`,
  header: "text-xs font-medium text-foreground-tertiary",
  groupHeader: "bg-background-sunken/50 text-xs font-medium text-foreground-secondary",
  footer: "text-xs font-medium text-foreground-secondary tabular-nums",
  // A focus ring drawn inside the row: an outline, because a table row cannot carry a box-shadow reliably.
  rowFocus: "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
  // The start-edge accent of a selected row; a transparent edge reserves the width so selecting never shifts content.
  accentEdge: "border-s-2 border-s-transparent group-selected/row:border-s-primary",
  accentEdgeHeader: "border-s-2 border-s-transparent",
} as const;
