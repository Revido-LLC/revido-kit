import { cva } from "class-variance-authority";

/** The three semantic control heights. `compact` remains an alias for existing consumers. */
export type ControlSize = "sm" | "md" | "lg" | "compact";
export type ControlVariant = "default" | "subtle" | "ghost";
/** Corners of a field frame, with Button's `shape` names: `control` (default) is the field radius, `button` matches the theme's buttons, `pill` is always fully round. */
export type ControlShape = "control" | "button" | "pill";

const controlShapes = { control: "rounded-control", button: "rounded-button", pill: "rounded-pill" } as const;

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

/**
 * iPhones zoom the page in on a focused field whose text is smaller than 16px, and stay zoomed. Everything that takes
 * typing carries this class; with a mouse the text keeps the size of its control.
 */
export const touchText = "pointer-coarse:text-base";

const common = [
  "min-w-0 border text-foreground",
  "transition-[border-color,box-shadow,background-color,color] duration-(--duration-fast) ease-standard motion-reduce:transition-none",
  "outline-none",
  // Hover: primary-tinted border + subtle lift shadow. Native :hover is included explicitly because
  // tailwindcss-react-aria-components gates hover: on [data-hovered] for [data-rac] elements.
  // It keeps Tailwind's own hover condition, or the hover look would stay on after a tap on a touch screen.
  // Gated with :not(:focus) so hovering a focused input never overrides the focus state.
  "hover:border-input-hover hover:shadow-control-hover",
  "[@media(hover:hover)]:[&:hover:not(:focus):not(:disabled):not([data-disabled]):not(:read-only):not([data-readonly])]:border-input-hover",
  "[@media(hover:hover)]:[&:hover:not(:focus):not(:disabled):not([data-disabled]):not(:read-only):not([data-readonly])]:shadow-control-hover",
  // Press / active: stronger primary border + tactile inset primary-tinted shadow.
  "active:border-input-active active:shadow-control-active pressed:border-input-active pressed:shadow-control-active",
  "[&:active:not(:disabled):not([data-disabled]):not(:read-only):not([data-readonly])]:border-input-active",
  "[&:active:not(:disabled):not([data-disabled]):not(:read-only):not([data-readonly])]:shadow-control-active",
  "[&:has(:active)]:border-input-active [&:has(:active)]:shadow-control-active",
  // Focus / focus-visible: vivid ring border + halo shadow (always wins on click or keyboard focus).
  "focus:border-ring focus:shadow-control-focus focus:ring-3 focus:ring-ring/28",
  "focus-visible:border-ring focus-visible:shadow-control-focus focus-visible:ring-3 focus-visible:ring-ring/28",
  "[&:focus:not(:disabled):not([data-disabled])]:border-ring [&:focus:not(:disabled):not([data-disabled])]:shadow-control-focus [&:focus:not(:disabled):not([data-disabled])]:ring-3 [&:focus:not(:disabled):not([data-disabled])]:ring-ring/28",
  "[&:focus-visible:not(:disabled):not([data-disabled])]:border-ring [&:focus-visible:not(:disabled):not([data-disabled])]:shadow-control-focus [&:focus-visible:not(:disabled):not([data-disabled])]:ring-3 [&:focus-visible:not(:disabled):not([data-disabled])]:ring-ring/28",
  "[&:has(:focus)]:border-ring [&:has(:focus)]:shadow-control-focus [&:has(:focus)]:ring-3 [&:has(:focus)]:ring-ring/28",
  "[&:has(:focus-visible)]:border-ring [&:has(:focus-visible)]:shadow-control-focus [&:has(:focus-visible)]:ring-3 [&:has(:focus-visible)]:ring-ring/28",
  // Invalid keeps destructive border across rest, hover, press, and focus. Each selector repeats the one above, or it loses.
  "aria-invalid:border-destructive data-invalid:border-destructive user-invalid:border-destructive",
  "aria-invalid:hover:border-destructive data-invalid:hover:border-destructive user-invalid:hover:border-destructive",
  "aria-invalid:[@media(hover:hover)]:[&:hover:not(:focus):not(:disabled):not([data-disabled]):not(:read-only):not([data-readonly])]:border-destructive data-invalid:[@media(hover:hover)]:[&:hover:not(:focus):not(:disabled):not([data-disabled]):not(:read-only):not([data-readonly])]:border-destructive user-invalid:[@media(hover:hover)]:[&:hover:not(:focus):not(:disabled):not([data-disabled]):not(:read-only):not([data-readonly])]:border-destructive",
  "aria-invalid:active:border-destructive data-invalid:active:border-destructive user-invalid:active:border-destructive",
  "aria-invalid:[&:active:not(:disabled):not([data-disabled]):not(:read-only):not([data-readonly])]:border-destructive data-invalid:[&:active:not(:disabled):not([data-disabled]):not(:read-only):not([data-readonly])]:border-destructive user-invalid:[&:active:not(:disabled):not([data-disabled]):not(:read-only):not([data-readonly])]:border-destructive",
  "aria-invalid:focus:border-destructive data-invalid:focus:border-destructive user-invalid:focus:border-destructive",
  "aria-invalid:focus:ring-destructive/70 data-invalid:focus:ring-destructive/70 user-invalid:focus:ring-destructive/70",
  "aria-invalid:[&:focus:not(:disabled):not([data-disabled])]:border-destructive data-invalid:[&:focus:not(:disabled):not([data-disabled])]:border-destructive user-invalid:[&:focus:not(:disabled):not([data-disabled])]:border-destructive",
  "aria-invalid:[&:focus:not(:disabled):not([data-disabled])]:ring-destructive/70 data-invalid:[&:focus:not(:disabled):not([data-disabled])]:ring-destructive/70 user-invalid:[&:focus:not(:disabled):not([data-disabled])]:ring-destructive/70",
  "aria-invalid:focus-visible:border-destructive data-invalid:focus-visible:border-destructive user-invalid:focus-visible:border-destructive",
  "aria-invalid:focus-visible:ring-destructive/70 data-invalid:focus-visible:ring-destructive/70 user-invalid:focus-visible:ring-destructive/70",
  // Disabled & read-only suppress hover/press feedback.
  "disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none data-disabled:cursor-not-allowed data-disabled:opacity-50 data-disabled:shadow-none",
  "disabled:hover:shadow-none data-disabled:hover:shadow-none disabled:active:shadow-none data-disabled:active:shadow-none",
  "read-only:cursor-default data-readonly:cursor-default read-only:hover:shadow-none data-readonly:hover:shadow-none read-only:active:shadow-none data-readonly:active:shadow-none",
];

const surfaces = {
  default:
    "border-input bg-background-control shadow-control disabled:hover:border-input data-disabled:hover:border-input disabled:active:border-input data-disabled:active:border-input read-only:hover:border-input data-readonly:hover:border-input read-only:active:border-input data-readonly:active:border-input",
  subtle:
    "border-border-subtle bg-background-input-subtle focus-visible:bg-background-control [&:has(:focus-visible)]:bg-background-control disabled:hover:border-border-subtle data-disabled:hover:border-border-subtle disabled:active:border-border-subtle data-disabled:active:border-border-subtle read-only:hover:border-border-subtle data-readonly:hover:border-border-subtle read-only:active:border-border-subtle data-readonly:active:border-border-subtle",
  ghost:
    "border-transparent bg-transparent hover:border-transparent hover:bg-background-hover hover:shadow-none [@media(hover:hover)]:[&:hover:not(:disabled):not([data-disabled]):not(:read-only):not([data-readonly])]:border-transparent [@media(hover:hover)]:[&:hover:not(:disabled):not([data-disabled]):not(:read-only):not([data-readonly])]:shadow-none active:border-transparent active:bg-background-active active:shadow-none pressed:border-transparent pressed:bg-background-active pressed:shadow-none [&:active:not(:disabled):not([data-disabled]):not(:read-only):not([data-readonly])]:border-transparent [&:active:not(:disabled):not([data-disabled]):not(:read-only):not([data-readonly])]:shadow-none [&:has(:active)]:border-transparent [&:has(:active)]:shadow-none focus-visible:border-transparent focus-visible:shadow-none [&:has(:focus-visible)]:border-transparent [&:has(:focus-visible)]:shadow-none disabled:hover:border-transparent data-disabled:hover:border-transparent disabled:hover:bg-transparent data-disabled:hover:bg-transparent read-only:hover:border-transparent data-readonly:hover:border-transparent",
} as const;

export const controlVariants = cva(common, {
  variants: {
    size: {
      sm: `${controlHeight.sm} px-2 text-xs ${controlIconSize.sm}`,
      md: `${controlHeight.md} px-2.5 text-body ${controlIconSize.md}`,
      lg: `${controlHeight.lg} px-3 text-sm ${touchText} ${controlIconSize.lg}`,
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
  "w-full placeholder:text-foreground-tertiary selection:bg-primary selection:text-primary-foreground",
], {
  variants: {
    size: {
      sm: `${controlHeight.sm} px-2 text-xs ${touchText}`,
      md: `${controlHeight.md} px-2.5 text-body ${touchText}`,
      lg: `${controlHeight.lg} px-3 text-sm ${touchText}`,
      compact: `${controlHeight.sm} px-2 text-xs ${touchText}`,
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
  "w-full placeholder:text-foreground-tertiary selection:bg-primary selection:text-primary-foreground",
], {
  variants: {
    size: {
      sm: `px-2 text-xs ${touchText}`,
      md: `px-2.5 text-body ${touchText}`,
      lg: `px-3 text-sm ${touchText}`,
      compact: `px-2 text-xs ${touchText}`,
    },
    variant: surfaces,
  },
  defaultVariants: { size: "md", variant: "default" },
});

/**
 * A 44px area to press on touch screens, on a control that is drawn smaller: invisible, centred on the control, and it
 * moves nothing. The control itself is its containing block, so give it `relative` or another position.
 * `touchReach` keeps it, and `touchTargetBlock`, off close neighbours.
 */
export const touchTarget =
  // position-exception: invisible touch-target pseudo-element, centred on its own control
  "pointer-coarse:after:absolute pointer-coarse:after:inset-[max(calc(var(--touch-reach,var(--size-step-11))*-1),min(0px,calc((100%_-_var(--size-step-11))/2)))]";

/**
 * `touchTarget` for controls that stand side by side, such as tabs: 44px high and no wider, so none reaches over its
 * neighbour. It is a strip above and one below, so a button inside a tab keeps its own press.
 */
export const touchTargetBlock = [
  // position-exception: invisible touch-target pseudo-element above its own control
  "pointer-coarse:before:absolute pointer-coarse:before:inset-x-0 pointer-coarse:before:bottom-full pointer-coarse:before:h-[clamp(0px,calc((var(--size-step-11)_-_100%)/2),var(--touch-reach,var(--size-step-11)))]",
  // position-exception: invisible touch-target pseudo-element below its own control
  "pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:top-full pointer-coarse:after:h-[clamp(0px,calc((var(--size-step-11)_-_100%)/2),var(--touch-reach,var(--size-step-11)))]",
].join(" ");

/**
 * How far `touchTarget` and `touchTargetBlock` may reach outside their control, where its neighbours can stand closer
 * than 44px: `row` is half the 8px between two rows, `mark` half the room between two marks beside their text.
 */
export const touchReach = {
  row: "[--touch-reach:var(--size-step-1)]",
  mark: "[--touch-reach:var(--size-step-1-5)]",
} as const;

/** For the one control of a table cell: on touch screens the whole cell presses it. The cell is `relative` or `sticky`. */
export const touchTargetCell =
  // position-exception: invisible touch target that fills the control's own cell
  "static pointer-coarse:after:absolute pointer-coarse:after:inset-0";

/**
 * The area to press of small controls in a row, along the axis they stand on: `usePressSpans` measures it. Across that
 * axis it is at least 24px. Only this area takes the pointer, so a control gives its small neighbour the room it needs.
 */
export const pressSpanTarget = {
  // position-exception: invisible area to press, measured around its own control
  // direction-exception: measured physical coordinates
  x: "relative pointer-events-none after:pointer-events-auto after:absolute after:left-[calc(var(--press-before,0px)*-1)] after:right-[calc(var(--press-after,0px)*-1)] after:inset-y-[min(0px,calc((100%_-_var(--size-step-6))/2))]",
  // position-exception: see above
  y: "relative pointer-events-none after:pointer-events-auto after:absolute after:top-[calc(var(--press-before,0px)*-1)] after:bottom-[calc(var(--press-after,0px)*-1)] after:inset-x-[min(0px,calc((100%_-_var(--size-step-6))/2))]",
} as const;

/**
 * The same for a small button inside a field frame: 44px high and 4px wider at each side, so it leaves the text and the
 * button beside it alone.
 */
const fieldTouchTarget =
  // position-exception: invisible touch-target pseudo-element, centred on its own control
  "relative pointer-coarse:after:absolute pointer-coarse:after:-inset-x-1 pointer-coarse:after:inset-y-[min(0px,calc((100%_-_var(--size-step-11))/2))]";

/**
 * For the bare `<input>` inside a field frame of the Kit, beside `fieldInputClassName`: on touch screens it is 44px high
 * to press and reaches over the frame, which keeps its height. That needs a frame of a fixed height, which centers it, or
 * a line box of its own in one that grows with its content, as in MultiComboBox. A frame of an app may have neither, so
 * the public classes leave it out.
 */
export const fieldInputTouch = "pointer-coarse:relative pointer-coarse:h-(--size-step-11)";

/**
 * Room for the small buttons at the end of a field, so that they are 44px wide on touch screens as well. The row takes it
 * from the text, which keeps its first 96px (`input`): in a narrower field nothing moves. Each button stands in a `cell`
 * that it can be pressed in everywhere, which makes the cell its containing block: give the button `button`.
 */
export const fieldTouchRoom = {
  input: "pointer-coarse:basis-(--size-step-24)",
  row: "pointer-coarse:grow-[999]",
  cell: "relative flex flex-1 items-center",
  button: "static",
  // position-exception: of two buttons, each touch target ends in the middle of the gap between them
  first: "static pointer-coarse:after:-end-px",
  // position-exception: see above
  last: "static pointer-coarse:after:-start-px",
} as const;

export const controlAffordanceVariants = cva(
  [fieldTouchTarget, "inline-flex shrink-0 cursor-pointer items-center justify-center text-foreground-tertiary outline-none transition-[background-color,color] duration-(--duration-fast) ease-standard hover:bg-background-hover hover:text-foreground active:bg-background-active pressed:bg-background-active focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-foreground-tertiary data-disabled:hover:bg-transparent data-disabled:hover:text-foreground-tertiary motion-reduce:transition-none"],
  { variants: { size: {
    sm: "size-(--size-step-5) [&_svg]:size-(--size-step-3)",
    md: "size-(--size-step-5) [&_svg]:size-(--size-step-3-5)",
    lg: "size-(--size-step-6) [&_svg]:size-(--size-step-4)",
    compact: "size-(--size-step-5) [&_svg]:size-(--size-step-3)",
  }, shape: controlShapes }, defaultVariants: { size: "md", shape: "control" } },
);

/**
 * A button inside a field frame with a real 44px box (`size="lg"`). The box is taller than the 40px frame and centred
 * on it, so the field keeps its height; the visible fill is clipped to the padding edge inside the frame.
 */
export const controlLargeAffordance = "size-(--size-step-11) bg-clip-content p-1.5 [&_svg]:size-(--size-step-5)";
/** The same 44px box, on touch screens only. */
export const controlTouchAffordance = "pointer-coarse:size-(--size-step-11) pointer-coarse:bg-clip-content pointer-coarse:p-1.5 pointer-coarse:[&_svg]:size-(--size-step-5)";
