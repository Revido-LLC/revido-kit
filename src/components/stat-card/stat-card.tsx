"use client";

import type { ComponentType, HTMLAttributes, ReactNode, Ref } from "react";
import { Button as AriaButton, Link as AriaLink } from "react-aria-components";
import { cn } from "../../lib/cn";
import { buttonVariants } from "../button/button";
import { Card } from "../card/card";

export interface StatCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  ref?: Ref<HTMLDivElement>;
  /** Metric label (e.g. “Pipeline”). */
  label: ReactNode;
  /** The number or short value — use tabular numerals via the default styles. */
  value: ReactNode;
  /** Optional context under the value (period, unit, delta). Always above the action. */
  detail?: ReactNode;
  /**
   * Optional drill-down control pinned to the bottom of the card — typically a
   * `StatCardAction` (“View invoices”). Cards in a grid stretch to equal height
   * so every action sits on the same baseline. For a whole-card open target,
   * use `Card variant="interactive"`.
   */
  action?: ReactNode;
  /** Optional leading icon next to the label. */
  icon?: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  /** Extra classes on the value (e.g. `text-success`). */
  valueClassName?: string;
}

export interface StatCardActionProps {
  /** Content rendered inside the stat card action; provide it when composing its body or slots. */
  children: ReactNode;
  /** In-app press handler (filter, switch tab, open a related list). */
  onPress?: () => void;
  /** Navigate through the Kit router when set. */
  href?: string;
  className?: string;
  /** Accessible name for the stat card action; provide it when the control needs a clear label. */
  "aria-label"?: string;
  /** Disable interaction with the stat card action; use it when the action is unavailable. */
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
  const classes = cn(
    buttonVariants({ variant: "ghost", size: "xs" }),
    // Align the action text with the metric; cobalt signals “opens something”.
    "ps-0 text-primary-text hover:text-primary-text",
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
 * of cards lines up; for a pressable whole card use `Card variant="interactive"`.
 */
export function StatCard({
  label,
  value,
  detail,
  action,
  icon: Icon,
  valueClassName,
  className,
  ref,
  ...props
}: StatCardProps) {
  return (
    <Card
      ref={ref}
      data-slot="stat-card"
      className={cn("flex min-w-0 flex-col gap-1 p-4", className)}
      {...props}
    >
      <p className="flex items-center gap-1.5 text-xs text-foreground-tertiary">
        {Icon ? <Icon aria-hidden className="size-(--size-step-3-5)" /> : null}
        {label}
      </p>
      <p className={cn("break-words text-xl font-semibold tabular-nums text-foreground", valueClassName)}>
        {value}
      </p>
      {detail != null ? (
        <div data-slot="stat-card-detail" className="text-xs text-foreground-tertiary">
          {detail}
        </div>
      ) : null}
      {action != null ? (
        <div data-slot="stat-card-action-row" className="flex grow items-end pt-2">
          {action}
        </div>
      ) : null}
    </Card>
  );
}
