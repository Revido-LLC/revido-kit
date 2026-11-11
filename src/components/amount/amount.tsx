"use client";

import { useKitMessages } from "../../providers/kit-messages";

import { useMemo, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { useLocale } from "react-aria";
import { cn } from "../../lib/cn";
import { formatAmount, formatAmountParts, type AmountFormat, type AmountFormatOptions } from "./format-amount";

/** Semantic text treatments for a formatted number. */
export type AmountTone = "default" | "secondary" | "primary" | "success" | "warning" | "danger" | "sign";

/** Props for Amount. */
export interface AmountProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  ref?: Ref<HTMLSpanElement>;
  /** Major units by default. Null and undefined render fallback. Must be finite. */
  value: number | null | undefined;
  /** Intl formatting options. Decimal values default to two fraction digits. */
  format?: AmountFormat;
  /** Treat value as an integer in currency minor units (integer cents input); requires currency style. */
  minorUnits?: boolean;
  /** Controls whether plus and minus signs are shown. @default "auto" */
  signDisplay?: AmountFormatOptions["signDisplay"];
  /**
   * Text colour. "sign" follows the value's sign after rounding: success above zero, danger below, secondary for
   * a value that rounds to zero. It does not follow `signDisplay`, so `signDisplay="never"` with `tone="sign"`
   * shows the magnitude and lets colour carry the direction (pair it with `accessibleLabel` for screen readers).
   * @default "default"
   */
  tone?: AmountTone;
  /** Quiet suffix for units Intl cannot name, such as "pts". */
  unit?: string;
  /** Visible fallback for null or undefined values. A non-empty string fallback is also what screen readers hear. @default "—" */
  fallback?: ReactNode;
  /** Spoken text for the default, an empty string or a non-string fallback. Pass a translation for non-English UIs. @default "Not available" */
  fallbackLabel?: string;
  /** Spoken replacement for the visible amount, or for the fallback when the value is empty. */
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

/**
 * Create a formatter that follows the locale provided by KitProvider. The returned function keeps its
 * identity while the locale and option values are unchanged, so it is safe in effect and memo dependencies
 * even when the options object is written inline.
 */
export function useAmountFormatter(options: Omit<AmountFormatOptions, "locale"> = {}): (value: number) => string {
  const { locale } = useLocale();
  const { format, minorUnits, signDisplay } = options;
  // Compare the format by value: callers usually pass a fresh object literal each render.
  const formatKey = JSON.stringify(format ?? null);
  return useMemo(
    () => (value: number) => formatAmount(value, { format, minorUnits, signDisplay, locale }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `format` is compared by value through formatKey.
    [locale, formatKey, minorUnits, signDisplay],
  );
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
  fallback,
  fallbackLabel: fallbackLabelMessageOverride,
  accessibleLabel,
  locale: localeOverride,
  className,
  ref,
  ...props
}: AmountProps) {
  const t = useKitMessages();
  const fallbackLabel = fallbackLabelMessageOverride === undefined ? t("Not available") : fallbackLabelMessageOverride;
  const { locale: providerLocale } = useLocale();
  const locale = localeOverride ?? providerLocale;
  if (value == null) {
    // A caller's non-empty string is read as written; the default dash, blank strings and rich fallbacks are announced by label.
    const readsAsWritten = typeof fallback === "string" && fallback.trim() !== "";
    const spoken = accessibleLabel ?? (readsAsWritten ? undefined : fallbackLabel);
    return (
      <span ref={ref} data-slot="amount" data-sign="none" data-tone={tone} className={cn("tabular-nums whitespace-nowrap", className)} {...props}>
        <span aria-hidden={spoken ? "true" : undefined}>{fallback ?? "—"}</span>
        {spoken ? <span className="sr-only">{spoken}</span> : null}
      </span>
    );
  }

  const { text, sign } = formatAmountParts(value, { locale, format, minorUnits, signDisplay });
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
        {/* A plain text space, so assistive technology reads "92 pts", not "92pts". */}
        {unit ? <>{" "}<span data-slot="amount-unit" className="text-foreground-tertiary">{unit}</span></> : null}
      </span>
      {accessibleLabel ? <span className="sr-only">{accessibleLabel}</span> : null}
    </span>
  );
}
