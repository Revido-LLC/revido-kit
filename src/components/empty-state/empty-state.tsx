import type { LucideIcon } from "lucide-react";
import type { HTMLAttributes, ReactNode, Ref } from "react";
import { cn } from "../../lib/cn";
import { surfaceTier } from "../../lib/surface-styles";
import { iconRegistry, type IconName } from "../icon/icon-registry";
import { Button, type ButtonProps } from "../button/button";

export type EmptyStateDensity = "default" | "compact" | "inline";

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  ref?: Ref<HTMLDivElement>;
  /** Leading Lucide icon in a muted circle. */
  icon: LucideIcon | IconName;
  /** Short headline (one line). */
  title: ReactNode;
  /** Level of the title, one under the heading it belongs to: 2 right under the h1 of a page. The `inline` density has no heading. @default 3 */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** One supporting sentence. */
  description?: ReactNode;
  /** Label for the optional primary action. Requires `onAction`. */
  actionLabel?: string;
  /** Called when the action button is pressed. */
  onAction?: () => void;
  /** Your own action in place of that button, such as a SplitButton or a MenuTrigger. Use `size="sm"` as the built-in one does. */
  action?: ReactNode;
  /** Quiet secondary actions suit record sections; pages default to primary. */
  actionVariant?: ButtonProps["variant"];
  /** Disabled actions remain focusable so their explanation can be read. */
  isActionDisabled?: boolean;
  /** Why the action cannot be used, for assistive technology. */
  actionDisabledReason?: string;
  /** `inline` is a muted rail line without an icon; `compact` stacks a size-(--size-step-9) tile, title and button with py-4; `default` is page-sized. RecordSection chooses from placement. */
  density?: EmptyStateDensity;
}

/**
 * Empty result: icon + one line + optional action. Use when a list, board or
 * search has nothing to show — never a spinner or skeleton for “no data”.
 *
 * Keep the title short; compact record sections center the icon, title, optional
 * sentence and secondary sm action vertically. RecordSection chooses compact
 * for main placement and inline for rails, which stay a single muted line.
 * For loading use
 * Skeleton / TopProgressBar; for errors use an AlertDialog or inline error.
 */
export function EmptyState({
  icon,
  title,
  headingLevel = 3,
  description,
  action,
  actionLabel,
  onAction,
  actionVariant = "primary",
  isActionDisabled = false,
  actionDisabledReason,
  density = "default",
  className,
  ref,
  ...props
}: EmptyStateProps) {
  const Icon = typeof icon === "string" ? Object.hasOwn(iconRegistry, icon) ? iconRegistry[icon] : undefined : icon;
  const compact = density === "compact";
  const inline = density === "inline";
  const Heading = `h${headingLevel}` as const;
  const showAction = Boolean(actionLabel && onAction);

  return (
    <div
      ref={ref}
      data-slot="empty-state"
      data-density={density}
      className={cn(
        "flex",
        inline ? "items-center gap-2 py-1.5 text-xs text-foreground-tertiary" : compact ? "flex-col items-center justify-center gap-2 py-4 text-center" : "flex-col items-center justify-center gap-4 px-4 py-16 text-center",
        className,
      )}
      {...props}
    >
      {!inline ? <div
        className={cn(
          "flex items-center justify-center rounded-pill", surfaceTier.inset,
          compact ? "size-(--size-step-9) shrink-0" : "size-(--size-step-12)",
        )}
      >
        {Icon ? <Icon
          aria-hidden
          className={cn("text-foreground-tertiary", compact ? "size-(--size-step-4)" : "size-(--size-step-6)")}
          strokeWidth={1.5}
        /> : null}
      </div> : null}
      <div className={cn("flex min-w-0 flex-col gap-1 wrap-anywhere", !inline && "items-center")}>
        {inline ? <span className="text-xs text-foreground-tertiary">{title}</span> : <Heading className={cn("m-0", compact ? "text-body font-medium text-foreground-secondary" : "text-sm font-medium text-foreground")}>{title}</Heading>}
        {description != null ? <p className="m-0 max-w-sm text-body text-foreground-tertiary">{description}</p> : null}
      </div>
      {action ?? (showAction ? (
        <Button size="sm" variant={inline ? "ghost" : actionVariant} aria-disabled={isActionDisabled || undefined} aria-description={isActionDisabled ? actionDisabledReason : undefined} className="aria-disabled:pointer-events-auto aria-disabled:cursor-not-allowed" onPress={() => { if (!isActionDisabled) onAction?.(); }}>
          {actionLabel}
        </Button>
      ) : null)}
    </div>
  );
}
