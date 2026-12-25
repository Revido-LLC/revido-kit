import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, CSSProperties } from "react";
import { cn } from "../../lib/cn";
import { surfaceTier } from "../../lib/surface-styles";

/** The parts of a self-padded Card leave the padding to it. */
const PADDED_PARTS = "*:data-[slot=card-header]:p-0 *:data-[slot=card-content]:p-0 *:data-[slot=card-footer]:p-0";

/** Card surface classes, exported for elements that must look like a Card. */
export const cardVariants = cva(
  // shadow-card is a soft warm shadow in light mode and none in dark mode (token).
  `flex flex-col rounded-card border border-border ${surfaceTier.raised} text-card-foreground shadow-card`,
  {
    variants: {
      /** Surface interaction treatment; use interactive when the card contains or opens a link or button. */
      variant: {
        default: "",
        interactive:
          "transition-[border-color,box-shadow,background-color] duration-(--duration-fast) ease-standard hover:border-border-strong active:bg-background-hover focus-within:border-ring focus-within:ring-2 focus-within:ring-ring motion-reduce:transition-none",
      },
      // A self-padded Card owns its padding: its header, body and footer drop their own (they would inset the content twice), and the Card spaces them.
      padding: { none: "", sm: `p-3 gap-3 ${PADDED_PARTS}`, md: `p-4 gap-4 ${PADDED_PARTS}`, lg: `p-6 gap-6 ${PADDED_PARTS}` },
    },
    defaultVariants: { variant: "default", padding: "none" },
  },
);

export interface CardProps extends ComponentProps<"div">, VariantProps<typeof cardVariants> {
  /** Self-padding: `none` (default; flush tables and lists), `sm` 12px, `md` 16px, `lg` 24px. Use instead of a `p-*` class. */
  padding?: VariantProps<typeof cardVariants>["padding"];
  /** Stored business-brand preview fill and contrasting text; ordinary surfaces use theme tokens. */
  colors?: { background: string; foreground: string };
  /** Stored entity-identification edge. Width 2 or 3 uses the existing border scale. */
  accent?: { color: string; width?: 2 | 3 };
}

export interface CardHeaderProps extends ComponentProps<"div"> {
  /** Stored brand pair for a preview banner; the rest of the Card retains its semantic surface. */
  colors?: { background: string; foreground: string };
}

function brandStyle(colors: CardProps["colors"], style: CSSProperties | undefined): CSSProperties | undefined {
  return colors ? { ...style, "--card-brand-background": colors.background, "--card-brand-foreground": colors.foreground } as CSSProperties : style;
}

const brandClasses = "bg-(--card-brand-background) text-(--card-brand-foreground) [&_[data-slot=card-title]]:text-inherit [&_[data-slot=card-description]]:text-inherit";

/**
 * A surface that groups related content: 8px radius, card background, 1px
 * border, soft shadow in light mode. `variant="interactive"` adds a hover
 * border for cards that open something (wrap or contain the link/button).
 *
 * Compose with CardHeader/CardTitle/CardDescription/CardAction/CardContent/
 * CardFooter. The Card itself has no padding, so raw children (tables, lists)
 * sit flush; for a self-padded tile use `padding` (`sm` 12px, `md` 16px, `lg` 24px)
 * instead of a `p-*` class. The parts own the rhythm — 24px (`p-6`) outer edge,
 * 16px between header and body: CardHeader `px-6 pt-6 pb-4`, CardContent
 * `px-6 pb-6`, CardFooter `px-6 pb-6`. Don't add `py-*`/`gap-*` on the Card
 * when using the parts (it double-pads); a Card with no CardHeader should give
 * its first CardContent `pt-6`.
 * Don't nest cards, and don't use one just to add a border around a list
 * (use a plain bordered container).
 */
export function Card({ className, variant, padding, colors, accent, style, ...props }: CardProps) {
  return (
    <div
      data-slot="card"
      data-variant={variant ?? "default"}
      data-padding={padding ?? "none"}
      className={cn(cardVariants({ variant, padding }), colors && brandClasses, accent && ["border-s-(--card-accent)", accent.width === 3 ? "border-s-3" : "border-s-2"], className)}
      style={{ ...brandStyle(colors, style), ...(accent ? { "--card-accent": accent.color } : {}) } as CSSProperties}
      {...props}
    />
  );
}

/** Title row of a Card; puts a CardAction in a right-hand column automatically. */
export function CardHeader({ className, colors, style, ...props }: CardHeaderProps) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-2 px-6 pt-6 pb-4 has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-6",
        colors && brandClasses,
        className,
      )}
      style={brandStyle(colors, style)}
      {...props}
    />
  );
}

export interface CardTitleProps extends ComponentProps<"div"> {
  /**
   * `default` (body size) for a small or dense card. `large` (16px) for a card that heads a
   * section of a page, such as a dashboard card with a list ("Recent shipments").
   */
  size?: "default" | "large";
}

/** Card heading text (semibold). Pass an `<h2>`/`<h3>` via children when the page outline needs one. */
export function CardTitle({ className, size = "default", ...props }: CardTitleProps) {
  return <div data-slot="card-title" data-size={size} className={cn("leading-none font-semibold wrap-anywhere text-foreground", size === "large" && "text-base", className)} {...props} />;
}

/** Secondary line under the CardTitle. */
export function CardDescription({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="card-description" className={cn("text-body wrap-anywhere text-foreground-tertiary", className)} {...props} />;
}

/** Top-right slot in a CardHeader for a button or menu. */
export function CardAction({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn("col-start-2 row-span-2 row-start-1 self-start justify-self-end", className)}
      {...props}
    />
  );
}

/**
 * Main body of a Card. Owns horizontal + bottom padding only (`px-6 pb-6`) so
 * it sits flush under CardHeader. Prefer CardHeader + CardTitle for titled
 * cards; if this is the first child (no CardHeader), pass `className="pt-6"`.
 */
export function CardContent({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="card-content" className={cn("px-6 pb-6", className)} {...props} />;
}

/**
 * Bottom row of a Card: actions, right-aligned, primary action last (rightmost).
 * Owns its bottom edge (`pb-6`); with a top border (`border-t`) it also gets
 * `pt-6` so the actions are centred between the rule and the card edge.
 */
export function CardFooter({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="card-footer" className={cn("flex items-center justify-end gap-2 px-6 pb-6 [.border-t]:pt-6", className)} {...props} />;
}
