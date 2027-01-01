import { focusRing, interactiveMotion } from "./surface-styles";

/**
 * Everything a chip is made of. Badge, Chip, AttachmentChip, AttachmentCard, FilterBar, TagField,
 * MultiComboBox, CountChip and AnnouncementBadge take their look from here, so three families stay apart:
 * labels (read only), things (people, files, tags) and controls (filters and choices).
 * Every size, line and fill of a chip is in this file; change it here, not in a component.
 */

/** Labels: 20px in dense rows, 24px elsewhere. The text is 12px in both. */
export const labelSize = {
  sm: "h-(--size-step-5) px-1.5 text-xs",
  md: "h-(--size-step-6) px-2 text-xs",
} as const;
export type LabelSize = keyof typeof labelSize;

/** Surfaces of a chip. Each is opaque, so a chip looks the same on a page, a card and a selected row. */
export const chipSurface = {
  /** The page color of a card, with a soft ring: categories, people, files, tags. */
  ring: "border-border bg-background-raised text-foreground",
  /** A choice that is on. */
  selected: "border-primary/30 bg-badge-primary text-primary-text forced-chosen",
  /** Something wrong with the value. Always beside an icon. */
  invalid: "border-destructive bg-background-raised text-foreground",
} as const;

/** What every chip frame starts from. */
export const chipFrame = "inline-flex max-w-full items-center whitespace-nowrap border font-medium";

/** Frame of a label. The caller adds a size, corners come from `radius.badge`. */
export const labelFrame = `${chipFrame} w-fit shrink-0 gap-1.5 rounded-badge`;

/** A label that is only text: a block, because a flex box cannot end its own text in an ellipsis. */
export const labelTextOnly = { sm: "inline-block truncate text-center align-middle leading-4.5", md: "inline-block truncate text-center align-middle leading-5.5" } as const;

/** Things: 28px, and 24px inside a small field. */
export const thingSize = { sm: "h-(--size-step-6)", md: "h-(--size-step-7)" } as const;

/** Frame of a thing: a person or a tag. Its parts bring their own padding, so each can be pressed up to the edge. */
export const thingFrame = `${chipFrame} min-w-0 rounded-badge text-xs`;

/** Frame of a file: the corners of a card, so the tile inside fits them. */
export const fileFrame = "inline-flex min-w-0 max-w-full items-center rounded-card border";

/** The 36px tile at the start of a file, and the space around it. */
export const filePadding = "gap-2.5 p-1.25 pe-3";
export const fileTile =
  "flex size-(--size-step-9) shrink-0 items-center justify-center overflow-hidden rounded-control [&>img]:size-full [&>img]:object-cover [&>svg]:size-(--size-step-4-5)";
/** Tints that a file kind is known by. They are deep in dark mode, with a light icon. */
export const fileTone = {
  pdf: "bg-badge-danger text-destructive",
  sheet: "bg-badge-success text-success",
  text: "bg-badge-info text-info",
  image: "bg-badge-primary text-primary-text",
  other: "bg-badge-neutral text-foreground-secondary",
} as const;

/** A control: a filter or a choice. It stands between buttons and fields, so its corners follow `radius.button`. */
export const choiceFrame = `${chipFrame} rounded-button text-xs`;
/** A choice that is one button. Add a height and side padding. */
export const choiceButton = `${choiceFrame} shrink-0 cursor-pointer justify-center gap-1.5 ${interactiveMotion} ${focusRing}`;
/** Fill of a choice that is off or on. */
export const choice = {
  off: "border-border bg-background-control text-foreground-secondary hover:bg-secondary hover:text-foreground",
  on: chipSurface.selected,
} as const;

/** Color dot of a label. */
export const chipDot = "size-(--size-step-2) shrink-0 rounded-pill forced-data";

/** Text of a chip: one line that ends in an ellipsis when the parent is too narrow. */
export const chipText = "min-w-0 truncate";

/** The part of a thing before its remove button. A picture sits as far from the start as from the top. */
export const thingBody = "inline-flex h-full min-w-0 items-center gap-1.5 px-2.5 has-[>[data-slot=chip-leading]]:ps-2 has-[>[data-slot=chip-leading]>:is(img,[data-slot=avatar])]:ps-0.75";

/** Slot at the start of a thing: a 20px picture or a 14px icon. */
export const thingLeading =
  "inline-flex shrink-0 items-center justify-center text-foreground-tertiary [&>:is(img,[data-slot=avatar])]:size-(--size-step-5) [&>img]:rounded-pill [&>img]:object-cover [&>svg]:size-(--size-step-3-5)";

/** A pressable part fills the frame around it, so hover, press and focus show on the whole chip. */
export const pressableFrame = [
  interactiveMotion,
  "has-[>[data-press][data-focus-visible]]:ring-2 has-[>[data-press][data-focus-visible]]:ring-ring",
].join(" ");
/** Hover and press: grey while off. While on, the brand fill stays and its edge gets stronger. */
export const pressableFill = {
  off: "has-[>[data-press][data-hovered]]:bg-secondary has-[>[data-press][data-pressed]]:bg-secondary-hover",
  on: "has-[>[data-press][data-hovered]]:border-primary/70 has-[>[data-press][data-pressed]]:border-primary",
  /** Off, for a chip that is pressable itself, without a button inside to fill it: a chip in a keyboard list. */
  self: "hover:bg-secondary active:bg-secondary-hover",
} as const;

export type ChipStatusTone = "neutral" | "primary" | "success" | "warning" | "danger" | "info";
export type ChipCategoryTone = `category-${1 | 2 | 3 | 4 | 5 | 6 | 7 | 8}`;
export type ChipTone = ChipStatusTone | ChipCategoryTone;

/** Colors per tone: the opaque `tint` with its text and a thin line in the same color, the `line` look, the `dot`, and an `icon` beside neutral text. */
export const chipTone: Record<ChipTone, { tint: string; line: string; dot: string; icon: string }> = {
  neutral: { tint: "border-border bg-badge-neutral text-foreground-secondary", line: "border-border text-foreground-secondary", dot: "bg-foreground-quaternary", icon: "text-foreground-tertiary" },
  primary: { tint: "border-primary/25 bg-badge-primary text-primary-text", line: "border-primary/40 text-primary-text", dot: "bg-primary", icon: "text-primary-text" },
  success: { tint: "border-success/25 bg-badge-success text-success", line: "border-success/40 text-success", dot: "bg-success", icon: "text-success" },
  warning: { tint: "border-warning/25 bg-badge-warning text-warning", line: "border-warning/40 text-warning", dot: "bg-warning", icon: "text-warning" },
  danger: { tint: "border-destructive/25 bg-badge-danger text-destructive", line: "border-destructive/40 text-destructive", dot: "bg-destructive", icon: "text-destructive" },
  info: { tint: "border-info/25 bg-badge-info text-info", line: "border-info/40 text-info", dot: "bg-info", icon: "text-info" },
  "category-1": { tint: "border-category-1/25 bg-badge-category-1 text-category-1", line: "border-category-1/40 text-category-1", dot: "bg-category-1-dot", icon: "text-category-1" },
  "category-2": { tint: "border-category-2/25 bg-badge-category-2 text-category-2", line: "border-category-2/40 text-category-2", dot: "bg-category-2-dot", icon: "text-category-2" },
  "category-3": { tint: "border-category-3/25 bg-badge-category-3 text-category-3", line: "border-category-3/40 text-category-3", dot: "bg-category-3-dot", icon: "text-category-3" },
  "category-4": { tint: "border-category-4/25 bg-badge-category-4 text-category-4", line: "border-category-4/40 text-category-4", dot: "bg-category-4-dot", icon: "text-category-4" },
  "category-5": { tint: "border-category-5/25 bg-badge-category-5 text-category-5", line: "border-category-5/40 text-category-5", dot: "bg-category-5-dot", icon: "text-category-5" },
  "category-6": { tint: "border-category-6/25 bg-badge-category-6 text-category-6", line: "border-category-6/40 text-category-6", dot: "bg-category-6-dot", icon: "text-category-6" },
  "category-7": { tint: "border-category-7/25 bg-badge-category-7 text-category-7", line: "border-category-7/40 text-category-7", dot: "bg-category-7-dot", icon: "text-category-7" },
  "category-8": { tint: "border-category-8/25 bg-badge-category-8 text-category-8", line: "border-category-8/40 text-category-8", dot: "bg-category-8-dot", icon: "text-category-8" },
};

