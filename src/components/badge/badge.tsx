import { cva } from "class-variance-authority";
import type { HTMLAttributes, Ref } from "react";
import { cn } from "../../lib/cn";
import { labelSize, type LabelSize } from "../../lib/label-styles";

/** Status tones: they say what STATE something is in (done, due, failed...). */
export const BADGE_STATUS_TONES = ["neutral", "primary", "success", "warning", "danger", "info"] as const;
/**
 * Category tones: they say what KIND of thing a chip is (delivery type, destination, option...)
 * without implying a state. Four hues that are none of the status hues.
 */
export const BADGE_CATEGORY_TONES = ["category-1", "category-2", "category-3", "category-4"] as const;
export const BADGE_TONES = [...BADGE_STATUS_TONES, ...BADGE_CATEGORY_TONES] as const;
export type BadgeStatusTone = (typeof BADGE_STATUS_TONES)[number];
export type BadgeCategoryTone = (typeof BADGE_CATEGORY_TONES)[number];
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
  "category-1": "bg-badge-category-1 text-category-1",
  "category-2": "bg-badge-category-2 text-category-2",
  "category-3": "bg-badge-category-3 text-category-3",
  "category-4": "bg-badge-category-4 text-category-4",
};

const OUTLINE: Record<BadgeTone, string> = {
  neutral: "border-border text-foreground-secondary",
  primary: "border-primary/40 text-primary-text",
  success: "border-success/40 text-success",
  warning: "border-warning/40 text-warning",
  danger: "border-destructive/40 text-destructive",
  info: "border-info/40 text-info",
  "category-1": "border-category-1/40 text-category-1",
  "category-2": "border-category-2/40 text-category-2",
  "category-3": "border-category-3/40 text-category-3",
  "category-4": "border-category-4/40 text-category-4",
};

const DOT: Record<BadgeTone, string> = {
  neutral: "bg-foreground-quaternary",
  primary: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-destructive",
  info: "bg-info",
  "category-1": "bg-category-1",
  "category-2": "bg-category-2",
  "category-3": "bg-category-3",
  "category-4": "bg-category-4",
};

const badgeBase = cva(
  [
    // `border` is always present (transparent for soft) so a consumer can add
    // a border colour through className, as with the old shadcn Badge.
    "inline-flex w-fit shrink-0 items-center gap-1 whitespace-nowrap rounded-badge border border-transparent font-medium",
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
  /**
   * Colour role. Defaults to `neutral`. Status tones (`neutral`, `primary`, `success`, `warning`,
   * `danger`, `info`) mean state; category tones (`category-1`...`category-4`) mean kind and carry no
   * status meaning. The Kit does not name the categories: the app picks one tone per kind and keeps
   * it stable.
   */
  tone?: BadgeTone | null;
  /** `sm` 20px (dense tables), `md` 24px (default). */
  size?: BadgeSize | null;
}

/**
 * A small label: tint + text for a category, count or state. Corners follow
 * the theme's `radius.badge` (a pill unless the theme changes it).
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
