"use client";

import { useMemo, type ComponentProps, type ReactElement } from "react";
import { useLocale, type Key } from "react-aria-components";
import { getAddressCountries } from "../address-fields/address-format";
import type { Complete, NeedsHandler, NeedsInvalid, NeedsName } from "../../lib/complete-props";
import { useCountryName, type CountryNames } from "../../lib/country-names";
import { ComboBox } from "../combobox/combobox";
import { hasCountryFlag } from "../country-flag/has-country-flag";
import type { Option, OptionSection } from "../option/option";

export interface CountrySelectProps
  extends Omit<ComponentProps<typeof ComboBox>, "items" | "selectedKey" | "defaultSelectedKey" | "onSelectionChange" | "formValue" | "filter"> {
  /** The selected country as an ISO 3166-1 alpha-2 code (`"NL"`), or `null` for none (controlled). */
  value?: string | null;
  /** The initially selected country code (uncontrolled). */
  defaultValue?: string | null;
  /** Called with the new ISO alpha-2 code (upper case), or `null` when cleared. */
  onChange?: (country: string | null) => void;
  /** Restrict the list to these codes, in this order. Defaults to the countries the Kit knows addresses for, by localized name. */
  countries?: readonly string[];
  /** Codes pinned in a first group above the rest (e.g. the countries a shop ships to). Unknown codes are ignored. */
  preferredCountries?: readonly string[];
  /** Country names by ISO code, as a record or a function, for a language the browser has no names for. Countries left out keep the browser's name. */
  countryNames?: CountryNames;
}

/**
 * A searchable country picker: the flag shows on every option and before the selected name, the value
 * is the ISO alpha-2 code and names are localized with `Intl.DisplayNames` in the Kit locale. Type to
 * search by name or code. Use it for any "country" field outside a full address (customs country of
 * origin, shipping destinations, filters). In a postal address use AddressFields; for a dialling
 * code use PhoneField.
 */
export function CountrySelect<P extends CountrySelectProps>(props: Complete<P, CountrySelectProps, NeedsName<P> & NeedsHandler<P, "value", "onChange", "defaultValue"> & NeedsInvalid<P>>): ReactElement | null;
export function CountrySelect({ value, defaultValue, onChange, countries, preferredCountries, countryNames, ...props }: CountrySelectProps) {
  const { locale } = useLocale();
  const countryName = useCountryName(countryNames);
  const items = useMemo(() => {
    const listed = (countries ?? getAddressCountries()).map((code) => code.toUpperCase()).filter((code, index, list) => hasCountryFlag(code) && list.indexOf(code) === index);
    const option = (code: string): Option => {
      const name = countryName(code);
      return { id: code, label: name, keywords: [code], leading: { kind: "flag", country: code } };
    };
    const preferred = (preferredCountries ?? []).map((code) => code.toUpperCase()).filter((code, index, list) => listed.includes(code) && list.indexOf(code) === index);
    const pinned = new Set(preferred);
    const rest = listed.filter((code) => !pinned.has(code)).map(option);
    if (!countries) rest.sort((a, b) => a.label.localeCompare(b.label, locale));
    if (!preferred.length) return rest;
    const sections: OptionSection[] = [{ id: "preferred", options: preferred.map(option) }, { id: "all", options: rest }];
    return sections;
  }, [countries, countryName, locale, preferredCountries]);
  const key = (country: string | null | undefined) => (country ? country.toUpperCase() : null);
  return (
    <ComboBox
      menuTrigger="focus"
      {...props}
      items={items}
      formValue="key"
      {...(value !== undefined ? { selectedKey: key(value) } : {})}
      {...(defaultValue !== undefined ? { defaultSelectedKey: key(defaultValue) } : {})}
      onSelectionChange={(selected: Key | null) => onChange?.(selected === null ? null : String(selected))}
    />
  );
}
