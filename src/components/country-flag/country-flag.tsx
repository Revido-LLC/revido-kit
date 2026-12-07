import type { ComponentPropsWithoutRef, JSX, Ref } from "react";
import * as FLAG_MODULE from "country-flag-icons/react/3x2";
import { cn } from "../../lib/cn";

export const COUNTRY_FLAG_SIZES = ["sm", "md", "lg"] as const;
export type CountryFlagSize = (typeof COUNTRY_FLAG_SIZES)[number];

/** 16 · 20 · 24 px wide; the height follows the 3:2 flag ratio. */
const SIZE: Record<CountryFlagSize, string> = {
  sm: "w-(--size-step-4)",
  md: "w-(--size-step-5)",
  lg: "w-(--size-step-6)",
};

type FlagComponent = (props: { className?: string }) => JSX.Element;
const FLAGS = FLAG_MODULE as unknown as Record<string, FlagComponent | undefined>;

/** Whether the Kit has a flag for `country` (ISO 3166-1 alpha-2, any case). */
export function hasCountryFlag(country: string): boolean {
  return /^[A-Za-z]{2}$/.test(country) && FLAGS[country.toUpperCase()] !== undefined;
}

export interface CountryFlagProps extends Omit<ComponentPropsWithoutRef<"span">, "children" | "aria-hidden"> {
  ref?: Ref<HTMLSpanElement>;
  /** ISO 3166-1 alpha-2 code of the country to show, e.g. `"NL"`; case does not matter. */
  country: string;
  /** `sm` 16px wide (default, matches option rows), `md` 20px, `lg` 24px. */
  size?: CountryFlagSize;
}

/**
 * A small SVG country flag. Use it beside a country name (pickers, address and phone fields, tables).
 * It is SVG on purpose: emoji flags render as two letters on Windows. The flag is decorative
 * (`aria-hidden`); the country name next to it is the accessible label. An unknown code renders an
 * empty box of the same size so rows stay aligned. Not for a standalone image: it has no text alternative.
 */
export function CountryFlag({ country, size = "sm", className, ref, ...props }: CountryFlagProps) {
  const code = country.toUpperCase();
  const Flag = hasCountryFlag(code) ? FLAGS[code] : undefined;
  return (
    <span
      ref={ref}
      {...props}
      aria-hidden
      data-slot="country-flag"
      data-country={code}
      data-size={size}
      className={cn(
        "inline-flex aspect-3/2 shrink-0 overflow-hidden rounded-sm border border-border-subtle",
        !Flag && "bg-background-sunken",
        SIZE[size],
        className,
      )}
    >
      {Flag ? <Flag className="size-full" /> : null}
    </span>
  );
}
