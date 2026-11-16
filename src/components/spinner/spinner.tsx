

import { useKitMessages } from "../../providers/kit-messages";import type { HTMLAttributes } from "react";
import { cn } from "../../lib/cn";

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  /** `sm` 14px (inside buttons), `md` 16px, `lg` 24px. */
  size?: "sm" | "md" | "lg";
  /** Accessible name. Pass "" when a visible label already explains the wait. */
  label?: string;
}

const SIZES = { sm: "size-(--size-step-3-5)", md: "size-(--size-step-4)", lg: "size-(--size-step-6)" } as const;

/**
 * Indeterminate activity indicator. Use inside buttons and tiny inline waits;
 * page and panel loading uses Skeleton (layout-shaped placeholders) instead.
 */
export function Spinner({ size = "md", label: labelMessageOverride, className, ...props }: SpinnerProps) {
  const t = useKitMessages();
  const label = labelMessageOverride === undefined ? t("Loading") : labelMessageOverride;
  return (
    <span
      role={label ? "status" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      data-slot="spinner"
      className={cn("inline-flex shrink-0 items-center justify-center", className)}
      {...props}
    >
      <svg className={cn("animate-spin motion-reduce:animate-none", SIZES[size])} viewBox="0 0 16 16" fill="none">
        <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.75" />
        <path d="M14.5 8A6.5 6.5 0 0 0 8 1.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      </svg>
    </span>
  );
}
