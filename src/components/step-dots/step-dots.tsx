"use client";

import { useRef, useState, type HTMLAttributes, type KeyboardEvent, type ReactElement, type Ref } from "react";
import { useLocale } from "react-aria";
import { cn } from "../../lib/cn";
import { touchTarget } from "../../lib/control-styles";
import { useKitMessages } from "../../providers/kit-messages";

export type StepDotsVariant = "dots" | "lines";
export type StepDotsSize = "sm" | "md";

const MARK_SIZES: Record<StepDotsVariant, Record<StepDotsSize, { active: string; inactive: string }>> = {
  dots: {
    sm: { active: "h-(--size-step-1-5) w-(--size-step-3)", inactive: "size-(--size-step-1-5)" },
    md: { active: "h-(--size-step-2) w-(--size-step-4)", inactive: "size-(--size-step-2)" },
  },
  lines: {
    sm: { active: "h-(--size-step-1) w-(--size-step-5)", inactive: "h-(--size-step-1) w-(--size-step-3)" },
    md: { active: "h-(--size-step-1) w-(--size-step-6)", inactive: "h-(--size-step-1) w-(--size-step-4)" },
  },
};

export interface StepDotsProps extends Omit<HTMLAttributes<HTMLElement>, "children" | "onChange"> {
  ref?: Ref<HTMLElement>;
  /** Total steps in the sequence; renders nothing when `count <= 1`. */
  count: number;
  /** Controlled one-based active step. */
  step?: number;
  /** Initial one-based active step when uncontrolled. @default 1 */
  defaultStep?: number;
  /** Called with the one-based step when the user or agent activates another step. */
  onStepChange?: (step: number) => void;
  /** Accessible label for the navigation landmark. @default "Steps" */
  label?: string;
  /** Optional accessible names per step; falls back to localized `"Step {current} of {total}"`. */
  stepLabels?: readonly string[];
  /** Visual indicator style: compact circular `"dots"` or horizontal `"lines"`. @default "dots" */
  variant?: StepDotsVariant;
  /** Indicator scale. @default "md" */
  size?: StepDotsSize;
  /** Wraps the indicators in a translucent raised pill surface for overlaying media or cards. @default false */
  framed?: boolean;
  /** Disables step switching while preserving current step indication. @default false */
  isDisabled?: boolean;
}

/**
 * Compact dot or line sequence indicator with roving-tabindex keyboard navigation
 * for onboarding tours, multi-slide carousels, and preview carousels.
 * Use Steps or TierStepper for named labelled milestones, and Pagination for tables.
 */
export function StepDots({
  count,
  step,
  defaultStep = 1,
  onStepChange,
  label: labelOverride,
  stepLabels,
  variant = "dots",
  size = "md",
  framed = false,
  isDisabled = false,
  className,
  ref,
  ...props
}: StepDotsProps): ReactElement | null {
  const t = useKitMessages();
  const { direction } = useLocale();
  const total = Number.isFinite(count) ? Math.floor(count) : 0;
  const clamp = (value: number) => Math.min(Math.max(1, Math.floor(value)), Math.max(1, total));
  const [uncontrolledStep, setUncontrolledStep] = useState(() => clamp(defaultStep));
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  if (total <= 1) return null;

  const active = clamp(step ?? uncontrolledStep);
  const label = labelOverride === undefined ? t("Steps") : labelOverride;
  const sizeTokens = MARK_SIZES[variant][size];

  function activate(next: number, focus = false) {
    if (isDisabled) return;
    const bounded = clamp(next);
    if (step === undefined) setUncontrolledStep(bounded);
    if (bounded !== active) onStepChange?.(bounded);
    if (focus) buttonRefs.current[bounded - 1]?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (isDisabled) return;
    const currentStep = index + 1;
    const forward = direction === "rtl" ? "ArrowLeft" : "ArrowRight";
    const backward = direction === "rtl" ? "ArrowRight" : "ArrowLeft";
    if (event.key === forward || event.key === "ArrowDown") {
      event.preventDefault();
      activate(currentStep >= total ? 1 : currentStep + 1, true);
    } else if (event.key === backward || event.key === "ArrowUp") {
      event.preventDefault();
      activate(currentStep <= 1 ? total : currentStep - 1, true);
    } else if (event.key === "Home") {
      event.preventDefault();
      activate(1, true);
    } else if (event.key === "End") {
      event.preventDefault();
      activate(total, true);
    }
  }

  return (
    <nav
      {...props}
      ref={ref}
      aria-label={label}
      data-slot="step-dots"
      data-variant={variant}
      data-size={size}
      data-framed={framed || undefined}
      data-disabled={isDisabled || undefined}
      className={cn(
        "inline-flex min-w-0 items-center",
        size === "sm" ? "gap-1.5" : "gap-2",
        // 24px from dot to dot, so each has its own part of the row to press.
        "pointer-coarse:gap-4",
        framed && "rounded-pill border border-border bg-background-raised/90 px-2.5 py-1.5 shadow-card backdrop-blur-xs",
        className,
      )}
    >
      {Array.from({ length: total }, (_, index) => {
        const current = index + 1;
        const isCurrent = current === active;
        const accessibleName = stepLabels?.[index] ?? t("Step {current} of {total}", { current, total });
        return (
          <button
            key={current}
            ref={(el) => {
              buttonRefs.current[index] = el;
            }}
            type="button"
            disabled={isDisabled}
            aria-label={accessibleName}
            aria-current={isCurrent ? "step" : undefined}
            tabIndex={isCurrent ? 0 : -1}
            data-slot="step-dots-item"
            data-active={isCurrent || undefined}
            onClick={() => activate(current)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={cn(
              "group relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-pill outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
              touchTarget,
              // position-exception: half the gap at each side: wider would cover the dot beside it
              "pointer-coarse:after:-inset-x-2",
            )}
          >
            <span
              aria-hidden="true"
              data-slot="step-dots-mark"
              className={cn(
                "block rounded-pill transition-[width,background-color] duration-(--duration-fast) ease-standard motion-reduce:transition-none",
                isCurrent ? [sizeTokens.active, "bg-primary forced-on"] : [sizeTokens.inactive, "bg-background-active forced-track group-enabled:hover:bg-foreground-quaternary"],
              )}
            />
          </button>
        );
      })}
    </nav>
  );
}
