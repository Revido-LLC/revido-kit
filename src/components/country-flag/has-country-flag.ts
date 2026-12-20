import { hasFlag } from "country-flag-icons";

/** Whether the Kit has a flag for `country` (ISO 3166-1 alpha-2, any case). Reads the list of codes, not the drawings. */
export function hasCountryFlag(country: string): boolean {
  return /^[A-Za-z]{2}$/.test(country) && hasFlag(country.toUpperCase());
}
