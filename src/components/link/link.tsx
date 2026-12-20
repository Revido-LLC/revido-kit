"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { Link as AriaLink, type LinkProps as AriaLinkProps } from "react-aria-components";
import { cn } from "../../lib/cn";
import { actionIconColor } from "../../lib/control-styles";

const VARIANTS = {
  default:
    "text-primary-text hover:text-primary-text-hover [&:hover:not([data-disabled])]:text-primary-text-hover pressed:text-primary-text-hover pressed:opacity-80 active:text-primary-text-hover active:opacity-80",
  subtle:
    "text-foreground-secondary hover:text-foreground [&:hover:not([data-disabled])]:text-foreground pressed:text-foreground pressed:opacity-75 active:text-foreground active:opacity-75",
} as const;

// Type scale for inline links. `inherit` keeps the surrounding text; `label`
// matches `<Label>`'s default look (12px, medium, leading-none) so a link can sit
// in the same row as a field label.
const SIZES = {
  inherit: "",
  xs: "text-xs leading-4",
  sm: "text-body leading-5",
  label: "text-xs font-medium leading-none",
  md: "text-sm leading-5",
  body: "text-body leading-5",
  lg: "text-base leading-6",
} as const;

export type LinkSize = keyof typeof SIZES;

// `hover:` / `pressed:` come from tailwindcss-react-aria-components and map to
// React Aria's data-hovered / data-pressed (there is no `hovered:` variant).
//
// The underline is a 1px `currentColor` gradient painted along the bottom of the
// inline box whose `background-size` animates 0% → 100% from the left. Unlike an
// `::after` bar it follows wrapped lines (`box-decoration-clone`) and never needs
// `position: relative`. It stays full while hovered or pressed.
const UNDERLINE = [
  "bg-[linear-gradient(currentColor,currentColor)] bg-no-repeat box-decoration-clone",
  "bg-position-[0_100%] bg-size-[0%_1px] pb-px",
  "hover:bg-size-[100%_1px] pressed:bg-size-[100%_1px]",
].join(" ");

export interface LinkProps extends Omit<AriaLinkProps, "className" | "children"> {
  /** Content rendered inside the link; provide it when composing its body or slots. */
  children?: ReactNode;
  /** `default` cobalt text; `subtle` secondary text for dense UI and metadata. */
  variant?: keyof typeof VARIANTS;
  /** Type scale; `inherit` follows the surrounding text and `label` matches a field `<Label>`. */
  size?: LinkSize;
  /** Show the animated underline. Set to false for wordmarks and labelled navigation. */
  underline?: boolean;
  /**
   * Opens in a new tab with `rel="noopener noreferrer"` and a ↗ icon.
   * Defaults to true for absolute `http(s)://` hrefs.
   */
  external?: boolean;
  className?: string;
}

const ABSOLUTE = /^https?:\/\//i;

/**
 * Inline text navigation. In-app hrefs go through the Kit router (client-side
 * in Next via NextKitProvider); external links open in a new tab with a ↗.
 *
 * Use in text, tables and metadata. Not for actions (use `Button`) or
 * navigation that should look like a button (use `<Button href>`).
 */
export function Link({ variant = "default", size = "inherit", underline = true, external, href, target, rel, className, children, ...props }: LinkProps) {
  const t = useKitMessages();
  const isExternal = external ?? (href !== undefined && ABSOLUTE.test(href));
  return (
    <AriaLink
      href={href}
      target={isExternal ? (target ?? "_blank") : target}
      rel={isExternal ? (rel ?? "noopener noreferrer") : rel}
      data-slot="link"
      data-variant={variant}
      data-size={size}
      className={cn(
        "cursor-pointer rounded-sm outline-none",
        "focus-visible:ring-3 focus-visible:ring-ring/28 [&:focus-visible]:ring-3 [&:focus-visible]:ring-ring/28",
        // An <a> has no native disabled attribute, so React Aria's `isDisabled`
        // arrives as data-disabled; keep both selectors so either state is inert.
        "disabled:pointer-events-none disabled:cursor-default disabled:opacity-50",
        "data-disabled:pointer-events-none data-disabled:cursor-default data-disabled:opacity-50",
        VARIANTS[variant],
        SIZES[size],
        actionIconColor,
        underline && UNDERLINE,
        underline ? "transition-[color,background-color,opacity,background-size,box-shadow]" : "transition-[color,background-color,opacity,box-shadow]",
        "duration-(--duration-fast) ease-standard pressed:opacity-70 active:opacity-70 motion-reduce:transition-none",
        className,
      )}
      {...props}
    >
      {children}
      {isExternal ? (
        <>
          <ArrowUpRight aria-hidden className="ps-0.5 inline-block size-(--size-step-3-5) align-middle" />
          <span className="sr-only"> {t("(opens in a new tab)")}</span>
        </>
      ) : null}
    </AriaLink>
  );
}
