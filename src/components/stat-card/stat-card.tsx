"use client";

import { createContext, useContext, useRef, type ComponentType, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { Button as AriaButton, Link as AriaLink } from "react-aria-components";
import { cn } from "../../lib/cn";
import { useFitSteps } from "../../lib/use-fit-steps";
import { buttonVariants } from "../button/button";
import { Card } from "../card/card";

export interface StatCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  ref?: Ref<HTMLDivElement>;
  /** Metric label (e.g. “Pipeline”). */
  label: ReactNode;
  /** The number or short value, in tabular numerals. In a narrow card a number gets smaller and stays whole. */
  value: ReactNode;
  /** Optional context under the value (period, unit, delta). Always above the action. */
  detail?: ReactNode;
  /**
   * Optional drill-down control pinned to the bottom of the card — typically a
   * `StatCardAction` (“View invoices”). Cards in a grid stretch to equal height
   * so every action sits on the same baseline. Set `pressable` to make the
   * whole card open the action.
   */
  action?: ReactNode;
  /** Optional leading icon next to the label. */
  icon?: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  /** Extra classes on the value (e.g. `text-success`). */
  valueClassName?: string;
  /**
   * The whole card presses its `StatCardAction`: a press anywhere on the card goes where the
   * action goes, and the card shows a hover border. It stays one link for keyboards and screen
   * readers (the action's), so there is no second tab stop. Needs an `action`.
   */
  pressable?: boolean;
}

/** The sizes a value steps down through in a narrow card. Only the smallest may break, where not even that fits. */
const FIT_SIZES = "wrap-normal data-[fit=1]:text-xl data-[fit=2]:text-lg data-[fit=3]:text-base data-[fit=4]:text-sm data-[fit=4]:wrap-anywhere";

/** True inside a `pressable` StatCard: the action stretches over the card. */
const StatCardPressable = createContext(false);

export interface StatCardActionProps {
  /** Text or icon of the action. */
  children: ReactNode;
  /** In-app press handler (filter, switch tab, open a related list). */
  onPress?: () => void;
  /** Navigate through the Kit router when set. */
  href?: string;
  className?: string;
  /** Accessible name, needed for an icon alone. */
  "aria-label"?: string;
  /** Turns the action off. */
  isDisabled?: boolean;
}

/**
 * Compact ghost button for a StatCard footer. Uses the same pill chrome as
 * `Button variant="ghost" size="xs"` so it reads as a control, not body text.
 * Prefer this over `Button variant="link"` inside metric cards.
 */
export function StatCardAction({
  children,
  onPress,
  href,
  className,
  "aria-label": ariaLabel,
  isDisabled,
}: StatCardActionProps) {
  const pressable = useContext(StatCardPressable);
  const classes = cn(
    buttonVariants({ variant: "ghost", size: "xs" }),
    // Align the action text with the metric. Hierarchy is number, then label, then this action,
    // so the action is the quietest text of the card: tertiary and underlined (the underline
    // says it is a link) until hover or press, when it turns cobalt. No pill on hover: with
    // the text flush to the metric, a pill would start at the letters.
    "h-auto min-h-(--size-step-6) max-w-full px-0 text-start whitespace-normal text-foreground-tertiary underline hover:bg-transparent hover:text-primary-text pressed:bg-transparent pressed:text-primary-text",
    pressable &&
      // position-exception: the action's hit area covers a pressable card (stretched link).
      "static after:absolute after:inset-0 after:rounded-card",
    pressable && "group-hover/stat-card:text-primary-text",
    className,
  );

  if (href) {
    return (
      <AriaLink
        href={href}
        onPress={onPress}
        isDisabled={isDisabled}
        aria-label={ariaLabel}
        data-slot="stat-card-action"
        className={classes}
      >
        {children}
      </AriaLink>
    );
  }

  return (
    <AriaButton
      onPress={onPress}
      isDisabled={isDisabled}
      aria-label={ariaLabel}
      data-slot="stat-card-action"
      className={classes}
    >
      {children}
    </AriaButton>
  );
}

/**
 * A single labelled metric on a Card surface — pipeline totals, forecast,
 * overdue counts. Use in a `PageSummary` row or a metrics strip. Footer
 * actions go in `action` via `StatCardAction` and pin to the bottom so a grid
 * of cards lines up. With `pressable` the whole card goes where its action goes.
 *
 * Hierarchy: the value is primary, the label is secondary text, and the action is quieter than
 * the label (tertiary, underlined; cobalt on hover or press).
 */
export function StatCard({
  label,
  value,
  detail,
  action,
  icon: Icon,
  valueClassName,
  pressable = false,
  className,
  ref,
  ...props
}: StatCardProps) {
  const isPressable = pressable && action != null;
  const valueRef = useRef<HTMLParagraphElement>(null);
  useFitSteps(valueRef, 4);
  return (
    <Card
      ref={ref}
      data-slot="stat-card"
      data-pressable={isPressable || undefined}
      variant={isPressable ? "interactive" : "default"}
      // position-exception: a pressable card anchors its stretched action link.
      className={cn("flex min-w-0 flex-col gap-1 p-4", isPressable && "group/stat-card relative cursor-pointer", className)}
      {...props}
    >
      <p className="m-0 flex items-center gap-1.5 text-sm font-medium wrap-anywhere text-foreground-secondary">
        {Icon ? <Icon aria-hidden className="size-(--size-step-4) shrink-0" /> : null}
        {label}
      </p>
      <p ref={valueRef} data-slot="stat-card-value" className={cn("m-0 text-2xl font-semibold tabular-nums text-foreground", FIT_SIZES, valueClassName)}>
        {value}
      </p>
      {detail != null ? (
        <div data-slot="stat-card-detail" className="text-xs text-foreground-tertiary">
          {detail}
        </div>
      ) : null}
      {action != null ? (
        <div data-slot="stat-card-action-row" className="flex grow items-end pt-2">
          <StatCardPressable.Provider value={isPressable}>{action}</StatCardPressable.Provider>
        </div>
      ) : null}
    </Card>
  );
}
