import { Children, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { chipSurface, chipText, chipTone, labelFrame, labelSize, labelTextOnly, type LabelSize } from "../../lib/chip-styles";
import { cn } from "../../lib/cn";
import { BadgeDot } from "./badge-dot";

/** Status tones: they say what STATE something is in (done, due, failed...). */
export const BADGE_STATUS_TONES = ["neutral", "primary", "success", "warning", "danger", "info"] as const;
/**
 * Category tones: they say what KIND of thing a chip is (delivery type, destination, option...)
 * without implying a state. A tone never changes its hue, so an app can store it.
 */
export const BADGE_CATEGORY_TONES = ["category-1", "category-2", "category-3", "category-4", "category-5", "category-6", "category-7", "category-8"] as const;
export const BADGE_TONES = [...BADGE_STATUS_TONES, ...BADGE_CATEGORY_TONES] as const;
export type BadgeStatusTone = (typeof BADGE_STATUS_TONES)[number];
export type BadgeCategoryTone = (typeof BADGE_CATEGORY_TONES)[number];
export type BadgeTone = (typeof BADGE_TONES)[number];

export const BADGE_VARIANTS = ["soft", "outline", "dot", "plain"] as const;
export type BadgeVariant = (typeof BADGE_VARIANTS)[number];

export type BadgeSize = LabelSize;

const SVG = "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--size-step-3)";

const LOOK: Record<BadgeVariant, (tone: BadgeTone) => string> = {
  // `border` is always present (transparent when it is not drawn), so every look has the same size.
  soft: (tone) => chipTone[tone].tint,
  outline: (tone) => chipTone[tone].line,
  dot: () => chipSurface.ring,
  plain: () => "border-transparent px-0 text-foreground",
};

/**
 * Badge class names. Exported so a non-badge element (e.g. a link chip) can
 * look like a Badge. It cannot draw a dot, so every tone is `soft` by default.
 */
export function badgeVariants({
  variant,
  tone,
  size,
}: { variant?: BadgeVariant | null; tone?: BadgeTone | null; size?: BadgeSize | null } = {}) {
  return cn(labelFrame, SVG, labelSize[size ?? "md"], LOOK[variant ?? "soft"](tone ?? "neutral"));
}

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  ref?: Ref<HTMLSpanElement>;
  /**
   * `soft` (tint), `outline`, `dot` (ring + colored dot) or `plain` (dot without ring, for
   * dense lists). Default `dot` for category tones, `soft` for status tones.
   */
  variant?: BadgeVariant | null;
  /**
   * Status tones mean state. Category tones (`category-1` to `category-8`) mean kind: pick one per
   * kind and keep it. Default `neutral`.
   */
  tone?: BadgeTone | null;
  /** `sm` 20px (dense tables), `md` 24px (default). */
  size?: BadgeSize | null;
  /** Icon or tiny picture before the text. Replaces the dot. Decorative. */
  icon?: ReactNode;
}

const isText = (node: ReactNode) => typeof node === "string" || typeof node === "number";

/**
 * A small read-only label. A category is a dot, ring and neutral text; a state
 * is a soft tint with text (and an icon) in the same hue, so the two never look
 * alike. Corners follow the theme's `radius.badge`.
 *
 * Use one Badge for every label instead of local `*Badge` stylings. For
 * work-item status use StatusLabel; for something people can press or remove
 * use Chip. Never communicate state with color alone: the text carries it.
 */
export function Badge({ className, variant: variantProp, tone: toneProp, size, icon, children, ref, ...props }: BadgeProps) {
  const tone = toneProp ?? "neutral";
  const variant = variantProp ?? (tone.startsWith("category") ? "dot" : "soft");
  const quiet = variant === "dot" || variant === "plain";
  const content = Children.toArray(children);
  const onlyText = content.length > 0 && content.every(isText);
  const hasIcon = icon != null && icon !== false;
  return (
    <span
      ref={ref}
      data-slot="badge"
      data-variant={variant}
      data-tone={tone}
      data-size={size ?? "md"}
      className={cn(badgeVariants({ variant, tone, size }), onlyText && !hasIcon && !quiet && labelTextOnly[size ?? "md"], className)}
      {...props}
    >
      {hasIcon ? (
        <span
          aria-hidden
          data-slot="badge-icon"
          className={cn(
            "inline-flex size-(--size-step-3-5) shrink-0 items-center justify-center",
            "[&>:is(img,svg,[data-slot=avatar])]:size-full [&>img]:rounded-pill [&>img]:object-cover",
            quiet && chipTone[tone].icon,
          )}
        >
          {icon}
        </span>
      ) : quiet ? <BadgeDot tone={tone} /> : null}
      {onlyText && (hasIcon || quiet) ? <span data-slot="badge-label" className={chipText}>{children}</span> : children}
    </span>
  );
}
