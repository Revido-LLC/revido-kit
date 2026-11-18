"use client";

import { useContext, useId, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { railValueInset } from "../../lib/rail-value";
import { controlVariants, type ControlSize, type ControlVariant } from "../../lib/control-styles";
import { Button } from "../button/button";
import { Switch } from "../switch/switch";
import { PropertyControlContext, PropertyRailContext } from "./property-field";

export interface PropertyToggleProps {
  /** Accessible name for the property toggle; provide it when the control needs a clear label. */
  label: string;
  /** Decorative property icon; stays visible in both pressed states. */
  icon?: ReactNode;
  /** Controlled selected for the property toggle; provide it when the application owns this state. */
  isSelected: boolean;
  /** Receive changes from the property toggle; use it to update controlled application state. */
  onChange: (selected: boolean) => void;
  /** Disable interaction with the property toggle; use it when the action is unavailable. */
  isDisabled?: boolean;
  /** Explain why the property toggle cannot be used; provide it when disabling an available-looking action. */
  disabledReason?: string;
  /** Bordered chip, or a Switch rail value; inferred inside PropertyField. */
  layout?: "chip" | "field";
  /** Control size for the property toggle; choose a compact size in dense layouts or a larger size for touch targets. */
  size?: ControlSize;
  /** Visual treatment for the property toggle; choose the variant that matches its context and emphasis. */
  variant?: ControlVariant;
}

/**
 * A bordered 28px pressed-pill toggle for an immediate record property such as Billable.
 * Inside PropertyField it becomes a Switch aligned with other rail values.
 * Disabled toggles with a reason remain focusable to explain the restriction.
 * Use Checkbox for form submission and Switch for standalone settings.
 */
export function PropertyToggle({ label, icon, isSelected, onChange, isDisabled = false, disabledReason, layout: layoutProp, size = "sm", variant = "default" }: PropertyToggleProps) {
  const controlId = useContext(PropertyControlContext);
  const inRail = useContext(PropertyRailContext);
  const reasonId = useId();
  const layout = layoutProp ?? (controlId ? "field" : "chip");
  if (layout === "field") return <span data-slot="property-toggle" data-layout="field" className={cn("inline-flex items-center", !inRail && railValueInset)}>
    <Switch id={controlId} aria-label={label} size={size} isSelected={isSelected} isDisabled={isDisabled && !disabledReason} isReadOnly={isDisabled && !!disabledReason} className={isDisabled ? "opacity-50 cursor-not-allowed" : undefined} aria-describedby={isDisabled && disabledReason ? reasonId : undefined} onChange={(next) => { if (!isDisabled) onChange(next); }} />
    {isDisabled && disabledReason ? <span id={reasonId} className="sr-only">{disabledReason}</span> : null}
  </span>;
  // The chip is a Button: `disabled` + `disabledReason` give it Button's contract (focusable, aria-disabled,
  // no presses or pressed state, the reason in a tooltip and in aria-describedby).
  const explained = isDisabled && Boolean(disabledReason);
  return (
    <span data-slot="property-toggle" data-layout="chip" className="inline-flex min-w-0">
      <Button
        id={controlId}
        variant="secondary"
        size={size === "compact" ? "sm" : size}
        aria-pressed={isSelected}
        disabled={isDisabled}
        disabledReason={disabledReason}
        onPress={() => { if (!isDisabled) onChange(!isSelected); }}
        className={cn(
          controlVariants({ size, variant }),
          "leading-4 font-normal pressed:bg-background-active",
          isSelected && "bg-background-active",
          isDisabled && "opacity-50",
          // Button keeps the resting fill on hover; the chip's border rests too.
          explained && "aria-disabled:hover:border-input",
        )}
      >
        {icon ? <span aria-hidden className="flex size-(--size-step-4) shrink-0 items-center justify-center [&_svg]:size-(--size-step-4)">{icon}</span> : null}{label}
      </Button>
    </span>
  );
}
