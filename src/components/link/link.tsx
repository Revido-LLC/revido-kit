"use client";

import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { Link as AriaLink, type LinkProps as AriaLinkProps } from "react-aria-components";
import { cn } from "../../lib/cn";

const VARIANTS = {
  default: "text-primary-text hovered:underline",
  subtle: "text-foreground-secondary hovered:text-foreground hovered:underline",
} as const;

export interface LinkProps extends Omit<AriaLinkProps, "className" | "children"> {
  children?: ReactNode;
  /** `default` cobalt text; `subtle` secondary text for dense UI and metadata. */
  variant?: keyof typeof VARIANTS;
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
export function Link({ variant = "default", external, href, target, rel, className, children, ...props }: LinkProps) {
  const isExternal = external ?? (href !== undefined && ABSOLUTE.test(href));
  return (
    <AriaLink
      href={href}
      target={isExternal ? (target ?? "_blank") : target}
      rel={isExternal ? (rel ?? "noopener noreferrer") : rel}
      data-slot="link"
      data-variant={variant}
      className={cn(
        "cursor-pointer rounded-sm underline-offset-4 outline-none transition-colors duration-(--duration-fast)",
        "focus-visible:ring-3 focus-visible:ring-ring/35 disabled:cursor-default disabled:opacity-50",
        VARIANTS[variant],
        className,
      )}
      {...props}
    >
      {children}
      {isExternal ? (
        <>
          <ArrowUpRight aria-hidden className="ml-0.5 inline-block size-3.5 align-middle" />
          <span className="sr-only"> (opens in a new tab)</span>
        </>
      ) : null}
    </AriaLink>
  );
}
