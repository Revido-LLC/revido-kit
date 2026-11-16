"use client";

import { Minus, Plus } from "lucide-react";
import { useMemo, type HTMLAttributes, type Ref } from "react";
import {
  Button as AriaButton,
  Group,
  Input,
  NumberField as AriaNumberField,
  type NumberFieldProps as AriaNumberFieldProps,
  useLocale,
} from "react-aria-components";
import { cn } from "../../lib/cn";
import {
  FieldHelp,
  FieldLabel,
  fieldControlVariants,
  fieldInputClassName,
  fieldStyles,
  type FieldChromeProps,
  type FieldSize,
} from "../field/field";

const stepButtonClassName = cn(
  "inline-flex size-(--size-step-5) shrink-0 cursor-pointer items-center justify-center rounded-sm text-foreground-tertiary outline-none",
  "hover:bg-background-hover hover:text-foreground pressed:bg-background-active",
  "focus-visible:ring-3 focus-visible:ring-ring/35 disabled:cursor-not-allowed disabled:opacity-40 [&_svg]:size-(--size-step-3-5)",
);

export interface NumberFieldProps extends Omit<AriaNumberFieldProps, "className" | "children" | "style">, FieldChromeProps {
  /**
   * Software keyboard on touch devices. Default: `decimal` when the format allows
   * fractions, else `numeric` — chosen from the format, never the device, so the
   * server and the browser render the same attribute (React Aria's device-based
   * choice breaks hydration on phones and then sticks).
   */
  inputMode?: HTMLAttributes<HTMLInputElement>["inputMode"];
  ref?: Ref<HTMLDivElement>;
  /** Classes for the root (label + control + help). */
  className?: string;
  /** Classes for the bordered control. */
  controlClassName?: string;
  /** `md` 32px (default) or `compact` 28px for tables and toolbars. */
  size?: FieldSize;
  /** Show − / + buttons. Off by default; arrow keys and the wheel still step. */
  showStepper?: boolean;
  /** Placeholder shown while empty. */
  placeholder?: string;
  /** Right-align the number (amount columns). */
  align?: "start" | "end";
}

/**
 * A localized number input for money, quantities, hours and percentages.
 * Formats with `Intl.NumberFormat` options (`formatOptions`), parses what the
 * user types in their locale (`1.234,50` in nl-NL), clamps to `minValue` /
 * `maxValue`, and steps with ↑/↓ (Shift for ×10 via `step`). Tabular numerals.
 *
 * Use for any numeric value a person types: `{ style: "currency", currency: "EUR" }`
 * for money, `{ style: "percent" }` for rates. Not for IDs, phone numbers or
 * codes (use a text input) and not for rough values (use Slider).
 * Replaces the ERP's FormattedNumberInput.
 */
export function NumberField({
  ref,
  className,
  controlClassName,
  size = "md",
  showStepper = false,
  placeholder,
  align = "start",
  label,
  description,
  errorMessage,
  inputMode,
  ...props
}: NumberFieldProps) {
  const { locale } = useLocale();
  const keyboard = useMemo(
    () => inputMode ?? defaultInputMode(locale, props.formatOptions, props.minValue),
    [inputMode, locale, props.formatOptions, props.minValue],
  );
  return (
    <AriaNumberField {...props} ref={ref} data-slot="number-field" className={cn(fieldStyles.root, className)}>
      {label ? <FieldLabel>{label}</FieldLabel> : null}
      <Group className={cn(fieldControlVariants({ size }), showStepper && "pe-1", controlClassName)}>
        <Input
          placeholder={placeholder}
          inputMode={keyboard}
          className={cn(fieldInputClassName, "tabular-nums", align === "end" && "text-end")}
        />
        {showStepper ? (
          <span className="flex shrink-0 items-center gap-0.5">
            <AriaButton slot="decrement" className={stepButtonClassName}>
              <Minus aria-hidden />
            </AriaButton>
            <AriaButton slot="increment" className={stepButtonClassName}>
              <Plus aria-hidden />
            </AriaButton>
          </span>
        ) : null}
      </Group>
      <FieldHelp description={description} errorMessage={errorMessage} />
    </AriaNumberField>
  );
}

/** `decimal` when the number format allows fractions, else `numeric`. */
function defaultInputMode(locale: string, formatOptions?: Intl.NumberFormatOptions, minValue?: number): "decimal" | "numeric" | "text" {
  // Phone decimal/numeric keypads have no minus key: a field that explicitly allows
  // negatives gets the full keyboard. Fields without a minValue keep the keypad.
  if (minValue !== undefined && minValue < 0) return "text";
  const fractions = new Intl.NumberFormat(locale, formatOptions).resolvedOptions().maximumFractionDigits ?? 0;
  return fractions > 0 ? "decimal" : "numeric";
}
