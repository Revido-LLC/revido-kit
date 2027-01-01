"use client";

import { Check } from "lucide-react";
import type { HTMLAttributes, Ref } from "react";
import { Button as AriaButton } from "react-aria-components";
import { cn } from "../../lib/cn";
import { useKitMessages } from "../../providers/kit-messages";

export interface StepsItem {
  /** Stable id; `currentStep` and `onStepPress` use it. */
  id: string;
  /** Short step name: "Addresses", "Parcels", "Carrier", "Review". */
  label: string;
}

export type StepState = "done" | "current" | "next";

export interface StepsProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** Ref to the root `<nav>`. */
  ref?: Ref<HTMLElement>;
  /** The wizard's steps, in order. Steps before `currentStep` are done, steps after it are next. */
  steps: readonly StepsItem[];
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

const MARKER: Record<StepState, string> = {
  done: "bg-primary text-primary-foreground",
  current: "border border-primary bg-primary-subtle text-primary-text",
  next: "border border-border text-foreground-tertiary",
};

const LABEL: Record<StepState, string> = {
  done: "text-foreground-secondary",
  current: "font-medium text-foreground",
  next: "text-foreground-tertiary",
};

/**
 * Where a person is in a multi-step form (wizard): numbered steps in one
 * horizontal row — done (check), current (highlighted, `aria-current="step"`)
 * and next — joined by a connector. In a narrow container (below 32rem, e.g. a
 * phone or a dialog) only the current step keeps its visible label, with a
 * "Step 2 of 4" caption; the others stay named for screen readers. The current label is never
 * truncated there: its step takes the room it needs and the others shrink to numbers.
 * `onStepPress` lets done steps navigate back.
 *
 * Use above the body of a wizard page or dialog. Not for an agent's live work
 * log (use `WorkSteps`), an ordered value control (use `TierStepper`), the
 * page's location (use `Breadcrumbs`) or sibling views (use `Tabs`).
 */
export function Steps({ ref, steps, currentStep, onStepPress, className, "aria-label": ariaLabel, ...props }: StepsProps) {
  const t = useKitMessages();
  const currentIndex = steps.findIndex((step) => step.id === currentStep);
  if (steps.length === 0 || currentIndex < 0) {
    throw new Error("Steps requires nonempty steps containing currentStep.");
  }
  return (
    <nav
      {...props}
      ref={ref}
      aria-label={ariaLabel ?? t("Progress")}
      data-slot="steps"
      className={cn("@container/steps flex min-w-0 flex-col gap-1.5", className)}
    >
      <ol className="m-0 flex min-w-0 items-center gap-2">
        {steps.map((step, index) => {
          const state: StepState = index < currentIndex ? "done" : index === currentIndex ? "current" : "next";
          const isLast = index === steps.length - 1;
          const content = (
            <>
              <span
                aria-hidden
                data-slot="steps-marker"
                className={cn("flex size-(--size-step-5) shrink-0 items-center justify-center rounded-pill text-2xs font-medium tabular-nums", MARKER[state])}
              >
                {state === "done" ? <Check className="size-(--size-step-3)" strokeWidth={2.5} /> : index + 1}
              </span>
              <span className={cn("min-w-0 truncate text-xs", LABEL[state], state !== "current" && "@max-[32rem]/steps:sr-only")}>
                {step.label}
                {state === "done" ? <span className="sr-only"> ({t("Completed")})</span> : null}
                {state === "next" ? <span className="sr-only"> ({t("Not started")})</span> : null}
              </span>
            </>
          );
          return (
            <li
              key={step.id}
              data-slot="steps-step"
              data-state={state}
              aria-current={state === "current" ? "step" : undefined}
              className={cn("flex min-w-0 items-center gap-2", !isLast && "flex-1", state === "current" && "shrink-0 @max-[32rem]/steps:max-w-full @max-[32rem]/steps:flex-none")}
            >
              {state === "done" && onStepPress ? (
                <AriaButton
                  onPress={() => onStepPress(step.id)}
                  className="flex min-w-0 cursor-pointer items-center gap-2 rounded-control outline-none transition-[background-color,color] duration-(--duration-fast) ease-standard motion-reduce:transition-none hover:bg-background-hover hover:text-foreground pressed:bg-background-active focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {content}
                </AriaButton>
              ) : (
                content
              )}
              {!isLast ? (
                <span
                  aria-hidden
                  data-slot="steps-connector"
                  className={cn("h-px min-w-(--size-step-4) flex-1", state === "done" ? "bg-primary forced-on" : "bg-border forced-mark")}
                />
              ) : null}
            </li>
          );
        })}
      </ol>
      <p aria-hidden data-slot="steps-caption" className="m-0 hidden text-2xs text-foreground-tertiary @max-[32rem]/steps:block">
        {t("Step {current} of {total}", { current: currentIndex + 1, total: steps.length })}
      </p>
    </nav>
  );
}
