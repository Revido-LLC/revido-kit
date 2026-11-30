"use client";

import { Search } from "lucide-react";
import { cn } from "../../lib/cn";
import { Button, type ButtonProps } from "../button/button";
import { KbdGroup } from "../kbd/kbd";

/** Container widths (Tailwind's container scale, rem) from which a SearchTrigger shows its label. */
export type SearchTriggerExpandFrom = "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl";
/** Expanded width: 12rem, 16rem or 20rem. */
export type SearchTriggerWidth = "sm" | "md" | "lg";

// Literal class strings, so Tailwind finds them: it drops anything it cannot see in the source.
const EXPANDED_ROOT: Record<SearchTriggerExpandFrom, string> = {
  md: "@md:justify-start! @md:gap-2 @md:rounded-control @md:px-3! @md:aspect-auto!",
  lg: "@lg:justify-start! @lg:gap-2 @lg:rounded-control @lg:px-3! @lg:aspect-auto!",
  xl: "@xl:justify-start! @xl:gap-2 @xl:rounded-control @xl:px-3! @xl:aspect-auto!",
  "2xl": "@2xl:justify-start! @2xl:gap-2 @2xl:rounded-control @2xl:px-3! @2xl:aspect-auto!",
  "3xl": "@3xl:justify-start! @3xl:gap-2 @3xl:rounded-control @3xl:px-3! @3xl:aspect-auto!",
  "4xl": "@4xl:justify-start! @4xl:gap-2 @4xl:rounded-control @4xl:px-3! @4xl:aspect-auto!",
  "5xl": "@5xl:justify-start! @5xl:gap-2 @5xl:rounded-control @5xl:px-3! @5xl:aspect-auto!",
};
const EXPANDED_LABEL: Record<SearchTriggerExpandFrom, string> = {
  md: "hidden @md:inline",
  lg: "hidden @lg:inline",
  xl: "hidden @xl:inline",
  "2xl": "hidden @2xl:inline",
  "3xl": "hidden @3xl:inline",
  "4xl": "hidden @4xl:inline",
  "5xl": "hidden @5xl:inline",
};
const EXPANDED_KBD: Record<SearchTriggerExpandFrom, string> = {
  md: "hidden @md:inline-flex",
  lg: "hidden @lg:inline-flex",
  xl: "hidden @xl:inline-flex",
  "2xl": "hidden @2xl:inline-flex",
  "3xl": "hidden @3xl:inline-flex",
  "4xl": "hidden @4xl:inline-flex",
  "5xl": "hidden @5xl:inline-flex",
};
const EXPANDED_WIDTH: Record<`${SearchTriggerExpandFrom}-${SearchTriggerWidth}`, string> = {
  "md-sm": "@md:w-(--size-step-48)",
  "md-md": "@md:w-(--size-step-64)",
  "md-lg": "@md:w-(--size-step-80)",
  "lg-sm": "@lg:w-(--size-step-48)",
  "lg-md": "@lg:w-(--size-step-64)",
  "lg-lg": "@lg:w-(--size-step-80)",
  "xl-sm": "@xl:w-(--size-step-48)",
  "xl-md": "@xl:w-(--size-step-64)",
  "xl-lg": "@xl:w-(--size-step-80)",
  "2xl-sm": "@2xl:w-(--size-step-48)",
  "2xl-md": "@2xl:w-(--size-step-64)",
  "2xl-lg": "@2xl:w-(--size-step-80)",
  "3xl-sm": "@3xl:w-(--size-step-48)",
  "3xl-md": "@3xl:w-(--size-step-64)",
  "3xl-lg": "@3xl:w-(--size-step-80)",
  "4xl-sm": "@4xl:w-(--size-step-48)",
  "4xl-md": "@4xl:w-(--size-step-64)",
  "4xl-lg": "@4xl:w-(--size-step-80)",
  "5xl-sm": "@5xl:w-(--size-step-48)",
  "5xl-md": "@5xl:w-(--size-step-64)",
  "5xl-lg": "@5xl:w-(--size-step-80)",
};

export interface SearchTriggerProps extends Omit<ButtonProps, "children" | "size" | "variant" | "shape" | "asChild" | "aria-label"> {
  /** The visible label when expanded and the accessible name at every width ("Search Revido"). */
  label: string;
  /** Shortcut hint shown as keycaps when expanded, e.g. `mod+k` (platform-aware). It does not register the shortcut. */
  shortcut?: string;
  /**
   * The nearest query container width (a PageBar, or any `@container`) from which the trigger expands from an icon-only
   * circle to a search-field-shaped button. Below it the trigger is exactly an `icon-sm` Button: square, centred, no padding.
   * @default "2xl"
   */
  expandFrom?: SearchTriggerExpandFrom;
  /** Expanded width: `sm` 12rem, `md` 16rem, `lg` 20rem. @default "md" */
  width?: SearchTriggerWidth;
}

/**
 * The global search front door: a circle with a centred search icon that, when its container is wide enough, grows into a
 * field-shaped button with the label and a shortcut hint. The collapse is a container query, so it follows the bar or panel
 * it sits in, not the viewport. Collapsed it is the same box as `Button size="icon-sm"`; the accessible name is `label` at
 * every width; the hint is hidden when collapsed. It opens your command palette or search (`onPress`); it owns no search data.
 *
 * Put it in `PageBar`'s `search` slot, or in any element with a container (`@container`). Use `CommandTrigger` for an
 * always-expanded, field-shaped trigger that never collapses.
 */
export function SearchTrigger({ label, shortcut, expandFrom = "2xl", width = "md", className, ...props }: SearchTriggerProps) {
  return (
    <Button
      {...props}
      variant="outline"
      size="icon-sm"
      data-search-trigger=""
      aria-label={label}
      aria-haspopup="dialog"
      className={cn(
        // The `!` expanded classes beat the icon-only rule (centred, no padding) that holds below the expand width.
        "min-w-0 border-input bg-background-control text-foreground-secondary hover:text-foreground",
        EXPANDED_ROOT[expandFrom],
        EXPANDED_WIDTH[`${expandFrom}-${width}`],
        className,
      )}
    >
      <Search aria-hidden />
      <span data-slot="search-trigger-label" className={cn("min-w-0 flex-1 truncate text-start font-normal", EXPANDED_LABEL[expandFrom])}>{label}</span>
      {shortcut ? <span aria-hidden data-slot="search-trigger-shortcut" className={cn("shrink-0", EXPANDED_KBD[expandFrom])}><KbdGroup shortcut={shortcut} /></span> : null}
    </Button>
  );
}
