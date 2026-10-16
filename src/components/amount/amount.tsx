"use client";

import type { HTMLAttributes, ReactNode, Ref } from "react";
import { useLocale } from "react-aria";
import { cn } from "../../lib/cn";

/** Semantic text treatments for a formatted number. */
export type AmountTone = "default" | "secondary" | "primary" | "success" | "warning" | "danger" | "sign";

/** Intl options supported by Amount; unit style uses Intl's sanctioned units. */
export type AmountFormat = Pick<Intl.NumberFormatOptions,
  "style" | "currency" | "currencyDisplay" | "unit" | "unitDisplay" |
  "minimumFractionDigits" | "maximumFractionDigits" | "notation" | "compactDisplay">;

/** Props for Amount. */
export interface AmountProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  ref?: Ref<HTMLSpanElement>;
  /** Major units by default. Null and undefined render fallback. Must be finite. */
  value: number | null | undefined;
  /** Intl formatting options. Decimal values default to two fraction digits. */
  format?: AmountFormat;
  /** Treat value as an integer in currency minor units; requires currency style. */
  minorUnits?: boolean;
  /** Controls whether plus and minus signs are shown. */
  signDisplay?: "auto" | "exceptZero" | "always" | "never";
  /** Text colour; sign derives success, danger or secondary from the displayed sign. */
  tone?: AmountTone;
  /** Quiet suffix for units Intl cannot name, such as "pts". */
  unit?: string;
  /** Visible fallback for null or undefined values. */
  fallback?: ReactNode;
  /** Spoken replacement for the visible amount. */
  accessibleLabel?: string;
  /** BCP 47 locale override; defaults to KitProvider locale. */
  locale?: string;
}

const toneClasses: Record<Exclude<AmountTone, "sign">, string> = {
  default: "text-foreground",
  secondary: "text-foreground-secondary",
  primary: "text-primary-text",
  success: "text-success",
  warning: "text-warning",
  danger: "text-destructive",
};

interface FormatOptions {
  locale?: string;
  format?: AmountFormat;
  minorUnits?: boolean;
  signDisplay?: AmountProps["signDisplay"];
}

function numberFormatOptions(format: AmountFormat | undefined, signDisplay: AmountProps["signDisplay"]): Intl.NumberFormatOptions {
  const options: Intl.NumberFormatOptions = { ...format, signDisplay: signDisplay ?? "auto" };
  // Preserve Intl's currency-specific fraction defaults (e.g. JPY=0, KWD=3).
  if (!format || (format.style !== "currency" && format.maximumFractionDigits === undefined)) {
    // Never default the maximum below a caller-supplied minimum (Intl throws RangeError).
    options.maximumFractionDigits = format?.maximumFractionDigits ?? Math.max(2, format?.minimumFractionDigits ?? 0);
  }
  return options;
}

function prepareValue(value: number, locale: string | undefined, format: AmountFormat | undefined, minorUnits: boolean): number {
  if (!Number.isFinite(value)) throw new RangeError("Amount value must be finite");
  if (!minorUnits) return Object.is(value, -0) ? 0 : value;
  if (format?.style !== "currency" || !format.currency) {
    throw new RangeError("minorUnits requires format.style='currency' and a currency");
  }
  if (!Number.isInteger(value)) throw new RangeError("minorUnits value must be an integer");
  const digits = new Intl.NumberFormat(locale, { style: "currency", currency: format.currency }).resolvedOptions().maximumFractionDigits ?? 2;
  return value / 10 ** digits;
}

function digitValueMap(locale: string): Map<string, string> {
  const formatter = new Intl.NumberFormat(locale, { useGrouping: false, maximumFractionDigits: 0 });
  const digits = new Map<string, string>();
  for (let value = 0; value <= 9; value += 1) {
    const integer = formatter.formatToParts(value).find((part) => part.type === "integer")?.value;
    if (integer) digits.set(integer, String(value));
  }
  return digits;
}

function isRoundedZero(parts: Intl.NumberFormatPart[], locale: string): boolean {
  const digitMap = digitValueMap(locale);
  const digits = parts.filter((part) => part.type === "integer" || part.type === "fraction");
  return digits.length === 0 || digits.every((part) => [...part.value].every((digit) => (digitMap.get(digit) ?? digit) === "0"));
}

function formatParts(value: number, options: FormatOptions = {}): { text: string; sign: "positive" | "negative" | "zero" } {
  const locale = options.locale;
  const prepared = prepareValue(value, locale, options.format, options.minorUnits ?? false);
  const normalized = Object.is(prepared, -0) ? 0 : prepared;
  const formatter = new Intl.NumberFormat(locale, numberFormatOptions(options.format, options.signDisplay));
  let parts = formatter.formatToParts(normalized);
  const roundedZero = isRoundedZero(parts, formatter.resolvedOptions().locale);
  if (roundedZero && normalized < 0) parts = formatter.formatToParts(0);
  const sign = roundedZero ? "zero" : normalized < 0 ? "negative" : "positive";
  return {
    text: parts.map((part) => part.type === "minusSign" ? "−" : part.value).join(""),
    sign,
  };
}

/** Format a finite number outside React with the same rules as Amount. */
export function formatAmount(value: number, options: FormatOptions = {}): string {
  return formatParts(value, options).text;
}

/** Create a formatter that follows the locale provided by KitProvider. */
export function useAmountFormatter(options: Omit<FormatOptions, "locale"> = {}): (value: number) => string {
  const { locale } = useLocale();
  return (value) => formatAmount(value, { ...options, locale });
}

/**
 * A tabular, locale-aware number display for quantities, money and signed changes.
 * Use in table cells, stats and summaries; use NumberField to edit a value.
 */
export function Amount({
  value,
  format,
  minorUnits = false,
  signDisplay = "auto",
  tone = "default",
  unit,
  fallback = "—",
  accessibleLabel,
  locale: localeOverride,
  className,
  ref,
  ...props
}: AmountProps) {
  const { locale: providerLocale } = useLocale();
  const locale = localeOverride ?? providerLocale;
  if (value == null) {
    return (
      <span ref={ref} data-slot="amount" data-sign="none" data-tone={tone} className={cn("tabular-nums whitespace-nowrap", className)} {...props}>
        <span aria-hidden="true">{fallback}</span>
        <span className="sr-only">Not available</span>
      </span>
    );
  }

  const { text, sign } = formatParts(value, { locale, format, minorUnits, signDisplay });
  const resolvedTone = tone === "sign"
    ? sign === "positive" ? "text-success" : sign === "negative" ? "text-destructive" : "text-foreground-secondary"
    : toneClasses[tone];
  return (
    <span
      ref={ref}
      data-slot="amount"
      data-sign={sign}
      data-tone={tone}
      className={cn("tabular-nums whitespace-nowrap", resolvedTone, className)}
      {...props}
    >
      <span aria-hidden={accessibleLabel ? "true" : undefined}>
        {text}
        {unit ? <><span aria-hidden="true"> </span><span data-slot="amount-unit" className="text-foreground-tertiary">{unit}</span></> : null}
      </span>
      {accessibleLabel ? <span className="sr-only">{accessibleLabel}</span> : null}
    </span>
  );
}
