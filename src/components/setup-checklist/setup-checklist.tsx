"use client";

import { Circle, CircleCheck } from "lucide-react";
import type { HTMLAttributes, ReactNode, Ref, ReactElement } from "react";
import type { Complete, NeedsHandler } from "../../lib/complete-props";
import { cn } from "../../lib/cn";
import { useKitMessages } from "../../providers/kit-messages";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { ChecklistProgress } from "../callout/checklist";
import { CollapsibleCard } from "../card/collapsible-card";
import { Icon } from "../icon/icon";
import { Link } from "../link/link";

/** One unresolved record or item surfaced as a linked chip under an incomplete step. */
export interface SetupChecklistPendingItem {
  /** Stable identifier for the pending item. */
  id: string;
  /** Visible label shown inside the chip. */
  name: string;
  /** Destination URL to resolve this item. */
  href: string;
}

/** One ordered onboarding or setup step with completion status, action, and optional pending chips. */
export interface SetupChecklistStep {
  /** Stable identifier for the step. */
  id: string;
  /** Short title describing the step. */
  title: string;
  /** Optional supporting explanation rendered below the step title. */
  description?: string;
  /** Whether the step is complete. */
  done: boolean;
  /** Action button label rendered when the step is incomplete. */
  actionLabel?: string;
  /** Destination URL for the step action button. */
  href?: string;
  /** Press handler for the step action button. */
  onAction?: () => void;
  /** Quiet label shown before pending item chips. @default "Remaining" */
  pendingLabel?: string;
  /** Unresolved items rendered as linked chips while the step is incomplete. */
  pending?: readonly SetupChecklistPendingItem[];
}

export interface SetupChecklistProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  ref?: Ref<HTMLDivElement>;
  /** Visible heading rendered in the collapsible card header. */
  title: ReactNode;
  /** Optional supporting line rendered below the title. */
  description?: ReactNode;
  /** Ordered setup steps rendered inside the card body. */
  steps: readonly SetupChecklistStep[];
  /** Maximum number of pending item chips shown before collapsing into a "+N more" badge. @default 3 */
  maxPending?: number;
  /** Badge label shown for completed steps. @default "Done" */
  doneLabel?: string;
  /** Initial uncontrolled expanded state. @default true */
  defaultExpanded?: boolean;
  /** Controlled expanded state; provide when the application owns disclosure state. */
  isExpanded?: boolean;
  /** Called when the user toggles the checklist's expanded state. */
  onExpandedChange?: (expanded: boolean) => void;
  /** Optional key for persisting expanded state in `localStorage` under `kit:card:<key>`. */
  persistenceKey?: string;
  /** Accessible name of the toggle button while collapsed. @default "Show details" */
  expandLabel?: string;
  /** Accessible name of the toggle button while expanded. @default "Hide details" */
  collapseLabel?: string;
}

/** On a phone the button goes below the text and starts where the title does: the 16px icon and its 8px gap further in. */
const ACTION_UNDER_TITLE = "max-sm:ps-(--size-step-6)";

/**
 * Reusable onboarding or setup checklist card built on CollapsibleCard and ChecklistProgress.
 * Highlights the first incomplete step with a primary action button and surfaces optional
 * linked pending-item chips under incomplete steps.
 */
export function SetupChecklist<P extends SetupChecklistProps>(props: Complete<P, SetupChecklistProps, NeedsHandler<P, "isExpanded", "onExpandedChange", "defaultExpanded">>): ReactElement | null;
export function SetupChecklist({
  title,
  description,
  steps,
  maxPending = 3,
  doneLabel,
  defaultExpanded = true,
  isExpanded,
  onExpandedChange,
  persistenceKey,
  expandLabel,
  collapseLabel,
  className,
  ref,
  ...props
}: SetupChecklistProps) {
  const t = useKitMessages();
  const done = steps.filter((step) => step.done).length;
  const nextId = steps.find((step) => !step.done)?.id;
  const resolvedDoneLabel = doneLabel ?? t("Done");
  const visibleLimit = Math.max(0, maxPending);

  return (
    <CollapsibleCard
      ref={ref}
      data-slot="setup-checklist"
      title={title}
      description={description}
      summary={<ChecklistProgress done={done} total={steps.length} />}
      defaultExpanded={defaultExpanded}
      isExpanded={isExpanded}
      onExpandedChange={onExpandedChange}
      persistenceKey={persistenceKey}
      expandLabel={expandLabel}
      collapseLabel={collapseLabel}
      className={className}
      {...props}
    >
      <ol className="m-0 divide-y divide-border-subtle">
        {steps.map((step) => {
          const pendingItems = !step.done && step.pending?.length ? step.pending : [];
          const visiblePending = pendingItems.slice(0, visibleLimit);
          const more = pendingItems.length - visiblePending.length;
          const hasAction = !step.done && !!step.actionLabel;

          return (
            <li
              key={step.id}
              data-slot="setup-checklist-step"
              data-done={step.done ? "true" : "false"}
              className={cn(
                "flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0",
                // On phones a button beside the text would leave it a narrow column.
                hasAction && "flex-col sm:flex-row",
              )}
            >
              <div className={cn("flex min-w-0 items-start gap-2", hasAction ? "w-full sm:flex-1" : "flex-1")}>
                {/* As high as the title's first line, so the icon stays on it when the title wraps. */}
                <span className="flex h-lh shrink-0 items-center text-sm font-medium">
                  <Icon
                    as={step.done ? CircleCheck : Circle}
                    tone={step.done ? "success" : "tertiary"}
                  />
                </span>
                <div data-slot="setup-checklist-step-text" className="flex min-w-0 flex-1 flex-col gap-1">
                  <span
                    className={cn(
                      "text-sm font-medium break-words",
                      step.done ? "text-foreground-secondary" : "text-foreground",
                    )}
                  >
                    {step.title}
                  </span>
                  {step.description ? (
                    <p className="m-0 text-body text-foreground-tertiary">{step.description}</p>
                  ) : null}
                  {pendingItems.length > 0 ? (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="text-xs text-foreground-tertiary">
                        {step.pendingLabel ?? t("Remaining")}
                      </span>
                      {visiblePending.map((item) => (
                        <Badge key={item.id} variant="outline" size="sm">
                          <Link href={item.href} underline={false} variant="subtle">
                            {item.name}
                          </Link>
                        </Badge>
                      ))}
                      {more > 0 ? (
                        <Badge variant="soft" tone="neutral" size="sm">
                          +{t("{count} more", { count: more })}
                        </Badge>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </div>
              <div className={cn("flex max-w-full flex-none items-center", hasAction && ACTION_UNDER_TITLE)}>
                {step.done ? (
                  <Badge variant="soft" tone="success" size="sm">
                    {resolvedDoneLabel}
                  </Badge>
                ) : hasAction ? (
                  <Button
                    href={step.href}
                    onPress={step.onAction}
                    size="sm"
                    variant={step.id === nextId ? "primary" : "secondary"}
                    // A label longer than a phone's row wraps instead of running off the card.
                    className="max-sm:h-auto max-sm:min-h-control-compact max-sm:shrink max-sm:py-1 max-sm:whitespace-normal"
                  >
                    {step.actionLabel}
                  </Button>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </CollapsibleCard>
  );
}
