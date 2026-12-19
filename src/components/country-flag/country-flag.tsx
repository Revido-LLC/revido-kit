"use client";

import { useSyncExternalStore, type ComponentPropsWithoutRef, type JSX, type Ref } from "react";
import { cn } from "../../lib/cn";
import type { CountryFlagSize } from "./country-flag-sizes";
import { hasCountryFlag } from "./has-country-flag";

/** 16 · 20 · 24 px wide; the height follows the 3:2 flag ratio. */
const SIZE: Record<CountryFlagSize, string> = {
  sm: "w-(--size-step-4)",
  md: "w-(--size-step-5)",
  lg: "w-(--size-step-6)",
};

type FlagComponent = (props: { className?: string }) => JSX.Element;
type Flags = Record<string, FlagComponent | undefined>;

// The drawings are ~330 KB in one module. Every option row can show a flag, so a static import would put them in each
// app that uses a Select or Menu. They load once, when the first known flag is on screen.
let flags: Flags | undefined;
let loading = false;
const listeners = new Set<() => void>();

function loadFlags() {
  if (flags || loading) return;
  loading = true;
  import("country-flag-icons/react/3x2").then(
    (loaded) => {
      flags = loaded as unknown as Flags;
      listeners.forEach((notify) => notify());
    },
    // The frame stays empty; the next flag that mounts, or the connection coming back, tries again. That works where the
    // bundler loads chunks itself (Next). With native import() (Vite), Chromium remembers the failure until a page reload.
    () => {
      loading = false;
      window.addEventListener("online", loadFlags, { once: true });
    },
  );
}

function subscribeFlags(listener: () => void) {
  listeners.add(listener);
  loadFlags();
  return () => { listeners.delete(listener); };
}
const subscribeNothing = () => () => {};
const getFlags = () => flags;
const getServerFlags = () => undefined;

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
 * (`aria-hidden`); the country name next to it is the accessible label. The drawings load when the first
 * flag is shown; until then, and for an unknown code, it renders an empty box of the same size so rows stay aligned. Not for a standalone image: it has no text alternative.
 */
export function CountryFlag({ country, size = "sm", className, ref, ...props }: CountryFlagProps) {
  const code = country.toUpperCase();
  const known = hasCountryFlag(code);
  const loaded = useSyncExternalStore(known ? subscribeFlags : subscribeNothing, getFlags, getServerFlags);
  const Flag = known ? loaded?.[code] : undefined;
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
