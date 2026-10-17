// No "use client": server components format numbers with formatAmount too. Keep this module free of
// React and of imports from client modules (amount/format-amount.test.ts walks its imports).
import { createBoundedCache } from "../../lib/bounded-cache";
import { cachedNumberFormat } from "../../lib/intl-formatters";

/** Intl options supported by Amount; unit style uses Intl's sanctioned units. */
export type AmountFormat = Pick<Intl.NumberFormatOptions,
  "style" | "currency" | "currencyDisplay" | "unit" | "unitDisplay" |
  "minimumFractionDigits" | "maximumFractionDigits" | "notation" | "compactDisplay">;

/** Options for `formatAmount` and `useAmountFormatter`; the same rules Amount renders with. */
export interface AmountFormatOptions {
  /** BCP 47 locale; `formatAmount` falls back to the runtime default, `useAmountFormatter` always uses the KitProvider locale. */
  locale?: string;
  /** Intl formatting options. Decimal values default to two fraction digits. */
  format?: AmountFormat;
  /** Treat values as integers in currency minor units (integer cents input); requires currency style. */
  minorUnits?: boolean;
  /** Controls whether plus and minus signs are shown. @default "auto" */
  signDisplay?: "auto" | "exceptZero" | "always" | "never";
}

/** Sign of the value as displayed after rounding; a value that rounds to zero is "zero". */
export type AmountSign = "positive" | "negative" | "zero";

function numberFormatOptions(format: AmountFormat | undefined, signDisplay: AmountFormatOptions["signDisplay"]): Intl.NumberFormatOptions {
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
  const digits = cachedNumberFormat(locale, { style: "currency", currency: format.currency }).resolvedOptions().maximumFractionDigits ?? 2;
  return value / 10 ** digits;
}

// One digit map per resolved locale; the cap only matters for pages cycling through many locales.
const digitMaps = createBoundedCache<Map<string, string>>(16);

function digitValueMap(locale: string): Map<string, string> {
  return digitMaps.get(locale, () => buildDigitValueMap(locale));
}

function buildDigitValueMap(locale: string): Map<string, string> {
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

/**
 * The formatted text and its displayed sign. Internal to Amount; not re-exported from the package.
 * @throws RangeError for a non-finite value, invalid Intl options or invalid minor units.
 */
export function formatAmountParts(value: number, options: AmountFormatOptions = {}): { text: string; sign: AmountSign } {
  const locale = options.locale;
  const prepared = prepareValue(value, locale, options.format, options.minorUnits ?? false);
  const normalized = Object.is(prepared, -0) ? 0 : prepared;
  const formatter = cachedNumberFormat(locale, numberFormatOptions(options.format, options.signDisplay));
  let parts = formatter.formatToParts(normalized);
  const roundedZero = isRoundedZero(parts, formatter.resolvedOptions().locale);
  if (roundedZero && normalized < 0) parts = formatter.formatToParts(0);
  const sign = roundedZero ? "zero" : normalized < 0 ? "negative" : "positive";
  return {
    text: parts.map((part) => part.type === "minusSign" ? "−" : part.value).join(""),
    sign,
  };
}

/**
 * Format a finite number outside React with the same rules as Amount. Server-safe: usable in server
 * components, route handlers and emails.
 * @throws RangeError for a non-finite value, invalid Intl options or invalid minor units.
 */
export function formatAmount(value: number, options: AmountFormatOptions = {}): string {
  return formatAmountParts(value, options).text;
}
