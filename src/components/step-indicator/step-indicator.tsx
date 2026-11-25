"use client";

import { Check } from "lucide-react";
import type { HTMLAttributes, Ref } from "react";
import { Button as AriaButton } from "react-aria-components";
import { cn } from "../../lib/cn";
import { useKitMessages } from "../../providers/kit-messages";

export interface StepIndicatorStep {
  /** Stable id; `currentStep` and `onStepPress` use it. */
  id: string;
  /** Short step name: "Addresses", "Parcels", "Carrier", "Review". */
  label: string;
}

export type StepIndicatorState = "done" | "current" | "next";

export interface StepIndicatorProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** Ref to the root `<nav>`. */
  ref?: Ref<HTMLElement>;
  /** The wizard's steps, in order. Steps before `currentStep` are done, steps after it are next. */
  steps: readonly StepIndicatorStep[];
  /** Id of the step the person is on. */
  currentStep: string;
  /**
   * Makes done steps pressable, to go back and change them. Next steps never
   * are: the wizard decides when the person may continue.
   */
  onStepPress?: (id: string) => void;
  /** Accessible name of the indicator. @default "Progress" */
  "aria-label"?: string;
}

const MARKER: Record<StepIndicatorState, string> = {
  done: "bg-primary text-primary-foreground",
  current: "border border-primary bg-primary-subtle text-primary-text",
  next: "border border-border text-foreground-tertiary",
};

const LABEL: Record<StepIndicatorState, string> = {
  done: "text-foreground-secondary",
  current: "font-medium text-foreground",
  next: "text-foreground-tertiary",
};

/**
 * Where a person is in a multi-step form (wizard): numbered steps in one
 * horizontal row — done (check), current (highlighted, `aria-current="step"`)
 * and next — joined by a connector. In a narrow container (below 32rem, e.g. a
 * phone or a dialog) only the current step keeps its visible label, with a
 * "Step 2 of 4" caption; the others stay named for screen readers.
 * `onStepPress` lets done steps navigate back.
 *
 * Use above the body of a wizard page or dialog. Not for an agent's live work
 * log (use `WorkSteps`), an ordered value control (use `TierStepper`), the
 * page's location (use `Breadcrumbs`) or sibling views (use `Tabs`).
 */
export function StepIndicator({ ref, steps, currentStep, onStepPress, className, "aria-label": ariaLabel, ...props }: StepIndicatorProps) {
  const t = useKitMessages();
  const currentIndex = steps.findIndex((step) => step.id === currentStep);
  if (steps.length === 0 || currentIndex < 0) {
    throw new Error("StepIndicator requires nonempty steps containing currentStep.");
  }
  return (
    <nav
      {...props}
      ref={ref}
      aria-label={ariaLabel ?? t("Progress")}
      data-slot="step-indicator"
      className={cn("@container/step-indicator flex min-w-0 flex-col gap-1.5", className)}
    >
      <ol className="flex min-w-0 items-center gap-2">
        {steps.map((step, index) => {
          const state: StepIndicatorState = index < currentIndex ? "done" : index === currentIndex ? "current" : "next";
          const isLast = index === steps.length - 1;
          const content = (
            <>
              <span
                aria-hidden
                data-slot="step-indicator-marker"
                className={cn("flex size-(--size-step-5) shrink-0 items-center justify-center rounded-pill text-2xs font-medium tabular-nums", MARKER[state])}
              >
                {state === "done" ? <Check className="size-(--size-step-3)" strokeWidth={2.5} /> : index + 1}
              </span>
              <span className={cn("min-w-0 truncate text-xs", LABEL[state], state !== "current" && "@max-[32rem]/step-indicator:sr-only")}>
                {step.label}
                {state === "done" ? <span className="sr-only"> ({t("Completed")})</span> : null}
                {state === "next" ? <span className="sr-only"> ({t("Not started")})</span> : null}
              </span>
            </>
          );
          return (
            <li
              key={step.id}
              data-slot="step-indicator-step"
              data-state={state}
              aria-current={state === "current" ? "step" : undefined}
              className={cn("flex min-w-0 items-center gap-2", !isLast && "flex-1", state === "current" ? "shrink-0" : undefined)}
            >
              {state === "done" && onStepPress ? (
                <AriaButton
                  onPress={() => onStepPress(step.id)}
                  className="flex min-w-0 cursor-pointer items-center gap-2 rounded-control outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/35"
                >
                  {content}
                </AriaButton>
              ) : (
                content
              )}
              {!isLast ? (
                <span
                  aria-hidden
                  data-slot="step-indicator-connector"
                  className={cn("h-px min-w-(--size-step-4) flex-1", state === "done" ? "bg-primary" : "bg-border")}
                />
              ) : null}
            </li>
          );
        })}
      </ol>
      <p aria-hidden data-slot="step-indicator-caption" className="hidden text-2xs text-foreground-tertiary @max-[32rem]/step-indicator:block">
        {t("Step {current} of {total}", { current: currentIndex + 1, total: steps.length })}
      </p>
    </nav>
  );
}
