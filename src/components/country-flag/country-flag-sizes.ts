/** In its own file without "use client", so a server component reads the list itself and not a client reference. */
export const COUNTRY_FLAG_SIZES = ["sm", "md", "lg"] as const;
export type CountryFlagSize = (typeof COUNTRY_FLAG_SIZES)[number];
