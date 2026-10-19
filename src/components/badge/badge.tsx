import { cva } from "class-variance-authority";
import type { HTMLAttributes, Ref } from "react";
import { cn } from "../../lib/cn";

export const BADGE_TONES = ["neutral", "primary", "success", "warning", "danger", "info"] as const;
export type BadgeTone = (typeof BADGE_TONES)[number];

export const BADGE_VARIANTS = ["soft", "outline", "dot"] as const;
/** Kit variants plus the deprecated shadcn names the ERP still uses. */
export type BadgeVariant = (typeof BADGE_VARIANTS)[number] | "default" | "secondary" | "destructive";

export type BadgeSize = "sm" | "md";

/** Deprecated shadcn variants → Kit look. An explicit `tone` still wins. */
const LEGACY: Record<"default" | "secondary" | "destructive", { variant: "soft"; tone: BadgeTone }> = {
  default: { variant: "soft", tone: "primary" },
  secondary: { variant: "soft", tone: "neutral" },
  destructive: { variant: "soft", tone: "danger" },
};

const SOFT: Record<BadgeTone, string> = {
  neutral: "bg-background-active text-foreground-secondary",
  primary: "bg-primary-subtle text-primary-text",
  success: "bg-success-subtle text-success",
  warning: "bg-warning-subtle text-warning",
  danger: "bg-destructive-subtle text-destructive",
  info: "bg-info-subtle text-info",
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
  neutral: "bg-foreground-quaternary",
  primary: "bg-primary",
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
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3",
  ],
  {
    variants: {
      size: {
        sm: "h-5 px-1.5 text-2xs",
        md: "h-6 px-2 text-xs",
      },
    },
    defaultVariants: { size: "md" },
  },
);

/** Resolve deprecated variants to `{ variant, tone }` in Kit terms. */
function resolve(variant: BadgeVariant | null | undefined, tone: BadgeTone | null | undefined) {
  if (variant && variant in LEGACY) {
    const legacy = LEGACY[variant as keyof typeof LEGACY];
    return { variant: legacy.variant, tone: tone ?? legacy.tone };
  }
  return { variant: (variant ?? "soft") as (typeof BADGE_VARIANTS)[number], tone: tone ?? "neutral" };
}

/**
 * Badge class names. Exported so a non-badge element (e.g. a link chip) can
 * look like a Badge. Accepts the deprecated shadcn variant names too.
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
   * + neutral label). Deprecated: `default` → primary soft, `secondary` →
   * neutral soft, `destructive` → danger soft.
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
        <span aria-hidden data-slot="badge-dot" className={cn("size-1.5 shrink-0 rounded-pill", DOT[resolved.tone])} />
      )}
      {children}
    </span>
  );
}
