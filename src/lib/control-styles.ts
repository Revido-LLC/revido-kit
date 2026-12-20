import { cva } from "class-variance-authority";

/** The three semantic control heights. `compact` remains an alias for existing consumers. */
export type ControlSize = "sm" | "md" | "lg" | "compact";
export type ControlVariant = "default" | "subtle" | "ghost";
/** Corner radius of a field frame. Same names and meaning as Button's `shape`; `control` (6px) is the default. */
export type ControlShape = "control" | "pill";

const controlShapes = { control: "rounded-control", pill: "rounded-pill" } as const;

export const controlHeight = {
  sm: "h-control-height-sm",
  md: "h-control-height-md",
  lg: "h-control-height-lg",
  compact: "h-control-height-sm",
} as const;

/** Default Kit icons take the action's current label color. Semantic tones stay explicit. */
export const actionIconColor = "[&_[data-slot=icon][data-tone=default]]:text-inherit";

export const controlIconSize = {
  sm: "[&_svg:not([class*='size-'])]:size-(--size-step-3-5)",
  md: "[&_svg:not([class*='size-'])]:size-(--size-step-4)",
  lg: "[&_svg:not([class*='size-'])]:size-(--size-step-5)",
  compact: "[&_svg:not([class*='size-'])]:size-(--size-step-3-5)",
} as const;

const common = [
  "min-w-0 border text-foreground",
  "transition-[border-color,box-shadow,background-color,color] duration-(--duration-fast) ease-standard motion-reduce:transition-none",
  "outline-none hover:border-border-strong focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/35",
  "[&:has(:focus-visible)]:border-ring [&:has(:focus-visible)]:ring-3 [&:has(:focus-visible)]:ring-ring/35",
  "aria-invalid:border-destructive data-invalid:border-destructive invalid:border-destructive",
  "aria-invalid:hover:border-destructive data-invalid:hover:border-destructive invalid:hover:border-destructive",
  "aria-invalid:focus-visible:ring-destructive/25 data-invalid:focus-visible:ring-destructive/25",
  "disabled:cursor-not-allowed disabled:opacity-50 data-disabled:cursor-not-allowed data-disabled:opacity-50",
  "read-only:cursor-default data-readonly:cursor-default",
];

const surfaces = {
  default: "border-input bg-background-control disabled:hover:border-input data-disabled:hover:border-input read-only:hover:border-input data-readonly:hover:border-input",
  subtle:
    "border-border-subtle bg-background-input-subtle focus-visible:bg-background-control [&:has(:focus-visible)]:bg-background-control disabled:hover:border-border-subtle data-disabled:hover:border-border-subtle read-only:hover:border-border-subtle data-readonly:hover:border-border-subtle",
  ghost:
    "border-transparent bg-transparent hover:border-transparent hover:bg-background-hover focus-visible:border-transparent [&:has(:focus-visible)]:border-transparent disabled:hover:border-transparent data-disabled:hover:border-transparent disabled:hover:bg-transparent data-disabled:hover:bg-transparent read-only:hover:border-transparent data-readonly:hover:border-transparent",
} as const;

export const controlVariants = cva(common, {
  variants: {
    size: {
      sm: `${controlHeight.sm} px-2 text-xs ${controlIconSize.sm}`,
      md: `${controlHeight.md} px-2.5 text-body ${controlIconSize.md}`,
      lg: `${controlHeight.lg} px-3 text-sm ${controlIconSize.lg}`,
      compact: `${controlHeight.sm} px-2 text-xs ${controlIconSize.sm}`,
    },
    variant: surfaces,
    shape: controlShapes,
  },
  defaultVariants: { size: "md", variant: "default", shape: "control" },
});

/** Bare text inputs use the same frame with placeholder and selection styling. */
export const controlInputVariants = cva([
  ...common,
  "w-full placeholder:text-foreground-quaternary selection:bg-primary selection:text-primary-foreground",
], {
  variants: {
    size: {
      sm: `${controlHeight.sm} px-2 text-xs`,
      md: `${controlHeight.md} px-2.5 text-body`,
      lg: `${controlHeight.lg} px-3 text-sm`,
      compact: `${controlHeight.sm} px-2 text-xs`,
    },
    variant: surfaces,
    shape: controlShapes,
  },
  defaultVariants: { size: "md", variant: "default", shape: "control" },
});

/** Multiline text uses the same surface and type scale without a fixed single-line height. */
export const controlMultilineVariants = cva([
  ...common,
  "rounded-control",
  "w-full placeholder:text-foreground-quaternary selection:bg-primary selection:text-primary-foreground",
], {
  variants: {
    size: {
      sm: "px-2 text-xs",
      md: "px-2.5 text-body",
      lg: "px-3 text-sm",
      compact: "px-2 text-xs",
    },
    variant: surfaces,
  },
  defaultVariants: { size: "md", variant: "default" },
});

export const controlAffordanceVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center text-foreground-tertiary outline-none transition-[background-color,color] duration-(--duration-fast) ease-standard hover:bg-background-hover hover:text-foreground active:bg-background-active pressed:bg-background-active focus-visible:ring-3 focus-visible:ring-ring/35 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-foreground-tertiary data-disabled:hover:bg-transparent data-disabled:hover:text-foreground-tertiary motion-reduce:transition-none",
  { variants: { size: {
    sm: "size-(--size-step-5) [&_svg]:size-(--size-step-3)",
    md: "size-(--size-step-5) [&_svg]:size-(--size-step-3-5)",
    lg: "size-(--size-step-6) [&_svg]:size-(--size-step-4)",
    compact: "size-(--size-step-5) [&_svg]:size-(--size-step-3)",
  }, shape: controlShapes }, defaultVariants: { size: "md", shape: "control" } },
);
