import { useMemo } from "react";
import { useLocale } from "react-aria-components";

/** Country names by ISO 3166-1 alpha-2 code: a record, or a function that returns nothing for a code it does not know. */
export type CountryNames = Readonly<Partial<Record<string, string>>> | ((code: string) => string | null | undefined);

/** The app's name for a country, else the browser's in the reader's language, else the code. @internal */
export function useCountryName(names: CountryNames | undefined): (code: string) => string {
  const { locale } = useLocale();
  return useMemo(() => {
    let own: Intl.DisplayNames | null = null;
    try { own = new Intl.DisplayNames([locale], { type: "region" }); } catch { /* A locale without region names falls back to the codes. */ }
    return (code) => (typeof names === "function" ? names(code) : names?.[code]) || own?.of(code) || code;
  }, [locale, names]);
}
