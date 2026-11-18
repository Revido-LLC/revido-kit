"use client";

import { useContext } from "react";
import { I18nProvider } from "react-aria-components";
import { cn } from "../../lib/cn";
import type { ControlSize, ControlVariant } from "../../lib/control-styles";
import { NumberField } from "../number-field/number-field";
import { PropertyControlContext } from "./property-field";

export interface PropertyNumberProps {
  /** Accessible name for the property number; provide it when the control needs a clear label. */
  label: string;
  /** Controlled value displayed by the property number; provide it when the application owns the current value. */
  value: number | null;
  /** Receive changes from the property number; use it to update controlled application state. */
  onChange: (value: number | null) => void;
  /** Unit or symbol after the number in property number; provide it when values have a unit. */
  suffix?: string;
  /** Lower allowed value for property number; set it when the domain has a minimum. */
  min?: number;
  /** Upper allowed value for property number; set it when the domain has a maximum. */
  max?: number;
  /** Increment used by property number controls; set it to match the value precision. */
  step?: number;
  /** Disable interaction with the property number; use it when the action is unavailable. */
  isDisabled?: boolean;
  /** Control size for the property number; choose a compact size in dense layouts or a larger size for touch targets. */
  size?: ControlSize;
  /** Visual treatment for the property number; choose the variant that matches its context and emphasis. */
  variant?: ControlVariant;
  /** Defaults to the locale supplied by KitProvider. */
  locale?: string;
}

/**
 * Compact localized number for a record's estimate, hours or quantity.
 * Supports decimal commas, bounds and keyboard stepping through NumberField;
 * clearing the input returns null. Use text input for IDs and phone numbers.
 */
export function PropertyNumber({ label, value, onChange, suffix, min, max, step, isDisabled, size = "sm", variant, locale }: PropertyNumberProps) {
  const controlId = useContext(PropertyControlContext);
  const field = (
    <div data-slot="property-number" className="relative min-w-0">
      <NumberField
        id={controlId}
        aria-label={label}
        value={value ?? NaN}
        onChange={(number) => onChange(Number.isNaN(number) ? null : number)}
        minValue={min}
        maxValue={max}
        step={step}
        isDisabled={isDisabled}
        size={size}
        variant={variant ?? (controlId ? "ghost" : "default")}
        controlClassName={cn(suffix && "pe-8")}
      />
      {suffix ? <span aria-hidden className={
        // position-exception: unit suffix overlays the input without taking focus
        "pointer-events-none absolute inset-y-0 end-2 flex items-center text-2xs text-foreground-tertiary"
      }>{suffix}</span> : null}
    </div>
  );
  return locale ? <I18nProvider locale={locale}>{field}</I18nProvider> : field;
}
