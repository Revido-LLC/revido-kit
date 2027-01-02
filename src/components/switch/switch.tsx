"use client";

import { useContext, useState, type ReactNode, type Ref, type ReactElement } from "react";
import { SwitchButton, SwitchField, type SwitchFieldProps, type SwitchRenderProps } from "react-aria-components";
import type { Complete, NeedsHandler, NeedsWords } from "../../lib/complete-props";
import { cn } from "../../lib/cn";
import { controlHeight, touchTarget, touchTargetBlock, type ControlSize } from "../../lib/control-styles";
import { railValueInset } from "../../lib/rail-value";
import { FieldDescription } from "../field/field";
import { splitDataAttributes } from "../../lib/split-data-attributes";
import { PropertyControlContext, PropertyRailContext } from "../../lib/property-context";

/** A labelled switch is as high as the controls beside it, and grows with a label of several lines. */
const labelledHeight = {
  sm: "min-h-control-height-sm",
  md: "min-h-control-height-md",
  lg: "min-h-control-height-lg",
  compact: "min-h-control-height-sm",
} as const;

/** Classes for a pill track computed from React Aria state; sm fits record rails. */
export function switchTrackClassName({
  isSelected,
  isHovered,
  isFocusVisible,
  isDisabled,
  isPressed = false,
}: Pick<SwitchRenderProps, "isSelected" | "isHovered" | "isFocusVisible" | "isDisabled"> & Partial<Pick<SwitchRenderProps, "isPressed">>, size: "sm" | "md" = "md") {
  return cn(
    "inline-flex shrink-0 items-center rounded-pill p-0.5 forced-track",
    isSelected && "forced-on",
    size === "sm" ? "h-(--size-step-4) w-(--size-step-7)" : "h-(--size-step-4-5) w-(--size-step-8)",
    "transition-[background-color,box-shadow] duration-(--duration-fast) ease-standard",
    isSelected ? (isPressed && !isDisabled ? "bg-primary-hover brightness-90" : isHovered && !isDisabled ? "bg-primary-hover" : "bg-primary") : isPressed && !isDisabled ? "bg-foreground-tertiary" : isHovered && !isDisabled ? "bg-foreground-quaternary" : "bg-border-strong",
    isHovered && !isDisabled && "shadow-control-hover",
    isFocusVisible && cn("ring-2 ring-ring", isSelected && "ring-offset-2 ring-offset-background"),
    isDisabled && "opacity-50",
  );
}

function SwitchThumb({ isSelected, size }: Pick<SwitchRenderProps, "isSelected"> & { size: "sm" | "md" }) {
  return (
    <span
      data-slot="switch-thumb"
      data-state={isSelected ? "checked" : "unchecked"}
      className={cn(
        "pointer-events-none block rounded-pill",
        // The text color of the brand belongs on the brand fill only: on a light brand it is nearly black.
        isSelected ? "bg-primary-foreground forced-on-mark" : "bg-(--gray-0) forced-mark",
        size === "sm" ? "size-(--size-step-3)" : "size-(--size-step-3-5)",
        "transition-[translate,background-color] duration-(--duration-fast) ease-standard motion-reduce:transition-none",
        isSelected ? (size === "sm" ? "translate-x-3 rtl:-translate-x-3" : "translate-x-3.5 rtl:-translate-x-3.5") : "translate-x-0",
      )}
    />
  );
}

export interface SwitchProps
  extends Omit<SwitchFieldProps, "className" | "children" | "style" | "isSelected" | "defaultSelected" | "onChange" | "onClick"> {
  ref?: Ref<HTMLLabelElement>;
  /** Shared sm/md/lg target height; the visual track stays 28×16 or 32×18. */
  size?: ControlSize;
  /** Help text under the label (only with `children`). */
  description?: ReactNode;
  /** Classes for the root. Without `children` the root *is* the track. */
  className?: string;
  /** Visible label rendered to the right of the track. */
  children?: ReactNode;
  /** Whether the switch is on (controlled). */
  isSelected?: boolean;
  /** Whether the switch is on initially (uncontrolled). */
  defaultSelected?: boolean;
  /** Called with the new on/off state. */
  onChange?: (isSelected: boolean) => void;

  /** Radix compatibility: prefer `isSelected`. */
  checked?: boolean;
  /** Radix compatibility: prefer `defaultSelected`. */
  defaultChecked?: boolean;
  /** Radix compatibility: prefer `onChange`. */
  onCheckedChange?: (checked: boolean) => void;
  /** Radix compatibility: prefer `isDisabled`. */
  disabled?: boolean;
}

/**
 * An on/off toggle for settings that take effect immediately: a 32×18 pill
 * track that turns cobalt when on. Pass `children` for a clickable label.
 *
 * Use for preferences and feature toggles that save on change. Not for form
 * fields that are submitted later (use Checkbox) or for choosing between
 * views (use segmented Tabs).
 *
 * On touch screens it is 44px high to press, without growing.
 *
 * Accepts the Radix props of the older wrapper (`checked`, `defaultChecked`,
 * `onCheckedChange`, `disabled`) so `components/ui/switch` can re-export it,
 * and exposes `data-state="checked|unchecked"` on the root.
 */
export function Switch<P extends SwitchProps>(props: Complete<P, SwitchProps, NeedsWords<P> & NeedsHandler<P, "checked" | "isSelected", "onChange", "defaultSelected">>): ReactElement | null;
export function Switch({
  ref,
  className,
  children,
  size: sizeProp = "md",
  isSelected: isSelectedProp,
  defaultSelected,
  onChange,
  checked,
  defaultChecked,
  onCheckedChange,
  disabled,
  isDisabled,
  description,
  ...rest
}: SwitchProps) {
  const inRail = useContext(PropertyRailContext);
  // A bare switch is the whole value of a rail row: its track starts at the shared rail inset.
  const inRailValue = useContext(PropertyControlContext) !== undefined && inRail;
  const size = inRail ? "sm" : sizeProp;
  const { data, rest: props } = splitDataAttributes(rest);
  const [uncontrolled, setUncontrolled] = useState(defaultSelected ?? defaultChecked ?? false);
  const controlledValue = isSelectedProp ?? checked;
  const isSelected = controlledValue ?? uncontrolled;
  const hasLabel = children != null && children !== false;

  return (
    <SwitchField
      {...props}
      isSelected={isSelected}
      isDisabled={isDisabled ?? disabled}
      onChange={(next) => {
        if (isDisabled ?? disabled) return;
        if (controlledValue === undefined) setUncontrolled(next);
        onChange?.(next);
        onCheckedChange?.(next);
      }}
      // Labelled fields must generate a box so parent `gap` / sibling spacing
      // applies. Bare fields stay `contents` so the target is the flex/grid item.
      className={hasLabel ? "flex flex-col gap-0.5" : "contents"}
    >
      <SwitchButton
        {...data}
        ref={ref}
        data-slot="switch"
        data-state={isSelected ? "checked" : "unchecked"}
        className={(state) =>
          hasLabel
            ? cn(
                "relative inline-flex cursor-pointer items-center gap-2 rounded-control pe-1 wrap-anywhere text-foreground outline-none",
                touchTargetBlock, labelledHeight[size], size === "sm" || size === "compact" ? "text-xs" : "text-body",
                state.isDisabled && "cursor-not-allowed text-foreground-tertiary",
                className,
              )
            : cn("relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-control outline-none", touchTarget, controlHeight[size], size === "sm" || size === "compact" ? "min-w-(--size-step-7)" : size === "lg" ? "min-w-(--size-step-10)" : "min-w-(--size-step-8)", state.isDisabled && "cursor-not-allowed", inRailValue && railValueInset, className)
        }
      >
        {(state) =>
          hasLabel ? (
            <>
              <span data-slot="switch-track" className={switchTrackClassName(state, size === "lg" ? "md" : size === "compact" ? "sm" : size)}>
                <SwitchThumb isSelected={state.isSelected} size={size === "lg" ? "md" : size === "compact" ? "sm" : size} />
              </span>
              {children}
            </>
          ) : (
            <span data-slot="switch-track" className={switchTrackClassName(state, size === "lg" ? "md" : size === "compact" ? "sm" : size)}>
              <SwitchThumb isSelected={state.isSelected} size={size === "lg" ? "md" : size === "compact" ? "sm" : size} />
            </span>
          )
        }
      </SwitchButton>
      {description && hasLabel ? <FieldDescription className={cn(
      // A link in the description stays above the area to press of the switch.
      "pointer-coarse:[&_:is(a,button)]:relative", size === "sm" || size === "compact" ? "ps-9" : "ps-10")}>{description}</FieldDescription> : null}
    </SwitchField>
  );
}
