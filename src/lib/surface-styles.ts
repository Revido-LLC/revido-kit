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
  footer: `${surfaceTier.inset} text-2xs font-medium text-foreground-secondary`,
} as const;
