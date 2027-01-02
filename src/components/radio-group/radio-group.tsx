"use client";

import { createContext, useContext, type ReactNode, type Ref, type ReactElement } from "react";
import {
  RadioButton,
  LabelContext,
  RadioField,
  RadioGroup as AriaRadioGroup,
  RadioGroupStateContext,
  type RadioFieldProps,
  type RadioGroupProps as AriaRadioGroupProps,
  type RadioRenderProps,
} from "react-aria-components";
import type { Complete, NeedsHandler, NeedsInvalid, NeedsName } from "../../lib/complete-props";
import { cn } from "../../lib/cn";
import {
  FieldDescription,
  FieldHelp,
  FieldLabel,
  type FieldChromeProps,
} from "../field/field";
import { touchReach, touchTarget, touchTargetBlock } from "../../lib/control-styles";
import { splitDataAttributes } from "../../lib/split-data-attributes";

/** Classes for the 16px circle, computed from React Aria's render state. */
export function radioCircleClassName({
  isSelected,
  isHovered,
  isPressed = false,
  isFocusVisible,
  isInvalid,
  isDisabled,
}: Pick<RadioRenderProps, "isSelected" | "isHovered" | "isFocusVisible" | "isInvalid" | "isDisabled"> & Partial<Pick<RadioRenderProps, "isPressed">>) {
  const active = !isDisabled;
  const pressed = active && isPressed;
  const hovered = active && isHovered && !isPressed;
  return cn(
    "inline-flex size-(--size-step-4) shrink-0 items-center justify-center rounded-pill border",
    "transition-[background-color,border-color,box-shadow] duration-(--duration-fast) ease-standard motion-reduce:transition-none",
    isSelected
      ? cn("border-primary bg-primary", pressed && "bg-primary-hover brightness-90")
      : cn(
          "bg-background-raised",
          // Hover and invalid share one mutually exclusive expression so an invalid radio
          // always keeps its destructive border, including while hovered or pressed.
          isInvalid
            ? cn("border-destructive", pressed ? "bg-background-active" : hovered ? "bg-background-hover" : undefined)
            : cn(
                "border-input",
                pressed ? "border-input-active bg-background-active" : hovered ? "border-input-hover bg-background-hover" : undefined,
              ),
        ),
    isFocusVisible && (isInvalid && !isSelected ? "ring-2 ring-destructive" : cn("ring-2 ring-ring", isSelected && "ring-offset-2 ring-offset-background")),
    isDisabled && "opacity-50",
  );
}

function RadioDot({ isSelected }: Pick<RadioRenderProps, "isSelected">) {
  return isSelected ? <span aria-hidden className="size-(--size-step-1-5) rounded-pill bg-primary-foreground forced-mark" /> : null;
}

/** Whether the group keeps its options 44px apart on touch screens. Without a label its layout belongs to the app. */
const HasTouchRoomContext = createContext(false);

export interface RadioGroupProps
  extends Omit<AriaRadioGroupProps, "className" | "children" | "style" | "value" | "defaultValue" | "onChange" | "orientation">,
    FieldChromeProps {
  ref?: Ref<HTMLDivElement>;
  className?: string;
  /** `Radio` elements (or `RadioGroupItem` + your own `<label htmlFor>`). */
  children?: ReactNode;
  /** The selected value (controlled). */
  value?: string | null;
  /** The initially selected value (uncontrolled). */
  defaultValue?: string | null;
  /** Called with the newly selected value. */
  onChange?: (value: string) => void;
  /** Column (default) or row. Arrow keys follow the orientation. */
  orientation?: "vertical" | "horizontal";

  /** Radix compatibility: prefer `onChange`. */
  onValueChange?: (value: string) => void;
  /** Radix compatibility: prefer `isDisabled`. */
  disabled?: boolean;
  /** Radix compatibility: prefer `isRequired`. */
  required?: boolean;
}

/**
 * Pick exactly one of a few visible options (2–5). Arrow keys move and select.
 *
 * Use when every option should be visible at once (rule types, destinations).
 * For more options or tight space use Select; for on/off use Switch or
 * Checkbox; for switching views use segmented Tabs.
 *
 * Accepts the Radix props of the older wrapper (`value`, `defaultValue`,
 * `onValueChange`, `disabled`) so `components/ui/radio-group` can re-export it.
 * Without a `label`/`description` the root is a plain `grid gap-2` around the
 * children, exactly like the old Radix wrapper.
 *
 * On touch screens the options of a group with a label or description stand further apart, and each is 44px high to
 * press. In a plain group they stay where the app puts them and reach 4px above and below themselves.
 */
export function RadioGroup<P extends RadioGroupProps>(props: Complete<P, RadioGroupProps, NeedsName<P> & NeedsHandler<P, "value", "onChange", "defaultValue"> & NeedsInvalid<P>>): ReactElement | null;
export function RadioGroup({
  ref,
  className,
  children,
  label,
  hideRequiredMark,
  description,
  errorMessage,
  orientation = "vertical",
  onChange,
  onValueChange,
  disabled,
  isDisabled,
  required,
  isRequired,
  ...props
}: RadioGroupProps) {
  const hasChrome = Boolean(label || description || errorMessage);
  const itemsLayout = orientation === "horizontal" ? "flex flex-row flex-wrap gap-x-4 gap-y-2" : "grid gap-2";
  return (
    <AriaRadioGroup
      {...props}
      ref={ref}
      orientation={orientation}
      isDisabled={isDisabled ?? disabled}
      isRequired={isRequired ?? required}
      onChange={(value) => {
        onChange?.(value);
        onValueChange?.(value);
      }}
      data-slot="radio-group"
      className={cn(hasChrome ? "flex min-w-0 flex-col gap-2" : itemsLayout, className)}
    >
      {label ? <FieldLabel hideRequiredMark={hideRequiredMark}>{label}</FieldLabel> : null}
      {/* The group's label slot belongs to the group, not to labels inside items. */}
      <LabelContext.Provider value={null}>
        {hasChrome ? <HasTouchRoomContext value><div className={cn(itemsLayout, orientation === "horizontal" ? "pointer-coarse:gap-y-6" : "pointer-coarse:gap-6", label && "pointer-coarse:pt-2")}>{children}</div></HasTouchRoomContext> : children}
      </LabelContext.Provider>
      {hasChrome ? <FieldHelp description={description} errorMessage={errorMessage} /> : null}
    </AriaRadioGroup>
  );
}

export interface RadioProps extends Omit<RadioFieldProps, "className" | "children" | "style"> {
  ref?: Ref<HTMLLabelElement>;
  /** Help text under the label (only with `children`). */
  description?: ReactNode;
  /** Classes for the root. Without `children` the root *is* the circle. */
  className?: string;
  /** Visible label rendered to the right of the circle. */
  children?: ReactNode;
  /** Radix compatibility: prefer `isDisabled`. */
  disabled?: boolean;
}

/**
 * One option of a RadioGroup: a 16px circle that fills cobalt with a white dot
 * when selected. Pass `children` for a clickable label; without children the
 * root is just the circle (pair it with `<label htmlFor={id}>`).
 */
export function Radio({ ref, className, children, disabled, isDisabled, description, ...rest }: RadioProps) {
  const { data, rest: props } = splitDataAttributes(rest);
  const hasLabel = children != null && children !== false;
  const groupState = useContext(RadioGroupStateContext);
  const hasTouchRoom = useContext(HasTouchRoomContext);
  const isSelected = groupState?.selectedValue === props.value;
  return (
    <RadioField
      {...props}
      isDisabled={isDisabled ?? disabled}
      // Labelled fields must generate a box so parent `gap` / sibling spacing
      // applies. Bare radios stay `contents` so the circle is the flex/grid item.
      className={hasLabel ? "flex flex-col gap-0.5" : "contents"}
    >
      <RadioButton
        {...data}
        ref={ref}
        data-slot="radio"
        data-state={isSelected ? "checked" : "unchecked"}
        className={(state) =>
          hasLabel
            ? cn(
                "relative inline-flex w-fit cursor-pointer items-center gap-2 text-body wrap-anywhere text-foreground",
                touchTargetBlock, !hasTouchRoom && touchReach.row,
                state.isDisabled && "cursor-not-allowed text-foreground-tertiary",
                className,
              )
            : cn(radioCircleClassName(state), "relative cursor-pointer", touchTarget, !hasTouchRoom && touchReach.mark, state.isDisabled && "cursor-not-allowed", className)
        }
      >
        {(state) =>
          hasLabel ? (
            <>
              <span data-slot="radio-indicator" className={radioCircleClassName(state)}>
                <RadioDot isSelected={state.isSelected} />
              </span>
              {children}
            </>
          ) : (
            <RadioDot isSelected={state.isSelected} />
          )
        }
      </RadioButton>
      {description && hasLabel ? <FieldDescription className={
      // A link in the description stays above the area to press of the option.
      "ps-6 pointer-coarse:[&_:is(a,button)]:relative"}>{description}</FieldDescription> : null}
    </RadioField>
  );
}

/**
 * Radix-compatible name for `Radio` (`<RadioGroupItem value id />`
 * with your own `<label htmlFor>`). Prefer `<Radio value>Label</Radio>`.
 */
export const RadioGroupItem = Radio;
export type RadioGroupItemProps = RadioProps;
