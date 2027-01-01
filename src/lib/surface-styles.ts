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
  /** Halfway between the page and the sunken fill, and opaque, so nothing behind a lane shows through it. */
  lane: "bg-[color-mix(in_srgb,var(--background-sunken),var(--background))]",
} as const;

/** The surface of a Card: radius, line, fill and shadow. `Card` itself, and a frame that cannot be a Card (a scroll area, an editor), take it from here; never write it by hand. */
export const cardSurface = `rounded-card border border-border ${surfaceTier.raised} shadow-card`;

/** The frame of a table. Directly on an unpadded Card it draws nothing: that Card is the frame already, and under a CardHeader the top corners are square. */
export const tableFrame = `${cardSurface} card-flush:border-0 card-flush:shadow-none [[data-slot=card]:has(>[data-slot=card-header])_&]:card-flush:rounded-t-none`;

/**
 * The space around a column of rounded rows, so the fill of a selected row never touches the line around the list. With
 * the 12px side padding of a row the text starts on the edge of a CardHeader: 16px on a phone, 24px from md.
 */
export type ListInset = "inside" | "outside";
export const insetRows: Record<ListInset, string> = {
  inside: "gap-1 p-1 md:p-3",
  /** In a padded container: base.css pulls the rows out by their own 12px, so their text stays on the edge of that container. */
  outside: "gap-1",
};

/** Swift shared motion for interactive surfaces, rows, chips, and cards. */
export const interactiveMotion =
  "transition-[background-color,border-color,color,box-shadow,opacity] duration-(--duration-fast) ease-standard motion-reduce:transition-none";

/** Keyboard focus ring with native :focus-visible fallback for [data-rac] elements. */
export const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring [&:focus-visible]:ring-2 [&:focus-visible]:ring-ring";

/** Shared disabled state suppressing cursor and shadow lift. */
export const disabledState =
  "disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none data-disabled:cursor-not-allowed data-disabled:opacity-50 data-disabled:shadow-none";

/** Tactile inset press shadow (with native :active fallback for [data-rac] elements). */
export const pressShadow =
  "active:shadow-control-active pressed:shadow-control-active [&:active:not(:disabled):not([data-disabled])]:shadow-control-active";

/** Central modular row padding shared by ListView, ListRowButton, RecordRow, and InlineAddRow. */
export const rowPadding = {
  compact: "px-3 py-2",
  default: "px-4 py-3",
} as const;

/**
 * Row interactive surface states with explicit native :hover/:active guards for [data-rac] elements. An explicit `:hover`
 * keeps the `(hover: hover)` condition Tailwind adds to `hover:`, or it would stay on after a tap on a touch screen.
 * A selected row keeps its colour under the pointer, so it is always clear which one is open.
 */
export const rowState =
  "hover:bg-background-hover [@media(hover:hover)]:[&:hover:not(:disabled):not([data-disabled]):not([data-selected])]:bg-background-hover focus-visible:bg-background-hover pressed:bg-background-active active:bg-background-active [&:active:not(:disabled):not([data-disabled])]:bg-background-active selected:bg-background-selected data-selected:bg-background-selected selected:forced-chosen data-selected:forced-chosen";

/** Complete interactive row primitive: motion + hover/active/selected + focus ring + disabled suppression. */
export const interactiveRow = [
  interactiveMotion,
  rowState,
  focusRing,
  disabledState,
  "disabled:hover:bg-transparent data-disabled:hover:bg-transparent",
].join(" ");

/** Compact Linear-style interactive chip surface with primary-tinted hover/press border and shadow. */
export const interactiveChip = [
  "inline-flex items-center gap-1.5 rounded-control border border-border bg-background-raised text-foreground",
  interactiveMotion,
  "hover:border-input-hover hover:bg-background-hover hover:shadow-control-hover",
  "[@media(hover:hover)]:[&:hover:not(:focus):not(:disabled):not([data-disabled])]:border-input-hover [@media(hover:hover)]:[&:hover:not(:focus):not(:disabled):not([data-disabled])]:bg-background-hover [@media(hover:hover)]:[&:hover:not(:focus):not(:disabled):not([data-disabled])]:shadow-control-hover",
  "active:border-primary/70 active:bg-background-active active:shadow-control-active",
  "pressed:border-primary/70 pressed:bg-background-active pressed:shadow-control-active",
  "[&:active:not(:disabled):not([data-disabled])]:border-primary/70 [&:active:not(:disabled):not([data-disabled])]:bg-background-active [&:active:not(:disabled):not([data-disabled])]:shadow-control-active",
  focusRing,
  disabledState,
].join(" ");

/** Crisp interactive card surface with primary-tinted hover/press elevation. */
export const interactiveCard = [
  cardSurface,
  interactiveMotion,
  "hover:border-primary/40 hover:shadow-control-hover",
  "[@media(hover:hover)]:[&:hover:not(:focus):not(:disabled):not([data-disabled])]:border-primary/40 [@media(hover:hover)]:[&:hover:not(:focus):not(:disabled):not([data-disabled])]:shadow-control-hover",
  "active:border-primary/65 active:shadow-control-active",
  "pressed:border-primary/65 pressed:shadow-control-active",
  "[&:active:not(:disabled):not([data-disabled])]:border-primary/65 [&:active:not(:disabled):not([data-disabled])]:shadow-control-active",
  focusRing,
  disabledState,
].join(" ");

/**
 * Quiet remove button at the end of a chip: a 20px mark that reacts to a press within 24px, and within 44px on
 * touch, so the chip itself does not grow. Do not clip the chip around it.
 */
export const chipRemoveButton = [
  "relative inline-flex size-(--size-step-5) shrink-0 cursor-pointer items-center justify-center rounded-badge text-foreground-tertiary",
  interactiveMotion,
  // position-exception: invisible hit area centred on the button
  "before:absolute before:inset-[calc((100%_-_var(--size-step-6))/2)] pointer-coarse:before:inset-[calc((100%_-_var(--size-step-11))/2)]",
  "hover:text-foreground hover:bg-background-hover active:bg-background-active",
  "[@media(hover:hover)]:[&:hover:not(:disabled):not([data-disabled])]:text-foreground [@media(hover:hover)]:[&:hover:not(:disabled):not([data-disabled])]:bg-background-hover",
  "[&:active:not(:disabled):not([data-disabled])]:bg-background-active",
  "[&_svg]:size-(--size-step-3-5)",
  focusRing,
  "disabled:cursor-not-allowed data-disabled:cursor-not-allowed",
].join(" ");

/** A table is one Card surface: a quiet header line over its rows. Only group headers are tinted. */
export const tableStyle = {
  /** A light band, so the names of the columns read as a part of the frame and not as the first row. */
  header: `${surfaceTier.quietControl} text-xs font-medium text-foreground-tertiary`,
  row: surfaceTier.raised,
  /** The neutral fill that is a step above a card in dark: the sunken one is darker than the page there, and nearly black. */
  groupHeader: "bg-muted text-2xs font-medium text-foreground-secondary",
  footer: `${surfaceTier.raised} text-xs font-medium text-foreground-secondary`,
} as const;
