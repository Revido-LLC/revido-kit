"use client";

import { Minus, Plus } from "lucide-react";
import { useMemo, type HTMLAttributes, type ReactNode, type Ref } from "react";
import {
  Button as AriaButton,
  Group,
  Input,
  NumberField as AriaNumberField,
  type NumberFieldProps as AriaNumberFieldProps,
  useLocale,
} from "react-aria-components";
import { cn } from "../../lib/cn";
import { controlAffordanceVariants, type ControlShape, type ControlVariant } from "../../lib/control-styles";
import {
  FieldAdornment,
  FieldHelp,
  FieldLabel,
  fieldControlVariants,
  fieldInputClassName,
  fieldStyles,
  type FieldChromeProps,
  type FieldSize,
} from "../field/field";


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
  /** Visual treatment for the number field; choose the variant that matches its context and emphasis. */
  variant?: ControlVariant;
  /** Corner radius of the frame, same names as Button `shape`. `control` (default, 6px) suits forms; `pill` matches SegmentedControl, FilterButton and Button in a toolbar. */
  shape?: ControlShape;
  /** Show − / + buttons. Off by default; arrow keys and the wheel still step. */
  showStepper?: boolean;
  /** Placeholder shown while empty. */
  placeholder?: string;
  /** Right-align the number (amount columns). */
  align?: "start" | "end";
  /** Quiet unit inside the start edge of the field, such as `€` or `EUR`. The number stays aligned by `align`. */
  startAdornment?: ReactNode;
  /** Quiet unit inside the end edge of the field, such as `EUR`, `%` or `kg`. Sits before the stepper. */
  endAdornment?: ReactNode;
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
  variant = "default",
  shape = "control",
  showStepper = false,
  placeholder,
  align = "start",
  startAdornment,
  endAdornment,
  label,
  description,
  errorMessage,
  inputMode,
  ...props
}: NumberFieldProps) {
  const { locale } = useLocale();
  const stepButtonClassName = cn(controlAffordanceVariants({ shape }), "pressed:bg-background-active");
  const keyboard = useMemo(
    () => inputMode ?? defaultInputMode(locale, props.formatOptions, props.minValue),
    [inputMode, locale, props.formatOptions, props.minValue],
  );
  return (
    <AriaNumberField {...props} ref={ref} data-slot="number-field" className={cn(fieldStyles.root, className)}>
      {label ? <FieldLabel>{label}</FieldLabel> : null}
      <Group className={cn(fieldControlVariants({ size, variant, shape }), showStepper && "pe-1", controlClassName)}>
        {startAdornment != null ? <FieldAdornment>{startAdornment}</FieldAdornment> : null}
        <Input
          placeholder={placeholder}
          inputMode={keyboard}
          className={cn(fieldInputClassName, "tabular-nums", align === "end" && "text-end")}
        />
        {endAdornment != null ? <FieldAdornment>{endAdornment}</FieldAdornment> : null}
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
