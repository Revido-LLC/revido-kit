"use client";

import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { useLocale, type Key } from "react-aria-components";
import { cn } from "../../lib/cn";
import type { ControlVariant } from "../../lib/control-styles";
import { useKitMessages } from "../../providers/kit-messages";
import { ComboBox } from "../combobox/combobox";
import { TextField } from "../input/text-field";
import type { Option, OptionSection } from "../option/option";
import { Select } from "../select/select";
import {
  addressFormatFor,
  changeAddressCountry,
  findSubdivision,
  getAddressCountries,
  isAddressCountry,
  normalizePostcode,
  subdivisionValue,
  validateAddress,
  type AddressCountry,
  type AddressFieldName,
  type AddressFieldRules,
  type AddressFieldSpec,
  type AddressFormat,
  type AddressFormatOptions,
  type AddressIssue,
  type AddressStateValue,
  type AddressValue,
} from "./address-format";

/** A field AddressFields renders: the country picker or one of the address parts. */
export type AddressFieldsField = AddressFieldName | "country";

/** What `onChange` reports with every edit. */
export interface AddressFieldsChangeDetails {
  /** The address passes `validateAddress` for its country. */
  isValid: boolean;
  /** Every problem `validateAddress` finds, shown or not yet shown. */
  issues: AddressIssue[];
  /** The layout of the address's country. */
  format: AddressFormat;
}

/** Why a field is invalid; passed to `errorMessage`. */
export interface AddressFieldsValidation extends AddressIssue {
  /** The field's translated label, e.g. `"Postcode"`. */
  label: string;
  /** The country's example postcode, for postcode errors. */
  example?: string;
}

/** Content keyed by field: placed in its own row before (or after) the row holding that field. */
export type AddressFieldsInserts = Partial<Record<AddressFieldsField, ReactNode>>;

export interface AddressFieldsProps {
  ref?: Ref<HTMLDivElement>;
  /** Classes for the root group. */
  className?: string;
  /** Accessible name of the group. @default "Address" (Kit catalog) */
  "aria-label"?: string;
  /** The address (controlled). `country` decides the layout. */
  value: AddressValue;
  /** Optional country from the host app. Applied once to an empty address before the person starts editing. */
  suggestedCountry?: AddressCountry;
  /** Called with the next address on every edit, plus whether it is valid for its country. */
  onChange?: (value: AddressValue, details: AddressFieldsChangeDetails) => void;
  /**
   * Errors per field, e.g. from the server. Shown at once and in place of the built-in message.
   * Keys are `AddressValue` field names (`postalCode`, `houseNumber` …) or `country`.
   */
  errors?: Partial<Record<AddressFieldsField, string>>;
  /**
   * Text for the built-in errors, which appear after a field is left or its form is submitted.
   * Defaults come from the Kit catalog: `{label} is required.`, `Use a format like {example}.`,
   * `Choose an option from the list.` and `Use at most {maxLength} characters.`
   */
  errorMessage?: (validation: AddressFieldsValidation) => string;
  /** Restrict the country list to these codes, in this order. Defaults to every country, by localized name. */
  countries?: readonly AddressCountry[];
  /** Countries pinned above the rest of the list, in this order. */
  preferredCountries?: readonly AddressCountry[];
  /** `auto` (default): a separate house number field in NL, BE, DE … (`HOUSE_NUMBER_COUNTRIES`); `separate` / `inline` force it. */
  houseNumber?: "auto" | "separate" | "inline";
  /**
   * Street lines to show: the street line, then `addressLine2` and `addressLine3`. Defaults to 2 where
   * the house number is part of the street line, 1 where it has its own field. Wins over `addressLine2`.
   */
  addressLines?: 1 | 2 | 3;
  /** Shorthand for `addressLines`: `true` is 2, `false` is 1. */
  addressLine2?: boolean;
  /**
   * Per-field app rules on top of the country's: `maxLength` (sets the input's limit and fails
   * validation with `tooLong`), `required` and `hidden`. Pass the same table to `validateAddress`
   * on the server, e.g. `{ street: { maxLength: 35 }, addressLine2: { maxLength: 35 } }`.
   */
  fields?: AddressFieldRules;
  /** `hide` leaves out every field that isn't required (addition, second line, district …). @default "show" */
  optionalFields?: "show" | "hide";
  /** What `value.state` stores for a listed state: its libaddressinput `key` (default), `isoCode` or display `name`. */
  stateValue?: AddressStateValue;
  /** `false` shows a free-text state field instead of the country's list, without the list check. @default true */
  stateList?: boolean;
  /** Where the country picker goes; `none` hides it and the app sets `value.country`. @default "start" */
  countryPosition?: "start" | "end" | "none";
  /** Content above every field, inside the group (e.g. recipient name and company). */
  leading?: ReactNode;
  /** Content below every field, inside the group (e.g. a phone field or delivery note). */
  trailing?: ReactNode;
  /** Content in its own row before the row holding a field, e.g. `{ street: <Notice … /> }`. Dropped while the field isn't shown. */
  before?: AddressFieldsInserts;
  /** Content in its own row after the row holding a field. Dropped while the field isn't shown. */
  after?: AddressFieldsInserts;
  /** Disables every control. */
  isDisabled?: boolean;
  /** Shows the address without allowing edits. */
  isReadOnly?: boolean;
  /** Form field name prefix: inputs are named `<name>.country`, `<name>.postalCode` …; the country submits its code. */
  name?: string;
  /** Autofill section, e.g. `"shipping"` or `"billing"`, prefixed to each field's `autocomplete` token. */
  autoCompleteSection?: string;
  /** Control height on the shared scale: `sm` 28px, `md` 32px (default), `lg` 40px. */
  size?: "sm" | "md" | "lg";
  /** Visual treatment for every control; choose the variant that matches its context and emphasis. */
  variant?: ControlVariant;
}

/** The names of countries in one language, or `null` where the runtime has none. */
function regionNames(locale: string): Intl.DisplayNames | null {
  try {
    return new Intl.DisplayNames([locale], { type: "region" });
  } catch {
    return null;
  }
}

/**
 * Short and common names that people type for a country, in English and Dutch, beyond its code and
 * its English name: "USA", "VS" and "Amerika" find the United States, "UK" the United Kingdom.
 */
const COUNTRY_ALIASES: Readonly<Record<string, readonly string[]>> = {
  US: ["USA", "U.S.A.", "U.S.", "United States of America", "America", "VS", "Verenigde Staten van Amerika", "Amerika"],
  GB: ["UK", "U.K.", "Great Britain", "Britain", "England", "Scotland", "Wales", "Groot-Brittannië", "Engeland", "Schotland", "Verenigd Koninkrijk"],
  NL: ["Holland", "The Netherlands", "Nederland"],
  AE: ["UAE", "VAE", "Emirates", "Emiraten"],
  CZ: ["Czech Republic", "Tsjechische Republiek"],
  KR: ["Korea", "Zuid-Korea"],
  KP: ["Noord-Korea"],
  RU: ["Rusland"],
  CN: ["China"],
  DE: ["Duitsland", "Deutschland"],
  BE: ["België", "Belgique", "Belgien"],
  FR: ["Frankrijk"],
  CH: ["Zwitserland", "Schweiz", "Suisse"],
  AT: ["Oostenrijk", "Österreich"],
  ES: ["Spanje", "España"],
  IT: ["Italië", "Italia"],
};

/** The words a country option is found by: its code, its English name and its aliases. */
function countryKeywords(code: string, english: Intl.DisplayNames | null): string[] {
  const name = english?.of(code);
  return [code, ...(name && name !== code ? [name] : []), ...(COUNTRY_ALIASES[code] ?? [])];
}

const SPAN = { 1: "min-w-0 @md:flex-1", 2: "min-w-0 @md:flex-2", 3: "min-w-0 @md:flex-3" } as const;

/**
 * A postal address form that follows the selected country: which fields show, their order and
 * rows, which are required, their labels (ZIP code, Eircode, State, Prefecture …), the postcode
 * pattern with a real example as placeholder, a state/province list where the country has one,
 * and a separate house number where that is the norm (NL, BE, DE …). Layout and rules come from
 * Google's address metadata (the data behind Chrome and Android address forms), bundled offline.
 * Validate on the server with `validateAddress` from `@revido/kit/address`.
 *
 * Use for any postal address a person enters: delivery, pickup, invoice. Not for a single free-text
 * location (TextField) or for showing a stored address (`formatAddressLines`).
 */
export function AddressFields({
  ref,
  className,
  "aria-label": ariaLabel,
  value,
  suggestedCountry,
  onChange,
  errors,
  errorMessage,
  countries,
  preferredCountries,
  houseNumber = "auto",
  addressLines,
  addressLine2,
  fields,
  optionalFields,
  stateValue,
  stateList,
  countryPosition = "start",
  leading,
  trailing,
  before,
  after,
  isDisabled,
  isReadOnly,
  name,
  autoCompleteSection,
  size = "md",
  variant = "default",
}: AddressFieldsProps) {
  const t = useKitMessages();
  const { locale } = useLocale();
  const options = useMemo<AddressFormatOptions>(
    () => ({ houseNumber, addressLines, addressLine2, fields, optionalFields, stateValue, stateList }),
    [houseNumber, addressLines, addressLine2, fields, optionalFields, stateValue, stateList],
  );
  const format = useMemo(() => addressFormatFor(value.country || "ZZ", options), [value.country, options]);
  const issues = useMemo(() => validateAddress(value, options), [value, options]);
  // Like other Kit fields, errors appear when the person leaves a field or submits the form, never mid-typing.
  const [touched, setTouched] = useState<ReadonlySet<AddressFieldsField> | "all">(() => new Set());
  const countrySuggestionHandled = useRef(false);
  const touch = (field: AddressFieldsField) => setTouched((current) => current === "all" || current.has(field) ? current : new Set(current).add(field));

  const rootRef = useRef<HTMLDivElement | null>(null);
  const setRoot = (node: HTMLDivElement | null) => {
    rootRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  };
  useEffect(() => {
    const form = rootRef.current?.closest("form");
    if (!form) return;
    const onSubmit = () => setTouched("all");
    form.addEventListener("submit", onSubmit, true);
    return () => form.removeEventListener("submit", onSubmit, true);
  }, []);

  useEffect(() => {
    if (countrySuggestionHandled.current || !onChange || isDisabled || isReadOnly) return;
    if (Object.values(value).some(part => typeof part === "string" && part.trim())) {
      countrySuggestionHandled.current = true;
      return;
    }
    const country = suggestedCountry?.trim().toUpperCase();
    if (!country || !isAddressCountry(country) || (countries && !countries.some(option => option.toUpperCase() === country))) return;
    countrySuggestionHandled.current = true;
    const next = changeAddressCountry(value, country, options);
    const nextIssues = validateAddress(next, options);
    onChange(next, { isValid: nextIssues.length === 0, issues: nextIssues, format: addressFormatFor(country, options) });
  }, [countries, isDisabled, isReadOnly, onChange, options, suggestedCountry, value]);

  const emit = (next: AddressValue) => {
    const nextIssues = validateAddress(next, options);
    onChange?.(next, { isValid: nextIssues.length === 0, issues: nextIssues, format: addressFormatFor(next.country || "ZZ", options) });
  };
  const setField = (field: AddressFieldName, text: string) => {
    const next = { ...value, [field]: text };
    if (!text) delete next[field];
    emit(next);
  };
  const handleCountry = (key: Key | null) => {
    if (key === null || String(key) === value.country) return;
    setTouched(new Set());
    emit(changeAddressCountry(value, String(key), options));
  };

  const messageFor = (field: AddressFieldsField, label: string, example?: string): string | undefined => {
    const external = errors?.[field];
    if (external) return external;
    const issue = issues.find((entry) => entry.field === field);
    if (!issue) return undefined;
    // A state that its ZIP code is not in shows once either of the two was left.
    const seen = (name: AddressFieldsField) => touched === "all" || touched.has(name);
    if (!seen(field) && !(issue.reason === "mismatch" && seen("postalCode"))) return undefined;
    const validation: AddressFieldsValidation = { ...issue, label, ...(example ? { example } : {}) };
    if (errorMessage) return errorMessage(validation);
    if (issue.reason === "required") return t("{label} is required.", { label });
    if (issue.reason === "tooLong") return t("Use at most {maxLength} characters.", { maxLength: issue.maxLength ?? 0 });
    if (issue.reason === "mismatch") {
      const postcode = (value.postalCode ?? "").trim();
      return issue.expected ? t("{postcode} is in {state}.", { postcode, state: issue.expected }) : t("This state doesn't match the postal code.");
    }
    return field === "postalCode" && example ? t("Use a format like {example}.", { example }) : t("Choose an option from the list.");
  };

  const countryNames = useMemo(() => regionNames(locale), [locale]);
  // People type a country in English or by a common short name whatever the form's language.
  const englishNames = useMemo(() => regionNames("en"), []);
  const countryItems = useMemo(() => {
    const listed = (countries ?? getAddressCountries()).map((code) => code.toUpperCase()).filter(isAddressCountry);
    const option = (code: string): Option => ({
      id: code,
      label: countryNames?.of(code) ?? code,
      keywords: countryKeywords(code, englishNames),
      leading: { kind: "flag", country: code },
    });
    const preferred = (preferredCountries ?? []).map((code) => code.toUpperCase()).filter((code, index, list) => listed.includes(code) && list.indexOf(code) === index);
    const pinned = new Set(preferred);
    const rest = listed.filter((code) => !pinned.has(code)).map(option);
    if (!countries) rest.sort((a, b) => a.label.localeCompare(b.label, locale));
    if (!preferred.length) return rest;
    const sections: OptionSection[] = [{ id: "preferred", options: preferred.map(option) }, { id: "all", options: rest }];
    return sections;
  }, [countries, countryNames, englishNames, locale, preferredCountries]);

  const autoComplete = (token: string | undefined) => (token ? [autoCompleteSection, token].filter(Boolean).join(" ") : undefined);
  const fieldName = (field: AddressFieldsField) => (name ? `${name}.${field}` : undefined);
  const countryLabel = t("Country");
  const countryError = messageFor("country", countryLabel);

  const renderField = (spec: AddressFieldSpec) => {
    const label = t(spec.label);
    const message = messageFor(spec.name, label, spec.example);
    const common = {
      label,
      isRequired: spec.required,
      isInvalid: message !== undefined,
      errorMessage: message,
      isDisabled,
      name: fieldName(spec.name),
      size,
      variant,
      onBlur: () => touch(spec.name),
    };
    if (spec.name === "state" && format.subdivisions.length) {
      return (
        <Select
          {...common}
          isDisabled={isDisabled || isReadOnly}
          autoComplete={autoComplete(spec.autoComplete)}
          items={format.subdivisions.map((entry) => ({ id: entry.key, label: entry.name }))}
          selectedKey={findSubdivision(format.country, value.state ?? "")?.key ?? null}
          onSelectionChange={(key) => {
            touch(spec.name);
            const entry = format.subdivisions.find((subdivision) => subdivision.key === String(key));
            setField("state", entry ? subdivisionValue(entry, format.stateValue) : "");
          }}
        />
      );
    }
    return (
      <TextField
        {...common}
        isReadOnly={isReadOnly}
        validationBehavior="aria"
        autoComplete={autoComplete(spec.autoComplete)}
        placeholder={spec.example}
        maxLength={spec.maxLength}
        value={value[spec.name] ?? ""}
        onChange={(text) => setField(spec.name, text)}
        onBlur={() => {
          touch(spec.name);
          // A postcode settles into upper case without stray spaces once the person moves on.
          if (spec.name === "postalCode" && value.postalCode && normalizePostcode(value.postalCode) !== value.postalCode) {
            setField("postalCode", normalizePostcode(value.postalCode));
          }
        }}
      />
    );
  };

  const countryPicker = (
    <>
      {before?.country}
      <ComboBox
        label={countryLabel}
        menuTrigger="focus"
        items={countryItems}
        selectedKey={isAddressCountry(value.country) ? format.country : null}
        onSelectionChange={handleCountry}
        isRequired
        isInvalid={countryError !== undefined}
        errorMessage={countryError}
        isDisabled={isDisabled}
        isReadOnly={isReadOnly}
        name={fieldName("country")}
        formValue="key"
        onBlur={() => touch("country")}
        size={size}
        variant={variant}
      />
      {after?.country}
    </>
  );

  return (
    <div
      ref={setRoot}
      role="group"
      aria-label={ariaLabel ?? t("Address")}
      data-slot="address-fields"
      data-country={format.country}
      onFocusCapture={() => { countrySuggestionHandled.current = true; }}
      className={cn("@container flex min-w-0 flex-col gap-3", className)}
    >
      {leading}
      {countryPosition === "start" && countryPicker}
      {countryPosition === "none" && name && <input type="hidden" name={fieldName("country")} value={format.country} disabled={isDisabled} />}
      {format.rows.map((row) => (
        <Fragment key={row.map((field) => field.name).join("-")}>
          {row.map((spec) => <Fragment key={spec.name}>{before?.[spec.name]}</Fragment>)}
          <div data-slot="address-fields-row" className="flex flex-col gap-3 @md:flex-row @md:items-start">
            {row.map((spec) => (
              <div key={spec.name} className={SPAN[spec.span]}>
                {renderField(spec)}
              </div>
            ))}
          </div>
          {row.map((spec) => <Fragment key={spec.name}>{after?.[spec.name]}</Fragment>)}
        </Fragment>
      ))}
      {countryPosition === "end" && countryPicker}
      {trailing}
    </div>
  );
}
