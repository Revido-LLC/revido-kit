"use client";

import { Check, Minus } from "lucide-react";
import { useContext, useState, type ReactNode, type Ref, type ReactElement } from "react";
import {
  CheckboxButton,
  LabelContext,
  CheckboxField,
  CheckboxGroup as AriaCheckboxGroup,
  CheckboxGroupStateContext,
  type CheckboxFieldProps,
  type CheckboxGroupProps as AriaCheckboxGroupProps,
  type CheckboxRenderProps,
} from "react-aria-components";
import type { Complete, NeedsHandler, NeedsInvalid, NeedsName, NeedsWords } from "../../lib/complete-props";
import { cn } from "../../lib/cn";
import { touchReach, touchTarget, touchTargetBlock } from "../../lib/control-styles";
import {
  FieldDescription,
  FieldHelp,
  FieldLabel,
  fieldStyles,
  type FieldChromeProps,
} from "../field/field";
import { splitDataAttributes } from "../../lib/split-data-attributes";

/** Classes for the 16px box, computed from React Aria's render state. */
export function checkboxBoxClassName({
  isSelected,
  isIndeterminate,
  isHovered,
  isPressed = false,
  isFocusVisible,
  isInvalid,
  isDisabled,
}: Pick<CheckboxRenderProps, "isSelected" | "isIndeterminate" | "isHovered" | "isFocusVisible" | "isInvalid" | "isDisabled"> & Partial<Pick<CheckboxRenderProps, "isPressed">>) {
  const filled = isSelected || isIndeterminate;
  const active = !isDisabled;
  const pressed = active && isPressed;
  const hovered = active && isHovered && !isPressed;
  return cn(
    "inline-flex size-(--size-step-4) shrink-0 items-center justify-center rounded-[min(0.25rem,var(--radius-control))] border",
    "transition-[background-color,border-color,box-shadow] duration-(--duration-fast) ease-standard motion-reduce:transition-none",
    filled
      ? cn("border-primary bg-primary text-primary-foreground shadow-none", pressed && "bg-primary-hover brightness-90")
      : cn(
          "bg-background-control",
          // Hover and invalid share one mutually exclusive expression so an invalid box
          // always keeps its destructive border, including while hovered or pressed.
          isInvalid
            ? cn("border-destructive shadow-none", pressed ? "bg-background-active" : hovered ? "bg-background-hover" : undefined)
            : cn(
                "border-input",
                pressed
                  ? "border-input-active bg-background-active shadow-control-active"
                  : hovered
                    ? "border-input-hover bg-background-hover shadow-control-hover"
                    : undefined,
              ),
        ),
    isFocusVisible && (isInvalid && !filled ? "ring-2 ring-destructive" : cn("border-ring ring-2 ring-ring", filled && "ring-offset-2 ring-offset-background")),
    isDisabled && "opacity-50 shadow-none",
  );
}

/** Check / dash glyph for a checkbox box — used by DataTable selection slots. */
export function CheckboxIndicator({
  isSelected,
  isIndeterminate,
}: Pick<CheckboxRenderProps, "isSelected" | "isIndeterminate">) {
  if (isIndeterminate) return <Minus aria-hidden className="size-(--size-step-3)" strokeWidth={2.5} />;
  if (isSelected) return <Check aria-hidden className="size-(--size-step-3)" strokeWidth={2.5} />;
  return null;
}

type CheckedState = boolean | "indeterminate";

export interface CheckboxProps
  extends Omit<CheckboxFieldProps, "className" | "children" | "style" | "isSelected" | "defaultSelected" | "onChange" | "onClick"> {
  ref?: Ref<HTMLLabelElement>;
  /** Help text under the label (only with `children`). */
  description?: ReactNode;
  /** Classes for the root. Without `children` the root *is* the box, so box classes go here. */
  className?: string;
  /** Visible label rendered to the right of the box. */
  children?: ReactNode;
  /** Whether the box is checked (controlled). */
  isSelected?: boolean;
  /** Whether the box is checked initially (uncontrolled). */
  defaultSelected?: boolean;
  /** Called with the new checked state. */
  onChange?: (isSelected: boolean) => void;

  /** Radix compatibility: `true`, `false` or `"indeterminate"` (controlled). Prefer `isSelected`/`isIndeterminate`. */
  checked?: CheckedState;
  /** Radix compatibility: prefer `defaultSelected`. */
  defaultChecked?: boolean;
  /** Radix compatibility: prefer `onChange`. Receives a boolean (never `"indeterminate"`). */
  onCheckedChange?: (checked: boolean) => void;
  /** Radix compatibility: prefer `isDisabled`. */
  disabled?: boolean;
  /** Radix compatibility: prefer `isRequired`. */
  required?: boolean;
}

/**
 * A checkbox: 18px box with a clear resting border and a light check.
 * Cobalt fill when checked (or a dash when indeterminate), soft focus halo.
 * Pass `children` for a clickable label.
 *
 * Use for independent on/off choices in forms and multi-select in lists or
 * tables. Not for settings that apply immediately (use Switch) or for picking
 * one of several options (use RadioGroup or Select). Group related boxes in a
 * CheckboxGroup.
 *
 * On touch screens a labelled box is 44px high to press, without growing. Put boxes under each other in a CheckboxGroup:
 * it gives each its own 44px there. A box without a label reaches 6px around itself, so that it leaves its neighbours alone.
 *
 * Accepts the Radix props of the older wrapper (`checked`, `defaultChecked`,
 * `onCheckedChange`, `disabled`) so `components/ui/checkbox` can re-export it,
 * and exposes `data-state="checked|unchecked|indeterminate"` on the root.
 */
export function Checkbox<P extends CheckboxProps>(props: Complete<P, CheckboxProps, NeedsWords<P> & NeedsHandler<P, "checked" | "isSelected", "onChange", "defaultSelected">>): ReactElement | null;
export function Checkbox({
  ref,
  className,
  children,
  isSelected: isSelectedProp,
  defaultSelected,
  isIndeterminate: isIndeterminateProp,
  onChange,
  checked,
  defaultChecked,
  onCheckedChange,
  disabled,
  isDisabled,
  required,
  isRequired,
  value,
  description,
  ...rest
}: CheckboxProps) {
  const { data, rest: props } = splitDataAttributes(rest);
  const groupState = useContext(CheckboxGroupStateContext);
  const [uncontrolled, setUncontrolled] = useState(defaultSelected ?? defaultChecked ?? false);
  const controlledValue = isSelectedProp ?? (checked === undefined ? undefined : checked === true);
  const isIndeterminate = isIndeterminateProp ?? checked === "indeterminate";
  const isSelected = groupState && value != null ? groupState.isSelected(value) : (controlledValue ?? uncontrolled);
  const hasLabel = children != null && children !== false;

  return (
    <CheckboxField
      {...props}
      value={value}
      {...(groupState ? {} : { isSelected })}
      isIndeterminate={isIndeterminate}
      isDisabled={isDisabled ?? disabled}
      isRequired={isRequired ?? required}
      onChange={(next) => {
        if (controlledValue === undefined) setUncontrolled(next);
        onChange?.(next);
        onCheckedChange?.(next);
      }}
      // Labelled fields must generate a box so parent `gap` / sibling spacing
      // applies. Bare boxes stay `contents` so the button is the flex/grid item.
      className={hasLabel ? "flex flex-col gap-0.5" : "contents"}
    >
      <CheckboxButton
        {...data}
        ref={ref}
        data-slot="checkbox"
        data-state={isIndeterminate ? "indeterminate" : isSelected ? "checked" : "unchecked"}
        className={(state) =>
          hasLabel
            ? cn(
                "group/checkbox relative inline-flex cursor-pointer items-center gap-2 text-body wrap-anywhere text-foreground",
                touchTargetBlock,
                state.isDisabled && "cursor-not-allowed text-foreground-tertiary",
                className,
              )
            : cn(checkboxBoxClassName(state), "relative cursor-pointer", touchTarget, touchReach.mark, state.isDisabled && "cursor-not-allowed", className)
        }
      >
        {(state) =>
          hasLabel ? (
            <>
              <span data-slot="checkbox-indicator" className={checkboxBoxClassName(state)}>
                <CheckboxIndicator {...state} />
              </span>
              {children}
            </>
          ) : (
            <CheckboxIndicator {...state} />
          )
        }
      </CheckboxButton>
      {description && hasLabel ? <FieldDescription className={
      // A link in the description stays above the area to press of the box.
      "ps-6 pointer-coarse:[&_:is(a,button)]:relative"}>{description}</FieldDescription> : null}
    </CheckboxField>
  );
}

export interface CheckboxGroupProps
  extends Omit<AriaCheckboxGroupProps, "className" | "children" | "style">,
    FieldChromeProps {
  ref?: Ref<HTMLDivElement>;
  className?: string;
  /** `Checkbox` elements, each with a `value`. */
  children?: ReactNode;
  /** Lay the boxes out in a column (default) or a wrapping row. */
  orientation?: "vertical" | "horizontal";
}

/**
 * A labelled set of checkboxes whose selected `value`s are one string array.
 * Use for "pick any" questions (notification channels, visible columns).
 * For a single yes/no use one Checkbox; for "pick one" use RadioGroup.
 */
export function CheckboxGroup<P extends CheckboxGroupProps>(props: Complete<P, CheckboxGroupProps, NeedsName<P> & NeedsHandler<P, "value", "onChange", "defaultValue"> & NeedsInvalid<P>>): ReactElement | null;
export function CheckboxGroup({
  ref,
  className,
  children,
  label,
  hideRequiredMark,
  description,
  errorMessage,
  orientation = "vertical",
  ...props
}: CheckboxGroupProps) {
  return (
    <AriaCheckboxGroup {...props} ref={ref} data-slot="checkbox-group" className={cn(fieldStyles.root, className)}>
      {label ? <FieldLabel hideRequiredMark={hideRequiredMark}>{label}</FieldLabel> : null}
      {/* On touch the boxes stand 44px apart, the height of the area to press of each, and the label further from the first. */}
      <div className={cn("flex gap-2", orientation === "vertical" ? "flex-col pointer-coarse:gap-6" : "flex-row flex-wrap gap-x-4 pointer-coarse:gap-y-6", label && "pointer-coarse:pt-2")}>
        {/* The group's label slot belongs to the group, not to labels inside items. */}
        <LabelContext.Provider value={null}>{children}</LabelContext.Provider>
      </div>
      <FieldHelp description={description} errorMessage={errorMessage} />
    </AriaCheckboxGroup>
  );
}
