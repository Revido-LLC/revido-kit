"use client";

import type { ReactNode, Ref, ReactElement } from "react";
import { RadioButton, RadioField, type RadioFieldProps } from "react-aria-components";
import type { Complete, NeedsHandler, NeedsInvalid, NeedsName } from "../../lib/complete-props";
import { cn } from "../../lib/cn";
import { radioCircleClassName, RadioGroup, type RadioGroupProps } from "../radio-group/radio-group";

export interface RadioCardGroupProps extends Omit<RadioGroupProps, "orientation"> {
  /**
   * `vertical` (default) stacks the cards. `horizontal` puts them side by side, all equally wide, with as many in a row
   * as fit: on a phone or in a narrow panel they stack. Arrow keys work the same.
   */
  orientation?: "vertical" | "horizontal";
}

/**
 * A RadioGroup whose options are cards (`RadioCard`), stacked or side by side
 * (`orientation="horizontal"`). Same props as RadioGroup: `label`, `description`, `errorMessage`, `value`, `onChange`.
 * Arrow keys move and select, like any radio group.
 *
 * Use when each option needs a logo, a description or a price (choose a
 * carrier, a plan). For short text-only options use RadioGroup.
 */
export function RadioCardGroup<P extends RadioCardGroupProps>(props: Complete<P, RadioCardGroupProps, NeedsName<P> & NeedsHandler<P, "value", "onChange", "defaultValue"> & NeedsInvalid<P>>): ReactElement | null;
export function RadioCardGroup({ className, orientation = "vertical", children, ...props }: RadioCardGroupProps) {
  return (
    <RadioGroup {...props} orientation={orientation} className={cn("[&_[data-slot=radio-card]]:w-full", className)}>
      {orientation === "horizontal"
        ? <div className="grid w-full min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,var(--size-step-48)),1fr))] gap-2">{children}</div>
        : children}
    </RadioGroup>
  );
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
        className={(state) => {
          const active = !state.isDisabled;
          const pressed = active && state.isPressed;
          const hovered = active && state.isHovered && !state.isPressed;
          return cn(
            "flex cursor-pointer items-center gap-3 rounded-card border p-3 text-start text-body text-foreground",
            "transition-[background-color,border-color,box-shadow] duration-(--duration-fast) ease-standard motion-reduce:transition-none",
            state.isSelected
              ? cn("border-primary bg-primary-subtle", pressed && "brightness-95")
              : cn(
                  "bg-background-raised",
                  // Hover and invalid share one mutually exclusive expression so an invalid
                  // card always keeps its destructive border, including while hovered or pressed.
                  state.isInvalid
                    ? cn("border-destructive", pressed ? "bg-background-active" : hovered ? "bg-background-hover" : undefined)
                    : cn(
                        "border-border",
                        pressed ? "border-input-active bg-background-active" : hovered ? "border-input-hover bg-background-hover" : undefined,
                      ),
                ),
            state.isFocusVisible && (state.isInvalid && !state.isSelected ? "ring-2 ring-destructive" : "ring-2 ring-ring"),
            state.isDisabled && "cursor-not-allowed opacity-50",
            className,
          );
        }}
      >
        {(state) => (
          <>
            <span data-slot="radio-card-indicator" className={radioCircleClassName(state)}>
              {state.isSelected ? <span aria-hidden className="size-(--size-step-1-5) rounded-pill bg-primary-foreground forced-mark" /> : null}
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
