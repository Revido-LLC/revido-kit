"use client";

import { useContext, useEffect, useMemo, useRef, useState, type ChangeEvent, type FocusEvent, type ReactNode, type Ref, type ReactElement } from "react";
import { useObjectRef } from "react-aria";
import {
  FormContext,
  FormValidationContext,
  Input as AriaInput,
  TextField as AriaTextField,
  useLocale,
  useSlottedContext,
} from "react-aria-components";
import type { Complete, NeedsHandler, NeedsName } from "../../lib/complete-props";
import { cn } from "../../lib/cn";
import { fieldInputTouch } from "../../lib/control-styles";
import type { ControlShape, ControlVariant } from "../../lib/control-styles";
import { cachedNumberFormat } from "../../lib/intl-formatters";
import { findEdit, groupSizesOf, resolveSeparators, type NumberSeparators } from "../../lib/number-text";
import { useKitMessages } from "../../providers/kit-messages";
import {
  FieldAdornment,
  FieldDescription,
  FieldError,
  FieldLabel,
  fieldControlVariants,
  fieldInputClassName,
  fieldStyles,
  type FieldSize,
  type FieldChromeProps,
} from "../field/field";
import { editCurrencyText, groupCurrencyText, settleCurrencyText, textFromValue, type CurrencyFieldRefusal, type CurrencyText, type CurrencyTextOptions } from "./currency-text";

/** What `onChange` reports next to the number. */
export interface CurrencyFieldChangeDetails {
  /** Why the text is not a number the field accepts: it keeps what was typed and reports `null`. */
  refusal: CurrencyFieldRefusal | null;
}

/** Why a CurrencyField is invalid; passed to `errorMessage` functions. */
export interface CurrencyFieldValidation {
  /** `"required"` (empty), a refused text (`"minus"`, `"decimals"`, `"text"`), out of range (`"min"`, `"max"`), or `"custom"` (`isInvalid`, or an error of the form's `validationErrors`). */
  reason: "required" | CurrencyFieldRefusal | "min" | "max" | "custom";
  value: number | null;
}

export interface CurrencyFieldProps extends Pick<FieldChromeProps, "hideRequiredMark"> {
  /** The text input, so a form library can focus it. */
  ref?: Ref<HTMLInputElement>;
  /** Classes for the root (label + control + help). */
  className?: string;
  /** Classes for the bordered control. */
  controlClassName?: string;
  /** Visible label. Without one, pass `aria-label`. */
  label?: ReactNode;
  /** Accessible name of the input when there is no visible label. */
  "aria-label"?: string;
  /** One short sentence of help under the field. */
  description?: ReactNode;
  /** Error text while invalid. A string replaces every message; a function receives the reason. Defaults come from the Kit's messages. */
  errorMessage?: string | ((validation: CurrencyFieldValidation) => ReactNode);
  /** The amount (controlled); `null` when empty. A refused text is `null` too and stays: to clear it, change the `key`. */
  value?: number | null;
  /** The initial amount (uncontrolled). */
  defaultValue?: number | null;
  /** Called on every edit that changes the number, not only when the field is left. `null` when empty or refused. */
  onChange?: (value: number | null, details: CurrencyFieldChangeDetails) => void;
  /** ISO 4217 code such as `"EUR"`. Shows its symbol on the side the locale writes it and sets the number of decimals. */
  currency?: string;
  /** Digits after the decimal separator; `0` for whole amounts. Default: what the currency uses, else 0. */
  decimals?: number;
  /** The characters amounts are written with, such as `{ decimal: ",", group: " " }`. Default: the locale's. Set them for a language the browser has no number data for. */
  separators?: NumberSeparators;
  /** A unit before the amount. Replaces the currency symbol. */
  startAdornment?: ReactNode;
  /** A unit after the amount, such as `Lekë`. Replaces the currency symbol. */
  endAdornment?: ReactNode;
  /** Lowest amount; lower is an error, never corrected. Below 0 allows a minus sign. @default 0 */
  minValue?: number;
  /** Highest amount; higher is an error, never corrected. */
  maxValue?: number;
  /** An empty field is an error once it is left or its form is submitted. */
  isRequired?: boolean;
  /** Disables the input and leaves it out of its form. */
  isDisabled?: boolean;
  /** Shows the amount without allowing edits. */
  isReadOnly?: boolean;
  /** Forces the invalid state (server errors). The field shows its own errors when it is left or its form is submitted, never mid-typing. */
  isInvalid?: boolean;
  /** Form field name; the form receives the plain number (`12500.5`), or an empty string. */
  name?: string;
  /** Id of the form the field belongs to when it is outside of it. */
  form?: string;
  /** Id of the text input. */
  id?: string;
  /** Hint shown while the field is empty, such as `"0"`. */
  placeholder?: string;
  /** Software keyboard on touch devices. Default: `numeric` for whole amounts, `decimal` with decimals, and `text` when a minus is allowed, because number keypads have no minus key. */
  inputMode?: "numeric" | "decimal" | "text";
  /** Moves focus to the input on mount. */
  autoFocus?: boolean;
  /** Called when the input gets the focus; its content is selected. */
  onFocus?: (event: FocusEvent<HTMLInputElement>) => void;
  /** Called when the input loses the focus. */
  onBlur?: (event: FocusEvent<HTMLInputElement>) => void;
  /** Control height on the shared scale: `sm` 28px, `md` 32px (default), `lg` 40px for touch. */
  size?: Exclude<FieldSize, "compact">;
  /** Visual treatment; choose the variant that matches its context and emphasis. */
  variant?: ControlVariant;
  /** Frame corners: `control` (default) for forms, `button` to match Buttons in a toolbar, `pill` always round. */
  shape?: ControlShape;
  /** Aligns the amount; `end` for columns of amounts. */
  align?: "start" | "end";
}

/** Symbol, side and decimals of a currency in a locale. An unknown code is shown as it is. */
function currencyFormat(locale: string, currency: string | undefined) {
  if (!currency) return { decimals: 0, symbol: undefined, isBefore: false, names: [], isKnown: false };
  try {
    const format = cachedNumberFormat(locale, { style: "currency", currency });
    const parts = format.formatToParts(1);
    const symbol = parts.find((part) => part.type === "currency")?.value ?? currency;
    const names = (["narrowSymbol", "name"] as const).map((currencyDisplay) =>
      cachedNumberFormat(locale, { style: "currency", currency, currencyDisplay }).formatToParts(2).find((part) => part.type === "currency")?.value ?? currency);
    return {
      decimals: format.resolvedOptions().maximumFractionDigits ?? 2,
      symbol,
      isBefore: parts.findIndex((part) => part.type === "currency") < parts.findIndex((part) => part.type === "integer"),
      names: [currency, symbol, ...names],
      isKnown: true,
    };
  } catch {
    return { decimals: 2, symbol: currency, isBefore: false, names: [currency], isKnown: false };
  }
}

/**
 * An amount of money, or of any unit, as whole numbers or with decimals. Groups digits while someone types without
 * moving their caret, reports a `number | null` on every edit, and selects its content on focus so a new amount
 * replaces the old one. Pasted amounts (`12 500`, `12.500,00`) are read by the locale's rules.
 *
 * It never guesses: a minus, too many decimals or a text it cannot read stays as typed, reports `null`, shows an
 * error and blocks its native form, instead of becoming another number. A form with `noValidate`, such as one of React
 * Hook Form, only sees the `null`: let it check `refusal`, the second argument of `onChange`.
 *
 * Use for prices, totals, budgets and wages. For quantities with − / + buttons or percentages use NumberField; to
 * show an amount use Amount. Works in native forms (`name`) and with React Hook Form (`Controller`).
 */
export function CurrencyField<P extends CurrencyFieldProps>(props: Complete<P, CurrencyFieldProps, NeedsName<P> & NeedsHandler<P, "value", "onChange", "defaultValue">>): ReactElement | null;
export function CurrencyField({
  ref,
  className,
  controlClassName,
  label,
  hideRequiredMark,
  "aria-label": ariaLabel,
  description,
  errorMessage,
  value,
  defaultValue,
  onChange,
  currency,
  decimals: ownDecimals,
  separators: ownSeparators,
  startAdornment,
  endAdornment,
  minValue = 0,
  maxValue,
  isRequired,
  isDisabled,
  isReadOnly,
  isInvalid,
  name,
  form,
  id,
  placeholder,
  inputMode,
  autoFocus,
  onFocus,
  onBlur,
  size = "md",
  variant = "default",
  shape = "control",
  align = "start",
  ...rest
}: CurrencyFieldProps) {
  const t = useKitMessages();
  const { locale } = useLocale();
  const validationBehavior = useSlottedContext(FormContext)?.validationBehavior ?? "native";
  const money = useMemo(() => currencyFormat(locale, currency), [locale, currency]);
  const decimals = Math.min(Math.max(Math.trunc(ownDecimals ?? money.decimals), 0), 10);
  const hasOwnUnit = startAdornment !== undefined || endAdornment !== undefined;
  const start = hasOwnUnit ? startAdornment : money.isBefore ? money.symbol : undefined;
  const end = hasOwnUnit ? endAdornment : money.isBefore ? undefined : money.symbol;
  const { decimal, group } = ownSeparators ?? {};
  const units = [start, end, ...money.names].filter((unit) => typeof unit === "string").join("\n").toLowerCase().replace(/\p{Cf}/gu, "");
  const options = useMemo<CurrencyTextOptions>(() => ({
    separators: resolveSeparators(locale, { ...(decimal === undefined ? {} : { decimal }), ...(group === undefined ? {} : { group }) }, { numberingSystem: "latn", ...(money.isKnown ? { style: "currency", currency } : {}) }),
    groupSizes: groupSizesOf(locale),
    decimals,
    allowsNegative: minValue < 0,
    units: units.split("\n"),
    code: currency,
  }), [locale, currency, money, decimal, group, decimals, minValue, units]);

  const [firstValue] = useState(value);
  const [state, setState] = useState<CurrencyText>(() => textFromValue(value ?? defaultValue, options));
  // Errors appear when the person leaves the field or submits the form, never mid-typing.
  const [validating, setValidating] = useState(false);
  // Controlled: show a value the parent sends that this field did not report.
  const [synced, setSynced] = useState(value);
  if (value !== undefined && !Object.is(value, synced)) {
    setSynced(value);
    if (!Object.is(value, state.value)) setState(textFromValue(value, options));
  }
  // Another locale, currency or set of separators: write the same amount again.
  const [writtenWith, setWrittenWith] = useState(options);
  if (writtenWith !== options) {
    setWrittenWith(options);
    if (!state.refusal) setState(textFromValue(state.value, options));
  }

  const inputRef = useObjectRef(ref);
  /** The selection a paste replaces; only then is the pasted text itself known to be new. */
  const pasteStart = useRef<number | null>(null);
  const selectOnMouseUp = useRef(false);

  // Errors of the form around the field (`validationErrors`) hold until the amount is edited.
  const formErrors = useContext(FormValidationContext);
  const [editedSince, setEditedSince] = useState<typeof formErrors | null>(null);
  const formError = name && editedSince !== formErrors ? [formErrors?.[name] ?? []].flat().join(" ") : "";

  const commit = (next: CurrencyText) => {
    setState(next);
    setEditedSince(formErrors);
    if (Object.is(next.value, state.value) && next.refusal === state.refusal) return;
    if (value !== undefined) setSynced(next.value);
    onChange?.(next.value, { refusal: next.refusal });
  };

  const handleInput = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const raw = input.value;
    const caret = input.selectionStart ?? raw.length;
    const inputType = (event.nativeEvent as InputEvent).inputType as string | undefined;
    const inserted = pasteStart.current !== null ? raw.slice(pasteStart.current, caret)
      : findEdit(event.nativeEvent, state.text, raw, caret).data;
    pasteStart.current = null;
    const { next, caret: nextCaret } = editCurrencyText(state, {
      raw,
      caret,
      inserted,
      deleted: inputType === "deleteContentBackward" ? "backward" : inputType === "deleteContentForward" ? "forward" : undefined,
    }, options);
    // Written here and not left to React, which would put the caret at the end when the text is unchanged.
    if (raw !== next.text) input.value = next.text;
    if (document.activeElement === input) input.setSelectionRange(nextCaret, nextCaret);
    setValidating(false);
    commit(next);
  };

  const reason: CurrencyFieldValidation["reason"] | null = state.refusal
    ?? (state.value === null ? (isRequired ? "required" : null)
      : state.value < minValue ? "min"
      : maxValue !== undefined && state.value > maxValue ? "max" : null);
  const written = (limit: number) => textFromValue(limit, Number.isInteger(limit) ? { ...options, decimals: 0 } : options).text;
  const messageFor = (why: CurrencyFieldValidation["reason"]): string => {
    switch (why) {
      case "required": return t("Enter an amount.");
      case "minus": return t("Enter a number without a minus sign.");
      case "decimals": return decimals === 0 ? t("Enter a whole number, without decimals.") : decimals === 1 ? t("Use at most {count} decimal.", { count: 1 }) : t("Use at most {count} decimals.", { count: decimals });
      case "min": return t("Enter {min} or more.", { min: written(minValue) });
      case "max": return t("Enter {max} or less.", { max: written(maxValue ?? 0) });
      default: return t("Enter a valid amount.");
    }
  };
  const isForced = isInvalid || formError !== "";
  // Nobody can fix a read-only amount: it only shows errors the app gives.
  const shownReason = validating && reason && !isReadOnly ? reason : isForced ? (isReadOnly ? null : reason) ?? "custom" : null;
  const message = shownReason === null ? null
    : typeof errorMessage === "function" ? errorMessage({ reason: shownReason, value: state.value })
    : errorMessage ?? (formError || messageFor(shownReason));

  // A native form must not submit while the number is missing: the hidden value would just be empty.
  const blocking = validationBehavior === "native" && reason && !isDisabled && !isReadOnly ? messageFor(reason) : "";
  useEffect(() => { inputRef.current?.setCustomValidity(blocking); }, [blocking, inputRef]);

  const latest = useRef({ reset: () => {}, submit: () => {} });
  useEffect(() => {
    latest.current = {
      // Enter submits without leaving the field: show the amount that is sent.
      submit: () => {
        setValidating(true);
        setState(groupCurrencyText(state, options));
      },
      reset: () => {
        setValidating(false);
        commit(textFromValue(value === undefined ? defaultValue : firstValue, options));
      },
    };
  });
  useEffect(() => {
    const owner = inputRef.current?.form;
    if (!owner) return;
    const onSubmit = () => latest.current.submit();
    const onReset = (event: Event) => { if (!event.defaultPrevented) latest.current.reset(); };
    owner.addEventListener("submit", onSubmit, true);
    owner.addEventListener("reset", onReset);
    return () => {
      owner.removeEventListener("submit", onSubmit, true);
      owner.removeEventListener("reset", onReset);
    };
  }, [form, inputRef]);

  return (
    <AriaTextField
      {...rest}
      data-slot="currency-field"
      value={state.text}
      id={id}
      isDisabled={isDisabled}
      isReadOnly={isReadOnly}
      isRequired={isRequired}
      isInvalid={shownReason !== null}
      validationBehavior="aria"
      autoFocus={autoFocus}
      aria-label={label == null ? ariaLabel : undefined}
      onFocus={(event) => {
        event.currentTarget.select();
        selectOnMouseUp.current = true;
        onFocus?.(event as FocusEvent<HTMLInputElement>);
      }}
      onBlur={(event) => {
        setValidating(true);
        setState(settleCurrencyText(state, options));
        onBlur?.(event as FocusEvent<HTMLInputElement>);
      }}
      className={cn(fieldStyles.root, className)}
    >
      {label != null ? <FieldLabel hideRequiredMark={hideRequiredMark}>{label}</FieldLabel> : null}
      <div role="presentation" data-slot="currency-field-control" className={cn(fieldControlVariants({ size, variant, shape }), controlClassName)} data-disabled={isDisabled || undefined} data-readonly={isReadOnly || undefined} data-invalid={shownReason !== null || undefined}>
        {start != null ? <FieldAdornment>{start}</FieldAdornment> : null}
        <AriaInput
          ref={inputRef}
          data-slot="input"
          type="text"
          form={form}
          inputMode={inputMode ?? (minValue < 0 ? "text" : decimals > 0 ? "decimal" : "numeric")}
          autoComplete="off"
          autoCorrect="off"
          spellCheck="false"
          placeholder={placeholder}
          onChange={handleInput}
          onPaste={(event) => { pasteStart.current = event.currentTarget.selectionStart; }}
          onMouseUp={(event) => {
            // The click that brought the focus would turn the selection into a caret.
            if (selectOnMouseUp.current) event.preventDefault();
            selectOnMouseUp.current = false;
          }}
          onInvalid={(event) => {
            // The field has its own error row; the browser's bubble would repeat it.
            event.preventDefault();
            setValidating(true);
            const first = Array.from(event.currentTarget.form?.elements ?? []).find((element) => element instanceof HTMLInputElement && !element.validity.valid);
            if (first === event.currentTarget) event.currentTarget.focus();
          }}
          className={cn(fieldInputClassName, fieldInputTouch, "tabular-nums", align === "end" && "text-end")}
        />
        {end != null ? <FieldAdornment>{end}</FieldAdornment> : null}
      </div>
      {name ? <input type="hidden" name={name} form={form} value={state.value ?? ""} disabled={isDisabled} /> : null}
      {description != null ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldError>{message}</FieldError>
      {/* Announce the error when it appears; the error row above stays linked through aria-describedby. */}
      <span role="status" aria-live="polite" className="sr-only">{message}</span>
    </AriaTextField>
  );
}
