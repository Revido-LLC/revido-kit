"use client";

import { useContext } from "react";
import { I18nProvider } from "react-aria-components";
import { cn } from "../../lib/cn";
import type { ControlSize, ControlVariant } from "../../lib/control-styles";
import { NumberField } from "../number-field/number-field";
import { PropertyControlContext } from "./property-field";

export interface PropertyNumberProps {
  label: string;
  value: number | null;
  onChange: (value: number | null) => void;
  suffix?: string;
  min?: number;
  max?: number;
  step?: number;
  isDisabled?: boolean;
  size?: ControlSize;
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
