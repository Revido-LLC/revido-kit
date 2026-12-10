"use client";

import type { ReactNode, Ref } from "react";
import { RadioButton, RadioField, type RadioFieldProps } from "react-aria-components";
import { cn } from "../../lib/cn";
import { radioCircleClassName, RadioGroup, type RadioGroupProps } from "../radio-group/radio-group";

export interface RadioCardGroupProps extends Omit<RadioGroupProps, "orientation"> {}

/**
 * A RadioGroup whose options are full-width cards (`RadioCard`). Same props as
 * RadioGroup: `label`, `description`, `errorMessage`, `value`, `onChange`.
 * Arrow keys move and select, like any radio group.
 *
 * Use when each option needs a logo, a description or a price (choose a
 * carrier, a plan). For short text-only options use RadioGroup.
 */
export function RadioCardGroup({ className, ...props }: RadioCardGroupProps) {
  return <RadioGroup {...props} orientation="vertical" className={cn("[&_[data-slot=radio-card]]:w-full", className)} />;
}

export interface RadioCardProps extends Omit<RadioFieldProps, "className" | "children" | "style"> {
  ref?: Ref<HTMLLabelElement>;
  /** What the option is called. */
  title: ReactNode;
  /** One short line under the title. */
  description?: ReactNode;
  /** Before the title: a logo, icon or avatar. */
  leading?: ReactNode;
  /** After the title, at the end of the card: a price or a badge. */
  trailing?: ReactNode;
  className?: string;
}

/**
 * One option of a `RadioCardGroup`: a radio on a card surface with an optional
 * leading logo, a title and description, and a trailing price. The selected
 * card is tinted with a primary border.
 */
export function RadioCard({ ref, title, description, leading, trailing, className, ...props }: RadioCardProps) {
  return (
    <RadioField {...props} className="contents">
      <RadioButton
        ref={ref}
        data-slot="radio-card"
        className={(state) =>
          cn(
            "flex w-full cursor-pointer items-center gap-3 rounded-card border p-3 text-start text-body text-foreground",
            "transition-[background-color,border-color,box-shadow] duration-(--duration-fast) ease-standard",
            state.isSelected ? "border-primary bg-primary-subtle" : cn("border-border bg-background-raised", state.isHovered && "border-border-strong bg-background-hover"),
            state.isFocusVisible && "ring-3 ring-ring/35",
            state.isInvalid && !state.isSelected && "border-destructive",
            state.isDisabled && "cursor-not-allowed opacity-50",
            className,
          )
        }
      >
        {(state) => (
          <>
            <span data-slot="radio-card-indicator" className={radioCircleClassName(state)}>
              {state.isSelected ? <span aria-hidden className="size-(--size-step-1-5) rounded-pill bg-primary-foreground" /> : null}
            </span>
            {leading ? (
              <span data-slot="radio-card-leading" className="flex shrink-0 items-center">
                {leading}
              </span>
            ) : null}
            <span data-slot="radio-card-text" className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate font-medium">{title}</span>
              {description ? <span className="text-xs text-foreground-tertiary">{description}</span> : null}
            </span>
            {trailing ? (
              <span data-slot="radio-card-trailing" className="flex shrink-0 items-center text-body font-medium tabular-nums">
                {trailing}
              </span>
            ) : null}
          </>
        )}
      </RadioButton>
    </RadioField>
  );
}
