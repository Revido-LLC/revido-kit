"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { Minus, Plus } from "lucide-react";
import { useId, type KeyboardEvent } from "react";
import { cn } from "../../lib/cn";

export interface TierOption<Value extends string | number = string> {
  value: Value;
  label: string;
}

export interface TierStepperProps<Value extends string | number = string> {
  /** Accessible name for the tier stepper; provide it when the control needs a clear label. */
  label: string;
  /** Options rendered by the tier stepper; provide them when configuring its content. */
  options: readonly TierOption<Value>[];
  /** Controlled value displayed by the tier stepper; provide it when the application owns the current value. */
  value: Value;
  /** Receive changes from the tier stepper; use it to update controlled application state. */
  onChange: (value: Value) => void;
  /** Text shown when decrement is unavailable. */
  minReason: string;
  /** Text shown when increment is unavailable. */
  maxReason: string;
  /** Supporting text, such as `was Medium · Changed`, read with the spinbutton. */
  description?: string;
  /** The decision-page control size. */
  size?: "lg";
  /** Disable interaction with the tier stepper; use it when the action is unavailable. */
  isDisabled?: boolean;
  className?: string;
}

/** An ordered, labelled tier control with a single keyboard stop. */
export function TierStepper<Value extends string | number = string>({
  label,
  options,
  value,
  onChange,
  minReason,
  maxReason,
  description,
  size = "lg",
  isDisabled = false,
  className,
}: TierStepperProps<Value>) {
  const t = useKitMessages();
  const id = useId();
  const index = options.findIndex((option) => option.value === value);
  if (options.length === 0 || index < 0) {
    throw new Error("TierStepper requires nonempty options containing its value.");
  }
  const atMin = index === 0;
  const atMax = index === options.length - 1;
  const changeTo = (nextIndex: number) => {
    if (!isDisabled && nextIndex !== index && nextIndex >= 0 && nextIndex < options.length) {
      onChange(options[nextIndex]!.value);
    }
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const next = {
      ArrowUp: index + 1,
      ArrowRight: index + 1,
      ArrowDown: index - 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: options.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    changeTo(next);
  };
  const reason = atMin && atMax ? `${minReason} ${maxReason}` : atMin ? minReason : atMax ? maxReason : null;

  return (
    <div data-slot="tier-stepper" data-size={size} className={cn("flex flex-col gap-2", className)}>
      <div className="inline-flex min-w-0 items-center gap-2">
        <span id={`${id}-label`} className="text-body font-medium text-foreground">{label}</span>
        <button type="button" tabIndex={-1} aria-label={t("Decrease {label}", { label })} disabled={isDisabled || atMin} onClick={() => changeTo(index - 1)} className="flex size-(--size-step-11) shrink-0 cursor-pointer items-center justify-center rounded-control border border-border text-foreground transition-colors duration-(--duration-fast) ease-standard hover:bg-background-hover active:bg-background-active disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent disabled:active:bg-transparent motion-reduce:transition-none">
          <Minus aria-hidden className="size-(--size-step-4)" />
        </button>
        <div
          role="spinbutton"
          tabIndex={isDisabled ? -1 : 0}
          aria-labelledby={`${id}-label`}
          aria-describedby={[description && `${id}-description`, reason && `${id}-reason`].filter(Boolean).join(" ") || undefined}
          aria-valuemin={0}
          aria-valuemax={options.length - 1}
          aria-valuenow={index}
          aria-valuetext={options[index]!.label}
          aria-disabled={isDisabled || undefined}
          onKeyDown={onKeyDown}
          className="flex min-h-(--size-step-11) min-w-(--size-step-24) items-center justify-center rounded-control px-2 text-center text-body font-medium tabular-nums text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {options[index]!.label}
        </div>
        <button type="button" tabIndex={-1} aria-label={t("Increase {label}", { label })} disabled={isDisabled || atMax} onClick={() => changeTo(index + 1)} className="flex size-(--size-step-11) shrink-0 cursor-pointer items-center justify-center rounded-control border border-border text-foreground transition-colors duration-(--duration-fast) ease-standard hover:bg-background-hover active:bg-background-active disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent disabled:active:bg-transparent motion-reduce:transition-none">
          <Plus aria-hidden className="size-(--size-step-4)" />
        </button>
      </div>
      {description || reason ? (
        <div className="flex flex-col gap-1 text-xs text-foreground-tertiary">
          {description ? <span id={`${id}-description`}>{description}</span> : null}
          {reason ? <span id={`${id}-reason`}>{reason}</span> : null}
        </div>
      ) : null}
    </div>
  );
}
