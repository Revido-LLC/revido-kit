"use client";

import { useState, type ReactNode, type Ref } from "react";
import { SwitchButton, SwitchField, type SwitchFieldProps, type SwitchRenderProps } from "react-aria-components";
import { cn } from "../../lib/cn";
import { FieldDescription, splitDataAttributes } from "../field/field";

/** Classes for the 32×18 pill track, computed from React Aria's render state. */
export function switchTrackClassName({
  isSelected,
  isHovered,
  isFocusVisible,
  isDisabled,
}: Pick<SwitchRenderProps, "isSelected" | "isHovered" | "isFocusVisible" | "isDisabled">) {
  return cn(
    "inline-flex h-4.5 w-8 shrink-0 items-center rounded-pill p-0.5",
    "transition-[background-color,box-shadow] duration-(--duration-fast) ease-standard",
    isSelected ? (isHovered ? "bg-primary-hover" : "bg-primary") : isHovered ? "bg-foreground-quaternary" : "bg-border-strong",
    isFocusVisible && "ring-3 ring-ring/35",
    isDisabled && "opacity-50",
  );
}

function SwitchThumb({ isSelected }: Pick<SwitchRenderProps, "isSelected">) {
  return (
    <span
      data-slot="switch-thumb"
      data-state={isSelected ? "checked" : "unchecked"}
      className={cn(
        "pointer-events-none block size-3.5 rounded-pill bg-primary-foreground",
        "transition-transform duration-(--duration-fast) ease-standard motion-reduce:transition-none",
        isSelected ? "translate-x-3.5" : "translate-x-0",
      )}
    />
  );
}

export interface SwitchProps
  extends Omit<SwitchFieldProps, "className" | "children" | "style" | "isSelected" | "defaultSelected" | "onChange" | "onClick"> {
  ref?: Ref<HTMLLabelElement>;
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
 * Accepts the Radix props the ERP used (`checked`, `defaultChecked`,
 * `onCheckedChange`, `disabled`) so `components/ui/switch` can re-export it,
 * and exposes `data-state="checked|unchecked"` on the root.
 */
export function Switch({
  ref,
  className,
  children,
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
        if (controlledValue === undefined) setUncontrolled(next);
        onChange?.(next);
        onCheckedChange?.(next);
      }}
      // Labelled fields must generate a box so parent `gap` / sibling spacing
      // applies. Bare switches stay `contents` so the track is the flex/grid item.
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
                "relative inline-flex w-fit cursor-pointer items-center gap-2 text-body text-foreground",
                state.isDisabled && "cursor-not-allowed text-foreground-tertiary",
                className,
              )
            : cn(switchTrackClassName(state), "relative cursor-pointer", state.isDisabled && "cursor-not-allowed", className)
        }
      >
        {(state) =>
          hasLabel ? (
            <>
              <span data-slot="switch-track" className={switchTrackClassName(state)}>
                <SwitchThumb isSelected={state.isSelected} />
              </span>
              {children}
            </>
          ) : (
            <SwitchThumb isSelected={state.isSelected} />
          )
        }
      </SwitchButton>
      {description && hasLabel ? <FieldDescription className="pl-10">{description}</FieldDescription> : null}
    </SwitchField>
  );
}
