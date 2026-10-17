"use client";

import { useContext, useId, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { Button } from "../button/button";
import { Switch } from "../switch/switch";
import { Tooltip } from "../tooltip/tooltip";
import { PropertyControlContext } from "./property-field";

export interface PropertyToggleProps {
  label: string;
  /** Decorative property icon; stays visible in both pressed states. */
  icon?: ReactNode;
  isSelected: boolean;
  onChange: (selected: boolean) => void;
  isDisabled?: boolean;
  disabledReason?: string;
  /** Bordered chip, or a Switch rail value; inferred inside PropertyField. */
  layout?: "chip" | "field";
}

/**
 * A bordered 28px pressed-pill toggle for an immediate record property such as Billable.
 * Inside PropertyField it becomes a Switch aligned with other rail values.
 * Disabled toggles with a reason remain focusable to explain the restriction.
 * Use Checkbox for form submission and Switch for standalone settings.
 */
export function PropertyToggle({ label, icon, isSelected, onChange, isDisabled = false, disabledReason, layout: layoutProp }: PropertyToggleProps) {
  const controlId = useContext(PropertyControlContext);
  const reasonId = useId();
  const layout = layoutProp ?? (controlId ? "field" : "chip");
  if (layout === "field") return <span data-slot="property-toggle" data-layout="field" className="inline-flex h-control-compact items-center px-2">
    <Switch id={controlId} aria-label={label} isSelected={isSelected} isDisabled={isDisabled && !disabledReason} isReadOnly={isDisabled && !!disabledReason} className={isDisabled ? "opacity-50 cursor-not-allowed" : undefined} aria-describedby={isDisabled && disabledReason ? reasonId : undefined} onChange={(next) => { if (!isDisabled) onChange(next); }} />
    {isDisabled && disabledReason ? <span id={reasonId} className="sr-only">{disabledReason}</span> : null}
  </span>;
  const toggle = (
    <Button
      id={controlId}
      variant="secondary"
      size="sm"
      aria-pressed={isSelected}
      aria-disabled={isDisabled || undefined}
      aria-describedby={isDisabled && disabledReason ? reasonId : undefined}
      disabled={isDisabled && !disabledReason}
      onPress={() => { if (!isDisabled) onChange(!isSelected); }}
      className={cn(
        "h-control-compact border border-input px-2 text-xs leading-4 font-normal hover:border-border-strong hover:bg-background-hover pressed:bg-background-active aria-disabled:pointer-events-auto aria-disabled:cursor-not-allowed",
        isSelected && "bg-background-active",
        isDisabled && "opacity-50",
        // Hover reaches the reason tooltip, but the toggle keeps its resting border and fill.
        isDisabled && disabledReason && cn("aria-disabled:hover:border-input", isSelected ? "aria-disabled:hover:bg-background-active" : "aria-disabled:hover:bg-secondary"),
      )}
    >
      {icon ? <span aria-hidden className="flex size-4 shrink-0 items-center justify-center [&_svg]:size-4">{icon}</span> : null}{label}
    </Button>
  );

  return (
    <span data-slot="property-toggle" data-layout="chip" className="inline-flex min-w-0">
      {isDisabled && disabledReason ? <Tooltip content={disabledReason}>{toggle}</Tooltip> : toggle}
      {isDisabled && disabledReason ? <span id={reasonId} className="sr-only">{disabledReason}</span> : null}
    </span>
  );
}
