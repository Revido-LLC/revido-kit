import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, CSSProperties } from "react";
import { cn } from "../../lib/cn";
import { flattenChildren } from "../../lib/flatten-children";
import { cardSurface } from "../../lib/surface-styles";

/** The parts of a self-padded Card leave the padding to it. */
const PADDED_PARTS = "[--disclosure-inset:0px] *:data-[slot=card-header]:p-0 *:data-[slot=card-content]:p-0 *:data-[slot=card-footer]:p-0";

/** Card surface classes, exported for elements that must look like a Card. */
export const cardVariants = cva(
  // shadow-card is a soft warm shadow in light mode and none in dark mode (token).
  `flex flex-col ${cardSurface} text-card-foreground [--card-inset:var(--size-step-4)] md:[--card-inset:var(--size-step-6)]`,
  {
    variants: {
      /** Surface interaction treatment; use interactive when the card contains or opens a link or button. */
      variant: {
        default: "",
        interactive:
          "transition-[border-color,box-shadow,background-color] duration-(--duration-fast) ease-standard hover:border-border-strong active:bg-background-hover focus-within:border-ring focus-within:ring-2 focus-within:ring-ring motion-reduce:transition-none",
      },
      // A self-padded Card owns its padding: its header, body and footer drop their own (they would inset the content twice), and the Card spaces them.
      padding: { none: "[--disclosure-inset:initial]", sm: `p-3 gap-3 ${PADDED_PARTS}`, md: `p-4 gap-4 ${PADDED_PARTS}`, lg: `p-(--card-inset) gap-(--card-inset) ${PADDED_PARTS}` },
    },
    defaultVariants: { variant: "default", padding: "none" },
  },
);

export interface CardProps extends ComponentProps<"div">, VariantProps<typeof cardVariants> {
  /** Self-padding: `none` (default; flush tables and lists), `sm` 12px, `md` 16px, `lg` 24px (16px on a phone). Use instead of a `p-*` class. */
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
 * instead of a `p-*` class. The parts own the rhythm — a 24px outer edge (16px on a phone),
 * 16px between header and body: CardHeader, CardContent and CardFooter
 * read that edge from `--card-inset`. Don't add `py-*`/`gap-*` on the Card
 * when using the parts (it double-pads); a Card with no CardHeader should give
 * its first CardContent `pt-(--card-inset)`.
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
        "@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-2 px-(--card-inset,var(--size-step-6)) pt-(--card-inset,var(--size-step-6)) pb-4 has-data-[slot=card-action]:grid-cols-[1fr_auto] *:data-[slot=card-description]:col-start-1 *:data-[slot=card-title]:col-start-1 [.border-b]:pb-(--card-inset,var(--size-step-6))",
        // The height of the title's first line: its text without leading, or 24px for a large title or one with a Badge.
        "[--card-title-line:1em] has-[>[data-slot=card-title][data-size=large],>[data-slot=card-title]>[data-slot=badge]]:[--card-title-line:var(--size-step-6)]",
        TITLE_BESIDE_CONTROL,
        ACTION_ON_TITLE,
        // Inset rows bring their own space above the first one. React Aria puts a <template> and a <span> before a list.
        "has-[+[data-inset=inside],+template+span+[data-inset=inside]]:pb-0",
        // A table starts with its own band: the header above it is a full bar with a line under it. In a CardContent or
        // a padded Card the table has a frame of its own and stands apart.
        "card-flush:has-[+:is([data-slot=data-table],[data-slot=table]),+:not([data-slot=card-content])>[data-slot=data-table]]:border-b card-flush:has-[+:is([data-slot=data-table],[data-slot=table]),+:not([data-slot=card-content])>[data-slot=data-table]]:border-border card-flush:has-[+:is([data-slot=data-table],[data-slot=table]),+:not([data-slot=card-content])>[data-slot=data-table]]:pt-5 card-flush:has-[+:is([data-slot=data-table],[data-slot=table]),+:not([data-slot=card-content])>[data-slot=data-table]]:pb-5",
        colors && brandClasses,
        className,
      )}
      style={brandStyle(colors, style)}
      {...props}
    />
  );
}

/**
 * A title alone beside a button is centered on it: the button is the taller one and keeps its place, so the header keeps
 * its height. Two or more buttons stand under the title in a narrow card, which leaves it where it is.
 */
const TITLE_BESIDE_CONTROL = [
  "[&:has(>[data-slot=card-action]:not([data-several])_:is(button,a)):not(:has(>:not([data-slot=card-title],[data-slot=card-action])))>[data-slot=card-title]]:row-span-2",
  "[&:has(>[data-slot=card-action]:not([data-several])_:is(button,a)):not(:has(>:not([data-slot=card-title],[data-slot=card-action])))>[data-slot=card-title]]:self-center",
  "[&:has(>[data-slot=card-action][data-several]_:is(button,a)):not(:has(>:not([data-slot=card-title],[data-slot=card-action])))>[data-slot=card-title]]:@md/card-header:row-span-2",
  "[&:has(>[data-slot=card-action][data-several]_:is(button,a)):not(:has(>:not([data-slot=card-title],[data-slot=card-action])))>[data-slot=card-title]]:@md/card-header:self-center",
].join(" ");

/** With a second line under the title, the action is centered on the title: it takes the height of that line and sticks out evenly. */
const ACTION_ON_TITLE = [
  "[&:has(>[data-slot=card-title]):has(>:not([data-slot=card-title],[data-slot=card-action]))>[data-slot=card-action]:not([data-several])]:h-(--card-title-line)",
  "[&:has(>[data-slot=card-title]):has(>:not([data-slot=card-title],[data-slot=card-action]))>[data-slot=card-action][data-several]]:@md/card-header:h-(--card-title-line)",
].join(" ");

export interface CardTitleProps extends ComponentProps<"div"> {
  /**
   * `default` (body size) for a small or dense card. `large` (16px) for a card that heads a
   * section of a page, such as a dashboard card with a list ("Recent shipments").
   */
  size?: "default" | "large";
}

/** Card heading text (semibold). A Badge beside the text, such as a count, stands next to it. Pass an `<h2>`/`<h3>` via children when the page outline needs one. */
export function CardTitle({ className, size = "default", ...props }: CardTitleProps) {
  return <div data-slot="card-title" data-size={size} className={cn("leading-none font-semibold wrap-anywhere text-foreground has-[>[data-slot=badge]]:flex has-[>[data-slot=badge]]:flex-wrap has-[>[data-slot=badge]]:items-center has-[>[data-slot=badge]]:gap-2", size === "large" && "text-base", className)} {...props} />;
}

/** Secondary line under the CardTitle. */
export function CardDescription({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="card-description" className={cn("text-body wrap-anywhere text-foreground-tertiary", className)} {...props} />;
}

/** A status is as high as the title's line here and centered on it, so it reads as one row with the title and moves nothing. */
const ON_TITLE_LINE = "has-[>:is([data-slot=badge],[data-slot=status-label])]:not-has-[button,a]:h-(--card-title-line)";
const ON_TITLE_LINE_WIDE = "@md/card-header:has-[>:is([data-slot=badge],[data-slot=status-label])]:not-has-[button,a]:h-(--card-title-line)";

/** Top-right slot in a CardHeader for a button, menu or status. Everything is centered on the first line of the title. Two or more buttons move below the text in a narrow card and share its width. */
export function CardAction({ className, children, ...props }: ComponentProps<"div">) {
  const several = flattenChildren(children).length > 1;
  return (
    <div
      data-slot="card-action"
      data-several={several || undefined}
      className={cn(
        "col-start-2 row-span-2 row-start-1 flex items-center gap-2 self-start justify-self-end",
        several ? ON_TITLE_LINE_WIDE : ON_TITLE_LINE,
        several && "@max-md/card-header:col-span-full @max-md/card-header:col-start-1 @max-md/card-header:row-span-1 @max-md/card-header:row-start-3 @max-md/card-header:justify-self-stretch @max-md/card-header:pt-2 @max-md/card-header:*:grow",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/**
 * Main body of a Card. Owns horizontal + bottom padding only so
 * it sits flush under CardHeader. Prefer CardHeader + CardTitle for titled
 * cards; if this is the first child (no CardHeader), pass `className="pt-(--card-inset)"`.
 */
export function CardContent({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="card-content" className={cn("px-(--card-inset,var(--size-step-6)) pb-(--card-inset,var(--size-step-6)) [--disclosure-inset:0px]", className)} {...props} />;
}

/**
 * Bottom row of a Card: actions, right-aligned, primary action last (rightmost).
 * Owns its bottom edge; with a top border (`border-t`) it also gets
 * the same space above so the actions are centred between the rule and the card edge.
 */
export function CardFooter({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="card-footer" className={cn("flex items-center justify-end gap-2 px-(--card-inset,var(--size-step-6)) pb-(--card-inset,var(--size-step-6)) [.border-t]:pt-(--card-inset,var(--size-step-6))", className)} {...props} />;
}
