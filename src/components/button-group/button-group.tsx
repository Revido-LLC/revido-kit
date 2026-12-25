"use client";

import { useMemo, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { cn } from "../../lib/cn";
import { createStyleContext } from "../../lib/create-style-context";

export const BUTTON_GROUP_ORIENTATIONS = ["horizontal", "vertical"] as const;
export type ButtonGroupOrientation = (typeof BUTTON_GROUP_ORIENTATIONS)[number];

export const BUTTON_GROUP_GAPS = ["sm", "md"] as const;
export type ButtonGroupGap = (typeof BUTTON_GROUP_GAPS)[number];

export const BUTTON_GROUP_SIZES = ["xs", "sm", "md", "lg"] as const;
export type ButtonGroupSize = (typeof BUTTON_GROUP_SIZES)[number];

/** Button variants a group can hand down; `link` is deliberately absent: a link is not a grouped action. */
export const BUTTON_GROUP_VARIANTS = ["primary", "secondary", "outline", "primary-outline", "ghost", "quiet", "danger"] as const;
export type ButtonGroupVariant = (typeof BUTTON_GROUP_VARIANTS)[number];

export const BUTTON_GROUP_SHAPES = ["button", "pill", "control"] as const;
export type ButtonGroupShape = (typeof BUTTON_GROUP_SHAPES)[number];

/** Style variants a group shares with the controls inside it. */
export type ButtonGroupStyle = {
  size?: ButtonGroupSize;
  variant?: ButtonGroupVariant;
  shape?: ButtonGroupShape;
};

const { StyleProvider, useStyleContext } = createStyleContext<ButtonGroupStyle>("ButtonGroup");

/**
 * Scopes a group's style variants to its subtree. Buttons (or app wrappers
 * built on the Kit) can read them with {@link useButtonGroupStyle} instead of
 * receiving every prop again.
 */
export const ButtonGroupStyleContext = StyleProvider;

/** Reads the nearest group's style variants; empty outside a group. */
export const useButtonGroupStyle = useStyleContext;

const GAP: Record<ButtonGroupGap, string> = {
  sm: "gap-1",
  md: "gap-2",
};

/**
 * A vertical stack always uses control corners, whatever the group's shape:
 * a pill on the block axis reads as an egg, and the outer edge of a column is
 * a rectangle. First/last keep the shared outer radius; every interior corner
 * is squared so neighbours meet flat.
 */
const ATTACHED_VERTICAL_CORNERS =
  "[&>*:first-child]:rounded-t-control [&>*:not(:last-child)]:rounded-b-none [&>*:not(:first-child)]:rounded-t-none [&>*:last-child]:rounded-b-control";

/**
 * Outer corners follow the theme's button corners, or the group's own shape, while interior corners are squared.
 * The `:not()` selectors outrank a child's own `rounded-*` utility, so an
 * attached group joins whatever Button shape the children carry.
 */
const ATTACHED_CORNERS: Record<ButtonGroupShape, Record<ButtonGroupOrientation, string>> = {
  button: {
    horizontal:
      "[&>*:first-child]:rounded-s-button [&>*:not(:last-child)]:rounded-e-none [&>*:not(:first-child)]:rounded-s-none [&>*:last-child]:rounded-e-button",
    vertical: ATTACHED_VERTICAL_CORNERS,
  },
  pill: {
    horizontal:
      "[&>*:first-child]:rounded-s-pill [&>*:not(:last-child)]:rounded-e-none [&>*:not(:first-child)]:rounded-s-none [&>*:last-child]:rounded-e-pill",
    vertical: ATTACHED_VERTICAL_CORNERS,
  },
  control: {
    horizontal:
      "[&>*:first-child]:rounded-s-control [&>*:not(:last-child)]:rounded-e-none [&>*:not(:first-child)]:rounded-s-none [&>*:last-child]:rounded-e-control",
    vertical: ATTACHED_VERTICAL_CORNERS,
  },
};

/**
 * One shared border between neighbours: every child after the first drops its
 * leading border, so the previous child's trailing border is the seam. No
 * negative margins (and no double border) are involved.
 */
const ATTACHED_SEAM: Record<ButtonGroupOrientation, string> = {
  horizontal: "[&>*:not(:first-child)]:border-s-0",
  vertical: "[&>*:not(:first-child)]:border-t-0",
};

export interface ButtonGroupProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
  /** Row (default) or column. */
  orientation?: ButtonGroupOrientation;
  /**
   * Join the buttons into one control: interior corners are squared and
   * neighbouring borders collapse into a single seam. `gap` is ignored.
   */
  isAttached?: boolean;
  /** Space between buttons when not attached: `sm` 4px (default), `md` 8px. */
  gap?: ButtonGroupGap;
  /** Control size shared with the buttons through {@link useButtonGroupStyle}. */
  size?: ButtonGroupSize;
  /** Action priority shared with the buttons through {@link useButtonGroupStyle}. */
  variant?: ButtonGroupVariant;
  /** Corners of the group's outer edge: `button` (default) follows the theme's buttons, `control` the fields, `pill` is always fully round. */
  shape?: ButtonGroupShape;
}

/**
 * Lays out related Buttons in a row or column, optionally attached into one
 * segmented control. Give the group an `aria-label` (or `aria-labelledby`)
 * that names what the buttons act on: it is forwarded to `role="group"`.
 *
 * The group scopes `size`, `variant` and `shape` through
 * {@link ButtonGroupStyleContext}; a Button or app wrapper reads them with
 * {@link useButtonGroupStyle}. Attached mode joins direct children with child
 * selectors, so wrap each button in nothing of your own.
 */
export function ButtonGroup({
  orientation = "horizontal",
  isAttached = false,
  gap = "sm",
  size,
  variant,
  shape,
  className,
  children,
  ref,
  ...props
}: ButtonGroupProps) {
  // Only set what was given: an unset variant must inherit the parent group's,
  // not overwrite it with undefined.
  const styleValue = useMemo<ButtonGroupStyle>(() => {
    const value: ButtonGroupStyle = {};
    if (size !== undefined) value.size = size;
    if (variant !== undefined) value.variant = variant;
    if (shape !== undefined) value.shape = shape;
    return value;
  }, [size, variant, shape]);

  return (
    <StyleProvider value={styleValue}>
      <div
        ref={ref}
        {...props}
        role="group"
        data-slot="button-group"
        data-orientation={orientation}
        data-attached={isAttached ? "" : undefined}
        data-size={size}
        data-variant={variant}
        data-shape={shape}
        className={cn(
          "inline-flex min-w-0",
          orientation === "horizontal" ? "flex-row items-stretch" : "flex-col items-stretch [&>*]:w-full",
          isAttached
            ? cn(
                ATTACHED_CORNERS[shape ?? "button"][orientation],
                ATTACHED_SEAM[orientation],
                // The focused button owns the seam: lift it so its ring is not clipped by a neighbour.
                orientation === "vertical" && "[&>*:focus-visible]:z-raised",
              )
            : GAP[gap],
          className,
        )}
      >
        {children}
      </div>
    </StyleProvider>
  );
}
