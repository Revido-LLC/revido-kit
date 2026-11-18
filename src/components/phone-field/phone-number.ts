// No "use client": servers validate phone numbers with the same rules PhoneField uses. Keep this
// module free of React and of imports from client modules (phone-number.test.ts walks its imports).
//
// `libphonenumber-js/max` rather than `/min`: min metadata only checks a number's length, so it
// accepts unallocated ranges (NL 069…, 081…, 099…) that are exactly what typos look like. Max checks
// the real number patterns for about 20 kB more gzip, and only when PhoneField or these helpers are imported.
//
// The metadata is passed explicitly to the `core` functions instead of importing `libphonenumber-js/max`,
// which requires its JSON internally: some CommonJS loaders (tsx running a Node script) return that
// JSON as `{ default: data }`, and the library then throws on first use.
import {
  AsYouType,
  getCountries as coreGetCountries,
  getCountryCallingCode as coreGetCountryCallingCode,
  parsePhoneNumberFromString as coreParsePhoneNumberFromString,
  type CountryCode,
  type MetadataJson,
} from "libphonenumber-js/core";
import rawMetadata from "libphonenumber-js/metadata.max";

/** The metadata object, unwrapped when a CommonJS loader delivered the JSON module as `{ default: data }`. */
const metadata = (("countries" in rawMetadata ? rawMetadata : (rawMetadata as { default: MetadataJson }).default)) as MetadataJson;
const getCountries = () => coreGetCountries(metadata);
const getCountryCallingCode = (country: CountryCode) => coreGetCountryCallingCode(country, metadata);
const parsePhoneNumberFromString = (text: string, country?: CountryCode) => coreParsePhoneNumberFromString(text, country ?? {}, metadata);

/** ISO 3166-1 alpha-2 region code that has a dialling code, e.g. `"NL"`, `"GB"`, `"US"`. */
export type PhoneCountryCode = CountryCode;

/** A phone number split into the parts forms and servers need; plain data, safe to serialize. */
export interface ParsedPhoneNumber {
  /** E.164, e.g. `"+31612345678"`. */
  e164: string;
  /** The region the number belongs to, when the dialling code and digits identify one. */
  country?: PhoneCountryCode;
  /** Dialling code without `+`, e.g. `"31"`. */
  countryCallingCode: string;
  /** Significant national digits without the trunk prefix, e.g. `"612345678"`. */
  nationalNumber: string;
  /** The digits match a real number range for the region (not only a plausible length). */
  isValid: boolean;
  /** National format, e.g. `"06 12345678"`. */
  national: string;
  /** International format, e.g. `"+31 6 12345678"`. */
  international: string;
}

const COUNTRIES = new Set<string>(getCountries());

/** True when `code` is a region PhoneField and the helpers know a dialling code for. */
export function isPhoneCountryCode(code: unknown): code is PhoneCountryCode {
  return typeof code === "string" && COUNTRIES.has(code);
}

/** Every supported region code (alphabetical). */
export function getPhoneCountries(): PhoneCountryCode[] {
  return getCountries();
}

/** Dialling code without `+` for a region, e.g. `"31"` for `"NL"`. */
export function getPhoneCallingCode(country: PhoneCountryCode): string {
  return getCountryCallingCode(country);
}

/** `00` international prefix and a pasted `tel:` link both become a leading `+`; other characters stay. */
function normalizeInput(input: string): string {
  const trimmed = input.trim().replace(/^tel:/i, "");
  return trimmed.replace(/^00/, "+");
}

/**
 * Parse what a person typed or pasted (`"06 12345678"`, `"+44 20 7946 0958"`, `"0031 6 …"`).
 * National numbers use `defaultCountry`; international ones carry their own dialling code.
 * Returns `null` for empty or unparseable input; never throws.
 */
export function parsePhoneNumber(input: string, defaultCountry?: PhoneCountryCode): ParsedPhoneNumber | null {
  const text = normalizeInput(input ?? "");
  if (!/\d/.test(text)) return null;
  const parsed = parsePhoneNumberFromString(text, isPhoneCountryCode(defaultCountry) ? defaultCountry : undefined);
  if (!parsed) return null;
  return {
    e164: parsed.number,
    ...(parsed.country ? { country: parsed.country } : {}),
    countryCallingCode: parsed.countryCallingCode,
    nationalNumber: parsed.nationalNumber,
    isValid: parsed.isValid(),
    national: parsed.formatNational(),
    international: parsed.formatInternational(),
  };
}

/**
 * The validation PhoneField shows: a real number for its region. Pass an E.164 value, or national
 * input with its `defaultCountry`. Empty input is not valid; make the field optional yourself.
 */
export function isValidPhoneNumber(input: string, defaultCountry?: PhoneCountryCode): boolean {
  return parsePhoneNumber(input, defaultCountry)?.isValid ?? false;
}

/** Result of formatting partial input as the person types. @internal PhoneField's formatter. */
export interface PhoneInputState {
  /** Display text, e.g. `"06 12345678"` or `"+44 20 7946"`. */
  text: string;
  /** E.164 of what is typed so far (may be incomplete), or `""` when there are no digits. */
  e164: string;
  /** Region identified by an international prefix, when the digits identify one. */
  country?: PhoneCountryCode;
  isValid: boolean;
}

/** Format partial input in the region's national format, or internationally after a `+`/`00`. @internal */
export function formatPhoneInput(input: string, country: PhoneCountryCode): PhoneInputState {
  // Keep digits and one leading +: letters and punctuation from pasted text never reach the formatter.
  const normalized = normalizeInput(input);
  const international = normalized.startsWith("+");
  const digits = normalized.replace(/\D/g, "");
  if (!digits) return { text: international ? "+" : "", e164: "", isValid: false };
  const formatter = international ? new AsYouType(undefined, metadata) : new AsYouType(country, metadata);
  const text = formatter.input(international ? `+${digits}` : digits);
  const number = formatter.getNumber();
  const detected = international ? number?.country ?? formatter.getCountry() : undefined;
  // An incomplete number still has an E.164 shape, so controlled forms see every keystroke.
  const callingCode = international ? formatter.getCallingCode() : getCountryCallingCode(country);
  const e164 = number?.number ?? (international ? `+${digits}` : callingCode ? `+${callingCode}${digits.replace(/^0+/, "")}` : "");
  return {
    text,
    e164,
    ...(detected && isPhoneCountryCode(detected) ? { country: detected } : {}),
    isValid: number?.isValid() ?? false,
  };
}
