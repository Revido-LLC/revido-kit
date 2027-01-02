"use client";

import { useEffect, useMemo, useRef, useState, type ClipboardEvent, type ReactNode, type Ref, type ReactElement } from "react";
import {
  Input as AriaInput,
  TextField as AriaTextField,
  useLocale,
  type Key,
} from "react-aria-components";
import type { Complete, NeedsHandler, NeedsName } from "../../lib/complete-props";
import { cn } from "../../lib/cn";
import { FieldTouchArea } from "../../lib/field-touch-area";
import { useCountryName, type CountryNames } from "../../lib/country-names";
import { controlInputVariants, type ControlVariant } from "../../lib/control-styles";
import { useIsomorphicLayoutEffect } from "../../lib/use-isomorphic-layout-effect";
import { useKitMessages } from "../../providers/kit-messages";
import { ComboBox } from "../combobox/combobox";
import { FieldDescription, FieldError, FieldLabel, fieldStyles, type FieldSize, type FieldChromeProps } from "../field/field";
import { singleLineStyles } from "../input/input";
import type { OptionSection } from "../option/option";
import {
  formatPhoneInput,
  getPhoneCallingCode,
  getPhoneCountries,
  isPhoneCountryCode,
  parsePhoneNumber,
  type PhoneCountryCode,
} from "./phone-number";

/**
 * An ISO 3166-1 alpha-2 code (`"NL"`). Typed open so the agent manifest stays small; unknown codes are
 * ignored at runtime, and reported countries are always known codes (narrow with `isPhoneCountryCode`).
 */
export type PhoneFieldCountry = PhoneCountryCode | (string & {});

/** Why a PhoneField is invalid; passed to `errorMessage` functions. */
export interface PhoneFieldValidation {
  /** `"required"` (empty), `"invalid"` (not a real number for the country) or `"custom"` (`validate` failed). */
  reason: "required" | "invalid" | "custom";
  /** The E.164 value, or `""`. */
  value: string;
  /** The selected country. */
  country: PhoneFieldCountry;
  /** The message returned by `validate`, for `"custom"`. */
  message?: string;
}

/** What `onChange` reports with every edit. */
export interface PhoneFieldChangeDetails {
  /** The selected country after this edit (a pasted `+44 …` switches it). */
  country: PhoneFieldCountry;
  /** The number is a real number for its country. Always `false` when empty. */
  isValid: boolean;
}

export interface PhoneFieldProps extends Pick<FieldChromeProps, "hideRequiredMark"> {
  ref?: Ref<HTMLDivElement>;
  /** Classes for the root (label + controls + help). */
  className?: string;
  /** Visible label. Without one, pass `aria-label`. */
  label?: ReactNode;
  /** Accessible name of the number input when there is no visible label. */
  "aria-label"?: string;
  /** One short sentence of help under the field. */
  description?: ReactNode;
  /**
   * Error text while invalid. A string replaces every message; a function receives why the field is
   * invalid, so apps can translate `"required"` and `"invalid"` separately. Defaults come from the Kit
   * catalog: `Enter a phone number.` and `Enter a valid phone number.`
   */
  errorMessage?: string | ((validation: PhoneFieldValidation) => ReactNode);
  /** The E.164 value (controlled), e.g. `"+31612345678"`; `""` when empty. */
  value?: string;
  /** The initial E.164 value (uncontrolled). */
  defaultValue?: string;
  /** Called with the E.164 value (`""` when empty) on every edit, plus the country and validity. */
  onChange?: (value: string, details: PhoneFieldChangeDetails) => void;
  /** Country selected while the value doesn't name one (ISO 3166-1 alpha-2). @default "NL" */
  defaultCountry?: PhoneFieldCountry;
  /** Restrict the country list to these codes, in this order. Defaults to every country, by localized name. */
  countries?: readonly PhoneFieldCountry[];
  /** Countries pinned above the rest of the list, in this order. */
  preferredCountries?: readonly PhoneFieldCountry[];
  /**
   * Country names for the list, its search and the picker's accessible name: a record by ISO code (`{ AL: "Shqipëri" }`)
   * or a function. Needed for a language the browser has no names for; countries left out keep the browser's name.
   * Keep the object or function stable between renders.
   */
  countryNames?: CountryNames;
  /** Called when the country changes, by the picker or by a pasted international number. */
  onCountryChange?: (country: PhoneFieldCountry) => void;
  /**
   * Extra rule on top of the built-in check, run on the E.164 value of a real number.
   * Return an error message to fail, or `true`/`null`/`undefined` to pass.
   */
  validate?: (value: string, details: PhoneFieldChangeDetails) => string | true | null | undefined;
  /** Marks the field required; an empty field shows the required error after it is left or its form is submitted. */
  isRequired?: boolean;
  /** Disables the country picker and the number input. */
  isDisabled?: boolean;
  /** Shows the value without allowing edits. */
  isReadOnly?: boolean;
  /** Forces the invalid state (server errors). Otherwise the field validates itself when it is left or its form is submitted, never mid-typing. */
  isInvalid?: boolean;
  /** Form field name; the form receives the E.164 value, not the formatted text. */
  name?: string;
  /** Hint shown in the number input while it is empty, e.g. `"06 12345678"`. */
  placeholder?: string;
  /** Moves focus to the number input on mount. */
  autoFocus?: boolean;
  /** Called when the number input loses focus. */
  onBlur?: () => void;
  /** Control height on the shared scale: `sm` 28px, `md` 32px (default), `lg` 40px. On touch screens the text of `lg` is 16px, so iPhones do not zoom in. */
  size?: Exclude<FieldSize, "compact">;
  /** Visual treatment for both controls; choose the variant that matches its context and emphasis. */
  variant?: ControlVariant;
}

/** Flag, the longest dialling code (`+998`) in the size's own text, and the chevron. Measured in `e2e/field-parts.spec.ts`. */
const PICKER_WIDTH = { sm: "w-(--size-step-24) pointer-coarse:w-(--size-step-30)", md: "w-(--size-step-28) pointer-coarse:w-(--size-step-30)", lg: "w-(--size-step-30)" } as const;

const digitCount = (text: string) => text.replace(/\D/g, "").length;
/** Caret index just after the `digits`-th digit (or after a leading `+` when no digit precedes it). */
function caretAfterDigits(text: string, digits: number): number {
  if (digits === 0) return text.startsWith("+") ? 1 : 0;
  let seen = 0;
  for (let index = 0; index < text.length; index += 1) {
    if (/\d/.test(text[index]!)) seen += 1;
    if (seen === digits) return index + 1;
  }
  return text.length;
}

interface FieldState {
  country: PhoneCountryCode;
  text: string;
  value: string;
  isValid: boolean;
}

/** Display state for an E.164 value: national format when it belongs to `country`'s dialling code. */
function stateFromValue(value: string | undefined, country: PhoneCountryCode, allowed: (code: PhoneCountryCode) => boolean): FieldState {
  const parsed = value ? parsePhoneNumber(value, country) : null;
  if (!parsed) return { country, text: value ?? "", value: value ?? "", isValid: false };
  const own = parsed.country && allowed(parsed.country) ? parsed.country : country;
  const national = getPhoneCallingCode(own) === parsed.countryCallingCode;
  return { country: own, text: national ? formatPhoneInput(parsed.national, own).text : parsed.international, value: parsed.e164, isValid: parsed.isValid && (!parsed.country || allowed(parsed.country)) };
}

/**
 * A phone number field: a searchable dialling code picker (`+31`; the list adds country names) then the
 * national number input, formatted as you type (`06 12345678` in NL). Pasting `+44 20 7946 0958` or
 * `0031 6 …` switches the country. The value is E.164 (`+31612345678`) or `""`, and the field shows
 * an error after it is left (or its form is submitted) when the number isn't a real number for the country (libphonenumber
 * full metadata). Validate on the server with `isValidPhoneNumber` from `@revido/kit/phone`.
 *
 * Use for any phone number a person enters. Not for short codes, extensions or free-form contact
 * notes (TextField).
 */
export function PhoneField<P extends PhoneFieldProps>(props: Complete<P, PhoneFieldProps, NeedsName<P> & NeedsHandler<P, "value", "onChange", "defaultValue">>): ReactElement | null;
export function PhoneField({
  ref,
  className,
  label,
  hideRequiredMark,
  "aria-label": ariaLabel,
  description,
  errorMessage,
  value,
  defaultValue,
  onChange,
  defaultCountry = "NL",
  countries,
  preferredCountries,
  countryNames,
  onCountryChange,
  validate,
  isRequired,
  isDisabled,
  isReadOnly,
  isInvalid,
  name,
  placeholder,
  autoFocus,
  onBlur,
  size = "md",
  variant = "default",
}: PhoneFieldProps) {
  const t = useKitMessages();
  const { locale } = useLocale();
  const allowedList = useMemo(() => (countries ?? getPhoneCountries()).filter(isPhoneCountryCode), [countries]);
  const allowed = useMemo(() => {
    const set = new Set<string>(allowedList);
    return (code: PhoneCountryCode) => set.has(code);
  }, [allowedList]);
  const initialCountry: PhoneCountryCode = isPhoneCountryCode(defaultCountry) && allowed(defaultCountry) ? defaultCountry : allowedList[0] ?? "NL";

  const [state, setState] = useState<FieldState>(() => stateFromValue(value ?? defaultValue, initialCountry, allowed));
  // Like other Kit fields, errors appear when the person leaves the field or submits the form, never mid-typing.
  const [validating, setValidating] = useState(false);
  // Controlled: re-derive the display when the parent sends a value this field didn't emit.
  const [syncedValue, setSyncedValue] = useState(value);
  if (value !== undefined && value !== syncedValue) {
    setSyncedValue(value);
    if (value !== state.value) setState(stateFromValue(value, state.country, allowed));
  }

  const inputRef = useRef<HTMLInputElement>(null);
  const pendingCaret = useRef<number | null>(null);
  const pasted = useRef(false);
  const selectingPicker = useRef(false);
  useIsomorphicLayoutEffect(() => {
    if (pendingCaret.current === null || !inputRef.current || document.activeElement !== inputRef.current) return;
    const caret = caretAfterDigits(state.text, pendingCaret.current);
    inputRef.current.setSelectionRange(caret, caret);
    pendingCaret.current = null;
  });

  const commit = (next: FieldState) => {
    setValidating(false);
    setState(next);
    if (next.country !== state.country) onCountryChange?.(next.country);
    if (next.value !== state.value || next.country !== state.country) {
      if (value !== undefined) setSyncedValue(next.value);
      onChange?.(next.value, { country: next.country, isValid: next.isValid });
    }
  };

  const handleInput = (raw: string) => {
    const previous = state.text;
    const input = inputRef.current;
    let text = raw;
    let caretDigits = input && input.selectionStart !== null ? digitCount(raw.slice(0, input.selectionStart)) : digitCount(raw);
    // Deleting a formatting space would be re-added by the formatter: delete the digit before it instead.
    if (raw.length < previous.length && raw.replace(/\D/g, "") === previous.replace(/\D/g, "") && caretDigits > 0) {
      const at = caretAfterDigits(raw, caretDigits);
      text = raw.slice(0, at - 1) + raw.slice(at);
      caretDigits -= 1;
    }
    const formatted = formatPhoneInput(text, state.country);
    const detected = formatted.country && allowed(formatted.country) ? formatted.country : undefined;
    // A number from a country outside `countries` is never valid here.
    const isValid = formatted.isValid && (!formatted.country || Boolean(detected));
    let next: FieldState = { country: detected ?? state.country, text: formatted.text, value: formatted.e164, isValid };
    // A pasted international number of a listed country reads as a national number of that country.
    if (pasted.current && detected && formatted.isValid) next = stateFromValue(formatted.e164, detected, allowed);
    pasted.current = false;
    pendingCaret.current = next.text === formatted.text ? caretDigits : digitCount(next.text);
    commit(next);
  };

  const handleCountry = (key: Key | null) => {
    if (key === null || !isPhoneCountryCode(String(key)) || key === state.country) return;
    const country = String(key) as PhoneCountryCode;
    // Keep the significant digits the person typed and read them in the new country.
    const parsed = state.text.startsWith("+") ? parsePhoneNumber(state.text) : null;
    const digits = parsed ? parsed.nationalNumber : state.text;
    const formatted = formatPhoneInput(digits, country);
    commit({ country, text: formatted.text, value: formatted.e164, isValid: formatted.isValid });
  };

  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form) return;
    const onSubmit = () => setValidating(true);
    form.addEventListener("submit", onSubmit, true);
    return () => form.removeEventListener("submit", onSubmit, true);
  }, []);

  const handleBlur = () => {
    setValidating(true);
    // A completed international number of a listed country settles into its national format.
    if (state.text.startsWith("+") && state.isValid) {
      const settled = stateFromValue(state.value, state.country, allowed);
      if (settled.text !== state.text) setState(settled);
    }
    onBlur?.();
  };

  const details: PhoneFieldChangeDetails = { country: state.country, isValid: state.isValid };
  // No explicit placeholder: show a country-formatted example so the expected shape is clear.
  const resolvedPlaceholder = placeholder ?? (formatPhoneInput("5550192834", state.country).text || "555 019 2834");
  const empty = state.value === "";
  const customMessage = !empty && state.isValid && validate ? validate(state.value, details) : undefined;
  const reason: PhoneFieldValidation["reason"] | null = isInvalid
    ? empty ? "required" : state.isValid ? "custom" : "invalid"
    : !validating ? null
    : empty ? (isRequired ? "required" : null)
    : !state.isValid ? "invalid"
    : typeof customMessage === "string" ? "custom" : null;
  const fallback = reason === "required" ? t("Enter a phone number.") : reason === "invalid" ? t("Enter a valid phone number.") : typeof customMessage === "string" ? customMessage : t("Enter a valid phone number.");
  const message = reason === null ? null
    : typeof errorMessage === "function" ? errorMessage({ reason, value: state.value, country: state.country, ...(typeof customMessage === "string" ? { message: customMessage } : {}) })
    : errorMessage ?? fallback;

  const countryName = useCountryName(countryNames);
  const items = useMemo(() => {
    const option = (code: PhoneCountryCode) => {
      const callingCode = getPhoneCallingCode(code);
      const name = countryName(code);
      // Shared codes (+1 US/CA, +44 GB/JE/GG) are told apart by the name under the code; search matches both.
      return { id: code, label: `+${callingCode}`, description: name, leading: { kind: "flag" as const, country: code }, keywords: [name, callingCode, `+${callingCode}`] };
    };
    const preferred = (preferredCountries ?? []).filter((code, index, list): code is PhoneCountryCode => isPhoneCountryCode(code) && allowed(code) && list.indexOf(code) === index);
    const pinned = new Set<string>(preferred);
    const rest = allowedList.filter((code) => !pinned.has(code)).map(option);
    // Without an explicit order, list countries by their name in the reader's language.
    if (!countries) rest.sort((a, b) => a.description.localeCompare(b.description, locale));
    if (!preferred.length) return rest;
    const sections: OptionSection[] = [
      { id: "preferred", options: preferred.map(option) },
      { id: "all", options: rest },
    ];
    return sections;
  }, [allowed, allowedList, countries, countryName, locale, preferredCountries]);

  return (
    <AriaTextField
      ref={ref}
      data-slot="phone-field"
      value={state.text}
      onChange={handleInput}
      onBlur={handleBlur}
      isDisabled={isDisabled}
      isReadOnly={isReadOnly}
      isRequired={isRequired}
      isInvalid={reason !== null}
      validationBehavior="aria"
      autoFocus={autoFocus}
      aria-label={label == null ? ariaLabel : undefined}
      className={cn(fieldStyles.root, className)}
    >
      {label != null ? <FieldLabel hideRequiredMark={hideRequiredMark}>{label}</FieldLabel> : null}
      <div
        data-slot="phone-field-controls"
        className="flex min-w-0 items-start gap-1.5"
        onFocus={(event) => {
          // Typing in the picker searches: select "NL +31" on focus so the first key replaces it.
          const target = event.target;
          if (target instanceof HTMLInputElement && target.getAttribute("role") === "combobox" && !target.readOnly && target.getAttribute("aria-expanded") !== "true") {
            target.select();
            selectingPicker.current = true;
          }
        }}
        onMouseUp={(event) => {
          // The click that focused the picker would otherwise collapse that selection to a caret.
          if (selectingPicker.current) event.preventDefault();
          selectingPicker.current = false;
        }}
      >
        <ComboBox
          aria-label={t("Country code: {country} (+{code})", { country: countryName(state.country), code: getPhoneCallingCode(state.country) })}
          items={items}
          selectedKey={state.country}
          onSelectionChange={handleCountry}
          isDisabled={isDisabled}
          isReadOnly={isReadOnly}
          size={size}
          variant={variant}
          className={cn("shrink-0", PICKER_WIDTH[size])}
        />
        <FieldTouchArea className="flex-1">
          <AriaInput
            ref={inputRef}
            data-slot="input"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            placeholder={resolvedPlaceholder}
            onPaste={(event: ClipboardEvent<HTMLInputElement>) => {
              pasted.current = event.clipboardData.getData("text").trim().length > 1;
            }}
            className={cn(controlInputVariants({ size, variant }), singleLineStyles, "tabular-nums")}
          />
        </FieldTouchArea>
      </div>
      {name ? <input type="hidden" name={name} value={state.value} disabled={isDisabled} /> : null}
      {description != null ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldError>{message}</FieldError>
      {/* Announce the error when it appears; the error row above stays linked through aria-describedby. */}
      <span role="status" aria-live="polite" className="sr-only">{message}</span>
    </AriaTextField>
  );
}
