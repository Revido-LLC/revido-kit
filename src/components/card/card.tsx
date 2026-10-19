import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "../../lib/cn";

/** Card surface classes, exported for elements that must look like a Card. */
export const cardVariants = cva(
  // shadow-card is a soft warm shadow in light mode and none in dark mode (token).
  "flex flex-col rounded-card border border-border bg-card text-card-foreground shadow-card",
  {
    variants: {
      variant: {
        default: "",
        interactive:
          "transition-[border-color,box-shadow] duration-(--duration-fast) ease-standard hover:border-border-strong",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export interface CardProps extends ComponentProps<"div">, VariantProps<typeof cardVariants> {}

/**
 * A surface that groups related content: 8px radius, card background, 1px
 * border, soft shadow in light mode. `variant="interactive"` adds a hover
 * border for cards that open something (wrap or contain the link/button).
 *
 * Compose with CardHeader/CardTitle/CardDescription/CardAction/CardContent/
 * CardFooter. The Card itself has no padding, so raw children (tables, lists,
 * `p-4` tiles) sit flush. The parts own the rhythm — 24px (`p-6`) outer edge,
 * 16px between header and body: CardHeader `px-6 pt-6 pb-4`, CardContent
 * `px-6 pb-6`, CardFooter `px-6 pb-6`. Don't add `py-*`/`gap-*` on the Card
 * when using the parts (it double-pads); a Card with no CardHeader should give
 * its first CardContent `pt-6`.
 * Don't nest cards, and don't use one just to add a border around a list
 * (use a plain bordered container).
 */
export function Card({ className, variant, ...props }: CardProps) {
  return (
    <div
      data-slot="card"
      data-variant={variant ?? "default"}
      className={cn(cardVariants({ variant }), className)}
      {...props}
    />
  );
}

/** Title row of a Card; puts a CardAction in a right-hand column automatically. */
export function CardHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-2 px-6 pt-6 pb-4 has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-6",
        className,
      )}
      {...props}
    />
  );
}

/** Card heading text (semibold). Pass an `<h2>`/`<h3>` via children when the page outline needs one. */
export function CardTitle({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="card-title" className={cn("leading-none font-semibold text-foreground", className)} {...props} />;
}

/** Secondary line under the CardTitle. */
export function CardDescription({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="card-description" className={cn("text-body text-foreground-tertiary", className)} {...props} />;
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

/** Main body of a Card. */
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
