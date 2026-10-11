"use client";

import { useContext, useId } from "react";
import { cn } from "../../lib/cn";
import { Button } from "../button/button";
import { Tooltip } from "../tooltip/tooltip";
import { PropertyControlContext } from "./property-field";

export interface PropertyToggleProps {
  label: string;
  isSelected: boolean;
  onChange: (selected: boolean) => void;
  isDisabled?: boolean;
  disabledReason?: string;
}

/**
 * A pressed-pill toggle for an immediate record property such as Billable.
 * Disabled toggles with a reason remain focusable to explain the restriction.
 * Use Checkbox for form submission and Switch for standalone settings.
 */
export function PropertyToggle({ label, isSelected, onChange, isDisabled = false, disabledReason }: PropertyToggleProps) {
  const controlId = useContext(PropertyControlContext);
  const reasonId = useId();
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
        "px-2 font-normal hover:ring-1 hover:ring-border aria-disabled:pointer-events-auto aria-disabled:cursor-not-allowed",
        isSelected && "bg-primary-subtle text-primary-text hover:bg-primary-subtle",
      )}
    >
      {label}
    </Button>
  );

  return (
    <span data-slot="property-toggle" className="inline-flex min-w-0">
      {isDisabled && disabledReason ? <Tooltip content={disabledReason}>{toggle}</Tooltip> : toggle}
      {isDisabled && disabledReason ? <span id={reasonId} className="sr-only">{disabledReason}</span> : null}
    </span>
  );
}
