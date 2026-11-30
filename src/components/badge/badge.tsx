import { cva } from "class-variance-authority";
import type { HTMLAttributes, Ref } from "react";
import { cn } from "../../lib/cn";
import { labelSize, type LabelSize } from "../../lib/label-styles";

export const BADGE_TONES = ["neutral", "primary", "success", "warning", "danger", "info"] as const;
export type BadgeTone = (typeof BADGE_TONES)[number];

export const BADGE_VARIANTS = ["soft", "outline", "dot"] as const;
export type BadgeVariant = (typeof BADGE_VARIANTS)[number];

export type BadgeSize = LabelSize;

const SOFT: Record<BadgeTone, string> = {
  neutral: "bg-badge-neutral text-foreground-secondary",
  primary: "bg-badge-primary text-primary-text",
  success: "bg-badge-success text-success",
  warning: "bg-badge-warning text-warning",
  danger: "bg-badge-danger text-destructive",
  info: "bg-badge-info text-info",
};

const OUTLINE: Record<BadgeTone, string> = {
  neutral: "border-border text-foreground-secondary",
  primary: "border-primary/40 text-primary-text",
  success: "border-success/40 text-success",
  warning: "border-warning/40 text-warning",
  danger: "border-destructive/40 text-destructive",
  info: "border-info/40 text-info",
};

const DOT: Record<BadgeTone, string> = {
  neutral: "bg-foreground-tertiary",
  primary: "bg-primary-text",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-destructive",
  info: "bg-info",
};

const badgeBase = cva(
  [
    // `border` is always present (transparent for soft) so a consumer can add
    // a border colour through className, as with the old shadcn Badge.
    "inline-flex w-fit shrink-0 items-center gap-1 whitespace-nowrap rounded-pill border border-transparent font-medium",
    "transition-colors duration-(--duration-fast) ease-standard",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--size-step-3)",
  ],
  {
    variants: {
      size: {
        sm: labelSize.sm,
        md: labelSize.md,
      },
    },
    defaultVariants: { size: "md" },
  },
);

/** Fill in the defaults: soft, neutral. */
function resolve(variant: BadgeVariant | null | undefined, tone: BadgeTone | null | undefined) {
  return { variant: variant ?? "soft", tone: tone ?? "neutral" };
}

/**
 * Badge class names. Exported so a non-badge element (e.g. a link chip) can
 * look like a Badge.
 */
export function badgeVariants({
  variant,
  tone,
  size,
}: { variant?: BadgeVariant | null; tone?: BadgeTone | null; size?: BadgeSize | null } = {}) {
  const resolved = resolve(variant, tone);
  return cn(
    badgeBase({ size }),
    resolved.variant === "soft" && SOFT[resolved.tone],
    resolved.variant === "outline" && OUTLINE[resolved.tone],
    resolved.variant === "dot" && "border-border text-foreground-secondary",
  );
}

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  ref?: Ref<HTMLSpanElement>;
  /**
   * `soft` (tint + coloured label, default), `outline`, or `dot` (coloured dot
   * + neutral label).
   */
  variant?: BadgeVariant | null;
  /** Colour role. Defaults to `neutral`. */
  tone?: BadgeTone | null;
  /** `sm` 20px (dense tables), `md` 24px (default). */
  size?: BadgeSize | null;
}

/**
 * A pill-shaped label: tint + text for a category, count or state.
 *
 * Use one Badge for every chip-like label instead of local `*Badge` stylings.
 * For work-item status use StatusLabel (icon + text); never communicate
 * state with colour alone — the label must carry the meaning.
 */
export function Badge({ className, variant, tone, size, children, ref, ...props }: BadgeProps) {
  const resolved = resolve(variant, tone);
  return (
    <span
      ref={ref}
      data-slot="badge"
      data-variant={resolved.variant}
      data-tone={resolved.tone}
      className={cn(badgeVariants({ variant, tone, size }), className)}
      {...props}
    >
      {resolved.variant === "dot" && (
        <span aria-hidden data-slot="badge-dot" className={cn("size-(--size-step-1-5) shrink-0 rounded-pill", DOT[resolved.tone])} />
      )}
      {children}
    </span>
  );
}
