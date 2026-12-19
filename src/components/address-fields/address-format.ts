// No "use client": servers validate addresses with the same rules AddressFields uses. Keep this
// module free of React and of imports from client modules (address-format.test.ts walks its imports).
//
// Layout, required fields, postcode patterns and subdivisions come from Google's Address Data Service
// (libaddressinput metadata, CC BY 4.0), vendored in address-data.ts. Only the house-number split is
// Kit-owned: Google keeps the number inside the street line everywhere.
import { ADDRESS_COUNTRIES, ADDRESS_DEFAULTS, type AddressCountryData } from "./address-data";
import { usZipStates } from "./us-zip-states";

/** An ISO 3166-1 alpha-2 code (`"NL"`). Typed open; an unknown code gets the generic layout. */
export type AddressCountry = string;

/** The address parts AddressFields edits. Recipient name and company are not part of it. */
export type AddressFieldName =
  | "street"
  | "houseNumber"
  | "houseNumberAddition"
  | "addressLine2"
  | "addressLine3"
  | "dependentLocality"
  | "city"
  | "state"
  | "postalCode"
  | "sortingCode";

/** A postal address; every part but `country` is optional and `""` counts as empty. */
export interface AddressValue {
  /** ISO 3166-1 alpha-2 code. */
  country: AddressCountry;
  /** The street name where the house number has its own field (NL, BE, DE …); the whole street line (`"221B Baker Street"`) elsewhere. */
  street?: string;
  /** House number, only where it has its own field. */
  houseNumber?: string;
  /** House number addition (`"A"`, `"bis"`, `"bus 3"`), only in NL and BE. */
  houseNumberAddition?: string;
  /** Second address line: apartment, suite, building. */
  addressLine2?: string;
  /** Third address line, where the app asks for one (`addressLines: 3`). */
  addressLine3?: string;
  /** District or neighbourhood below the city, where the country uses one (IE townland, KR district …). */
  dependentLocality?: string;
  /** City, post town or suburb. */
  city?: string;
  /**
   * State, province, county … By default its libaddressinput key (`"CA"`, `"ON"`, `"Co. Dublin"`, `"東京都"`);
   * with `stateValue: "isoCode"` or `"name"` the ISO code (`"13"`) or display name (`"Tokyo"`). Free text
   * where the country has no list (or with `stateList: false`).
   */
  state?: string;
  /** Postal code, ZIP code, PIN code or Eircode. */
  postalCode?: string;
  /** Sorting code (e.g. a CEDEX code in FR). */
  sortingCode?: string;
}

/**
 * The English label of a field. Each one is also a Kit message key, so AddressFields shows the
 * translation from `KitProvider messages` (`addressMessagesNl` ships the Dutch catalog).
 */
export type AddressFieldLabel =
  | "Street" | "Street address" | "House number" | "Addition" | "Apartment, suite, etc." | "Address line 3"
  | "City" | "District" | "Post town" | "Suburb" | "Neighbourhood" | "Townland" | "Village / township"
  | "Area" | "County" | "Department" | "Do/Si" | "Emirate" | "Island" | "Oblast" | "Parish" | "Prefecture" | "Province" | "State"
  | "Postal code" | "ZIP code" | "PIN code" | "Eircode" | "Sorting code";

/** A state, province, county … a country's addresses name. */
export interface AddressSubdivision {
  /** The value stored in `AddressValue.state` (libaddressinput key, e.g. `"CA"` or `"Co. Dublin"`). */
  key: string;
  /** Display name, Latin script where Google provides one (`"California"`, `"Tokyo"`). */
  name: string;
  /** ISO 3166-2 subdivision code without the country prefix, when known. */
  isoCode?: string;
}

/** One field of a country's form, in display order. */
export interface AddressFieldSpec {
  name: AddressFieldName;
  label: AddressFieldLabel;
  required: boolean;
  /** HTML `autocomplete` token (without a section prefix), when one exists. */
  autoComplete?: string;
  /** Example value for the placeholder (postcodes only, e.g. `"1234 AB"`). */
  example?: string;
  /** Relative width when the field shares a row: 1 narrow, 2 medium, 3 wide. */
  span: 1 | 2 | 3;
  /** Most characters the field takes, from `AddressFormatOptions.fields`. */
  maxLength?: number;
}

/** How a country's address form looks and what it requires. */
export interface AddressFormat {
  country: AddressCountry;
  /** Whether `country` has its own metadata (otherwise the generic layout applies). */
  isKnownCountry: boolean;
  /** Rows of fields in the country's order; fields in one row sit side by side on wide screens. */
  rows: AddressFieldSpec[][];
  /** `rows`, flattened. */
  fields: AddressFieldSpec[];
  /** `separate`: house number (and in NL/BE the addition) get their own fields; `inline`: part of the street line. */
  houseNumber: "separate" | "inline";
  /** The postcode pattern (anchored, case-insensitive), when the country has one. */
  postalCodePattern?: RegExp;
  /** A real postcode of the country, e.g. `"1234 AB"`. */
  postalCodeExample?: string;
  /** Choices for `state`; empty when the country has no list, no state field, or `stateList: false`. */
  subdivisions: AddressSubdivision[];
  /** Which form of a subdivision `AddressValue.state` holds (`AddressFormatOptions.stateValue`). */
  stateValue: AddressStateValue;
}

/** Which form of a subdivision `AddressValue.state` stores: libaddressinput key, ISO 3166-2 code or display name. */
export type AddressStateValue = "key" | "isoCode" | "name";

/** App rules for one field, on top of the country's. */
export interface AddressFieldRule {
  /** Most characters the field takes (trimmed), e.g. a carrier's label limit. Longer values fail with `tooLong`. */
  maxLength?: number;
  /** Overrides whether the country requires the field. */
  required?: boolean;
  /**
   * `true` leaves the field out even where the country has it; `false` keeps an optional field that
   * `optionalFields: "hide"` would drop. It never adds a field the country's form doesn't have.
   */
  hidden?: boolean;
}

/** Per-field app rules, keyed by field name. Share one table between AddressFields and server validation. */
export type AddressFieldRules = Partial<Record<AddressFieldName, AddressFieldRule>>;

export interface AddressFormatOptions {
  /** `auto` (default) splits the house number off in the countries listed in `HOUSE_NUMBER_COUNTRIES`. */
  houseNumber?: "auto" | "separate" | "inline";
  /**
   * How many street lines to show: the street line plus `addressLine2` and `addressLine3`. Defaults to
   * 2 where the house number is inline, 1 where it is separate. Wins over `addressLine2`.
   */
  addressLines?: 1 | 2 | 3;
  /** Shorthand for `addressLines`: `true` is 2, `false` is 1. */
  addressLine2?: boolean;
  /** Per-field limits and overrides (`maxLength`, `required`, `hidden`), applied after the country's rules. */
  fields?: AddressFieldRules;
  /** `hide` leaves out every field that isn't required (after `fields` overrides). @default "show" */
  optionalFields?: "show" | "hide";
  /** Which form of the subdivision `state` stores. @default "key" */
  stateValue?: AddressStateValue;
  /** `false` turns the state list into free text, without the list check. @default true */
  stateList?: boolean;
}

/** Countries whose forms ask for the house number in its own field (Kit convention; carriers there expect it). */
export const HOUSE_NUMBER_COUNTRIES: readonly AddressCountry[] = ["NL", "BE", "LU", "DE", "AT", "CH", "DK", "PL", "CZ", "SK"];
/** Countries that also ask for a house number addition (NL toevoeging, BE bus). */
export const HOUSE_NUMBER_ADDITION_COUNTRIES: readonly AddressCountry[] = ["NL", "BE"];

const STATE_LABELS: Record<string, AddressFieldLabel> = {
  area: "Area", county: "County", department: "Department", district: "District", do_si: "Do/Si", emirate: "Emirate",
  island: "Island", oblast: "Oblast", parish: "Parish", prefecture: "Prefecture", province: "Province", state: "State",
};
const LOCALITY_LABELS: Record<string, AddressFieldLabel> = { city: "City", district: "District", post_town: "Post town", suburb: "Suburb" };
const SUBLOCALITY_LABELS: Record<string, AddressFieldLabel> = {
  district: "District", neighborhood: "Neighbourhood", suburb: "Suburb", townland: "Townland", village_township: "Village / township",
};
const POSTAL_LABELS: Record<string, AddressFieldLabel> = { postal: "Postal code", zip: "ZIP code", pin: "PIN code", eircode: "Eircode" };

const TOKEN_FIELDS: Record<string, AddressFieldName> = { C: "city", S: "state", Z: "postalCode", D: "dependentLocality", X: "sortingCode" };

const upper = (country: string) => country.trim().toUpperCase();

const filled = (text: string | undefined) => (text ?? "").trim() !== "";

/** Whether the Kit has address metadata for this ISO 3166-1 alpha-2 code. */
export function isAddressCountry(country: string): boolean {
  return Object.hasOwn(ADDRESS_COUNTRIES, upper(country));
}

/** Every country with address metadata (ISO 3166-1 alpha-2, alphabetical by code). */
export function getAddressCountries(): AddressCountry[] {
  return Object.keys(ADDRESS_COUNTRIES);
}

function dataFor(country: string): AddressCountryData | undefined {
  const code = upper(country);
  return Object.hasOwn(ADDRESS_COUNTRIES, code) ? ADDRESS_COUNTRIES[code] : undefined;
}

const patterns = new Map<string, RegExp>();
function postalPattern(data: AddressCountryData | undefined): RegExp | undefined {
  if (!data?.zip) return undefined;
  let pattern = patterns.get(data.zip);
  if (!pattern) patterns.set(data.zip, (pattern = new RegExp(`^(?:${data.zip})$`, "i")));
  return pattern;
}

/**
 * The address form for a country: which fields, in which rows and order, which are required, their
 * labels (English message keys), the postcode pattern and example, and the state/province choices.
 * Unknown codes get the generic layout (street, city). Pure; safe on the server.
 */
export function addressFormatFor(country: AddressCountry, options: AddressFormatOptions = {}): AddressFormat {
  const code = upper(country);
  const data = dataFor(code);
  const fmt = data?.fmt ?? ADDRESS_DEFAULTS.fmt;
  const require = data?.require ?? ADDRESS_DEFAULTS.require;
  const mode = options.houseNumber ?? "auto";
  const houseNumber = mode === "auto" ? (HOUSE_NUMBER_COUNTRIES.includes(code) ? "separate" : "inline") : mode;
  const lineCount = options.addressLines ?? (options.addressLine2 === undefined ? (houseNumber === "inline" ? 2 : 1) : options.addressLine2 ? 2 : 1);
  const postalCodeExample = data?.zipExample;

  const spec = (name: AddressFieldName): AddressFieldSpec => {
    switch (name) {
      case "street":
        return { name, label: houseNumber === "separate" ? "Street" : "Street address", required: require.includes("A"), autoComplete: houseNumber === "separate" ? undefined : "address-line1", span: 3 };
      case "houseNumber":
        return { name, label: "House number", required: require.includes("A"), span: 1 };
      case "houseNumberAddition":
        return { name, label: "Addition", required: false, span: 1 };
      case "addressLine2":
        return { name, label: "Apartment, suite, etc.", required: false, autoComplete: "address-line2", span: 3 };
      case "addressLine3":
        return { name, label: "Address line 3", required: false, autoComplete: "address-line3", span: 3 };
      case "city":
        return { name, label: LOCALITY_LABELS[data?.localityNameType ?? ADDRESS_DEFAULTS.localityNameType] ?? "City", required: require.includes("C"), autoComplete: "address-level2", span: 2 };
      case "dependentLocality":
        return { name, label: SUBLOCALITY_LABELS[data?.sublocalityNameType ?? ADDRESS_DEFAULTS.sublocalityNameType] ?? "Suburb", required: require.includes("D"), autoComplete: "address-level3", span: 2 };
      case "state":
        return { name, label: STATE_LABELS[data?.stateNameType ?? ADDRESS_DEFAULTS.stateNameType] ?? "Province", required: require.includes("S"), autoComplete: "address-level1", span: 2 };
      case "postalCode":
        return { name, label: POSTAL_LABELS[data?.zipNameType ?? ADDRESS_DEFAULTS.zipNameType] ?? "Postal code", required: require.includes("Z"), autoComplete: "postal-code", ...(postalCodeExample ? { example: postalCodeExample } : {}), span: 1 };
      case "sortingCode":
        return { name, label: "Sorting code", required: require.includes("X"), span: 1 };
    }
  };

  const rows: AddressFieldSpec[][] = [];
  for (const line of fmt.split("%n")) {
    const row: AddressFieldSpec[] = [];
    for (const [, token] of line.matchAll(/%([A-Z])/g)) {
      if (token === "A") {
        const street = [spec("street")];
        if (houseNumber === "separate") {
          street.push(spec("houseNumber"));
          if (HOUSE_NUMBER_ADDITION_COUNTRIES.includes(code)) street.push(spec("houseNumberAddition"));
        }
        // The street line starts its own row; anything after it on the same format line follows on the next.
        if (row.length) rows.push(row.splice(0));
        rows.push(street);
        if (lineCount >= 2) rows.push([spec("addressLine2")]);
        if (lineCount >= 3) rows.push([spec("addressLine3")]);
      } else if (TOKEN_FIELDS[token!]) {
        row.push(spec(TOKEN_FIELDS[token!]!));
      }
    }
    if (row.length) rows.push(row);
  }
  // App rules: required and length overrides, then hidden and optional fields drop out.
  const shownRows: AddressFieldSpec[][] = [];
  for (const row of rows) {
    const kept: AddressFieldSpec[] = [];
    for (const field of row) {
      const rule = options.fields?.[field.name];
      const next: AddressFieldSpec = { ...field, ...(rule?.required === undefined ? {} : { required: rule.required }), ...(rule?.maxLength ? { maxLength: rule.maxLength } : {}) };
      const hidden = rule?.hidden ?? (options.optionalFields === "hide" && !next.required);
      if (!hidden) kept.push(next);
    }
    if (kept.length) shownRows.push(kept);
  }
  // A lone field takes the whole row.
  for (const row of shownRows) if (row.length === 1) row[0] = { ...row[0]!, span: 3 };

  const hasState = shownRows.some((row) => row.some((field) => field.name === "state"));
  const subdivisions = hasState && options.stateList !== false
    ? (data?.subdivisions ?? []).map(([key, name, isoCode]) => ({ key, name: name ?? key, ...(isoCode ? { isoCode } : {}) }))
    : [];
  return {
    country: code,
    isKnownCountry: Boolean(data),
    rows: shownRows,
    fields: shownRows.flat(),
    houseNumber,
    ...(postalPattern(data) ? { postalCodePattern: postalPattern(data)! } : {}),
    ...(postalCodeExample ? { postalCodeExample } : {}),
    subdivisions,
    stateValue: options.stateValue ?? "key",
  };
}

/** The form of a subdivision that `stateValue` stores; a subdivision without an ISO code falls back to its key. */
export function subdivisionValue(subdivision: AddressSubdivision, stateValue: AddressStateValue = "key"): string {
  if (stateValue === "name") return subdivision.name;
  if (stateValue === "isoCode") return subdivision.isoCode ?? subdivision.key;
  return subdivision.key;
}

/** Trims, collapses inner whitespace and upper-cases a postcode (`" 1234ab "` → `"1234AB"`). */
export function normalizePostcode(value: string): string {
  return value.trim().replace(/\s+/g, " ").toUpperCase();
}

/**
 * Whether `value` is a well-formed postcode for the country (Google's pattern, whole value,
 * case-insensitive, surrounding spaces ignored). Empty is `false`; a country without a pattern
 * accepts any non-empty value.
 */
export function validatePostcode(country: AddressCountry, value: string): boolean {
  const postcode = normalizePostcode(value);
  if (!postcode) return false;
  const pattern = postalPattern(dataFor(country));
  return pattern ? pattern.test(postcode) : true;
}

/** The subdivision a stored state value names: its key, ISO code or name (case-insensitive). */
export function findSubdivision(country: AddressCountry, state: string): AddressSubdivision | undefined {
  const wanted = state.trim().toLocaleLowerCase();
  if (!wanted) return undefined;
  return addressFormatFor(country).subdivisions.find((entry) =>
    [entry.key, entry.name, entry.isoCode].some((candidate) => candidate?.toLocaleLowerCase() === wanted));
}

/** One problem `validateAddress` found. */
export interface AddressIssue {
  field: AddressFieldName | "country";
  /**
   * `required`: empty but required; `invalid`: postcode pattern or unknown state; `tooLong`: more
   * characters than the field's `maxLength` (from `AddressFormatOptions.fields`); `mismatch`: a
   * state that the postcode is not in (US: "10001" with California), on the state.
   */
  reason: "required" | "invalid" | "tooLong" | "mismatch";
  /** The limit that was exceeded, for `tooLong`. */
  maxLength?: number;
  /** For `mismatch`: the name of the state the postcode is in, e.g. `"New York"`. */
  expected?: string;
}

/**
 * Validates an address against its country's rules and the app's `fields` rules: required fields,
 * lengths, postcode pattern and state list. Fields the form doesn't show are ignored. Returns `[]`
 * when valid. A state passes as its key, ISO code or name whatever `stateValue` is; `normalizeAddress`
 * rewrites it to the stored form.
 */
export function validateAddress(value: AddressValue, options: AddressFormatOptions = {}): AddressIssue[] {
  if (!filled(value.country)) return [{ field: "country", reason: "required" }];
  const format = addressFormatFor(value.country, options);
  const issues: AddressIssue[] = [];
  for (const field of format.fields) {
    const text = value[field.name] ?? "";
    if (!filled(text)) {
      if (field.required) issues.push({ field: field.name, reason: "required" });
    } else if (field.maxLength && text.trim().length > field.maxLength) {
      issues.push({ field: field.name, reason: "tooLong", maxLength: field.maxLength });
    } else if (field.name === "postalCode" && !validatePostcode(format.country, text)) {
      issues.push({ field: field.name, reason: "invalid" });
    } else if (field.name === "state" && format.subdivisions.length && !findSubdivision(format.country, text)) {
      issues.push({ field: field.name, reason: "invalid" });
    }
  }
  const mismatch = issues.length ? undefined : stateMismatch(format.country, value);
  if (mismatch) issues.push(mismatch);
  return issues;
}

/**
 * A state that its ZIP code is not in, for a US address whose postcode and state are both valid:
 * 10001 is New York, so 10001 with California is a mistake. A ZIP code that crosses a state line
 * accepts each of its states; a prefix the table does not know is not checked.
 */
function stateMismatch(country: AddressCountry, value: AddressValue): AddressIssue | undefined {
  if (country !== "US") return undefined;
  const state = findSubdivision(country, value.state ?? "");
  const allowed = usZipStates(normalizePostcode(value.postalCode ?? ""));
  if (!state || !allowed || allowed.includes(state.key)) return undefined;
  const expected = findSubdivision(country, allowed[0] ?? "");
  return { field: "state", reason: "mismatch", ...(expected ? { expected: expected.name } : {}) };
}

/**
 * Moves an address to another country: keeps what still applies, folds a separate house number
 * into the street line (or leaves it for the person to split), and drops a state the new country
 * doesn't have and fields its form doesn't show.
 */
export function changeAddressCountry(value: AddressValue, country: AddressCountry, options: AddressFormatOptions = {}): AddressValue {
  const before = addressFormatFor(value.country || "ZZ", options);
  const after = addressFormatFor(country, options);
  const next: AddressValue = { ...value, country: after.country };
  if (before.houseNumber === "separate" && after.houseNumber === "inline") {
    next.street = [value.street, value.houseNumber, value.houseNumberAddition].map((part) => (part ?? "").trim()).filter(Boolean).join(" ");
  }
  const shown = new Set<AddressFieldName>(after.fields.map((field) => field.name));
  for (const name of Object.keys(next) as Array<keyof AddressValue>) {
    if (name !== "country" && !shown.has(name)) delete next[name];
  }
  if (next.state && after.subdivisions.length) {
    const match = findSubdivision(after.country, next.state);
    if (match) next.state = subdivisionValue(match, after.stateValue);
    else delete next.state;
  }
  return next;
}

/**
 * The address as an app would store it: parts trimmed (the postcode also normalized like
 * `normalizePostcode`), empty parts and parts the form doesn't show dropped, and a state from the
 * country's list rewritten to the `stateValue` form. Pure; run it on the server before saving.
 */
export function normalizeAddress(value: AddressValue, options: AddressFormatOptions = {}): AddressValue {
  const format = addressFormatFor(value.country || "ZZ", options);
  const next: AddressValue = { country: filled(value.country) ? format.country : "" };
  for (const field of format.fields) {
    const text = (value[field.name] ?? "").trim();
    if (text) next[field.name] = field.name === "postalCode" ? normalizePostcode(text) : text;
  }
  if (next.state && format.subdivisions.length) {
    const match = findSubdivision(format.country, next.state);
    if (match) next.state = subdivisionValue(match, format.stateValue);
  }
  return next;
}

/**
 * The address as printed lines in the country's order (no recipient or company lines), with the
 * parts Google marks as upper-case upper-cased. Empty parts and lines are skipped.
 */
export function formatAddressLines(value: AddressValue, options: AddressFormatOptions = {}): string[] {
  const code = upper(value.country);
  const data = dataFor(code);
  const fmt = data?.fmt ?? ADDRESS_DEFAULTS.fmt;
  const uppers = data?.upper ?? ADDRESS_DEFAULTS.upper;
  const format = addressFormatFor(code, options);
  const part = (token: string, text: string | undefined) => {
    const trimmed = (text ?? "").trim();
    return uppers.includes(token) ? trimmed.toLocaleUpperCase() : trimmed;
  };
  const streetLine = format.houseNumber === "separate"
    ? [value.street, value.houseNumber, value.houseNumberAddition].map((piece) => (piece ?? "").trim()).filter(Boolean).join(" ")
    : (value.street ?? "").trim();
  const lines: string[] = [];
  for (const line of fmt.split("%n")) {
    if (/^\s*%[NO]\s*$/.test(line)) continue;
    if (line.includes("%A")) {
      for (const text of [part("A", streetLine), part("A", value.addressLine2), part("A", value.addressLine3)]) if (text) lines.push(text);
      // Parts after the street on the same format line (JP "%A, %S") join the street line.
      const rest = line.replace(/.*%A/, "");
      const [tail] = renderLine(rest);
      if (tail && lines.length) lines[lines.length - 1] += `${/^[^%]*/.exec(rest)![0]}${tail}`;
      else if (tail) lines.push(tail);
      continue;
    }
    lines.push(...renderLine(line));
  }
  return lines;

  function renderLine(line: string): string[] {
    const filledTokens = [...line.matchAll(/%([A-Z])/g)].filter(([, token]) => TOKEN_FIELDS[token!] && filled(value[TOKEN_FIELDS[token!]!]));
    if (!filledTokens.length) return [];
    let text = "";
    let pending = "";
    let cursor = 0;
    for (const match of line.matchAll(/%([A-Z])/g)) {
      const literal = line.slice(cursor, match.index);
      cursor = match.index! + match[0].length;
      const field = TOKEN_FIELDS[match[1]!];
      const piece = field ? part(match[1]!, field === "state" ? (findSubdivision(code, value.state ?? "")?.key ?? value.state) : value[field]) : "";
      // A separator next to an empty part goes with it: "%C, %S %Z" without a state reads "City 12345".
      pending = piece ? pending + literal : "";
      if (!piece) continue;
      text += (text ? pending : pending.replace(/^[\s,]+/, "")) + piece;
      pending = "";
    }
    return text.trim() ? [text.trim()] : [];
  }
}
