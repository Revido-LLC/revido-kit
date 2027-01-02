"use client";

import type { ReactNode, Ref, ReactElement } from "react";
import {
  Slider as AriaSlider,
  SliderOutput,
  SliderThumb,
  SliderTrack,
  type SliderProps as AriaSliderProps,
} from "react-aria-components";
import type { Complete, NeedsHandler, NeedsName } from "../../lib/complete-props";
import { cn } from "../../lib/cn";
import { FieldLabel } from "../field/field";

type SliderValue = number | number[];

export interface SliderProps
  extends Omit<
    AriaSliderProps<SliderValue>,
    "className" | "children" | "style" | "value" | "defaultValue" | "onChange" | "onChangeEnd" | "minValue" | "maxValue"
  > {
  ref?: Ref<HTMLDivElement>;
  className?: string;
  /** Visible label above the track. */
  label?: ReactNode;
  /** Show the formatted value next to the label. */
  showValue?: boolean;
  /**
   * Writes a value as text, next to the label and for screen readers, such as `(value) => value + " px"`. For what
   * `formatOptions` cannot write: `Intl.NumberFormat` has no pixels, for example. It wins over `formatOptions`.
   */
  valueFormat?: (value: number) => string;
  /** A number for one thumb, an array for one thumb per entry (a range). */
  value?: SliderValue;
  /** Starting value, when uncontrolled. */
  defaultValue?: SliderValue;
  /** Called continuously while dragging, with the same shape as `value`. */
  onChange?: (value: SliderValue) => void;
  /** Called when the user lets go. */
  onChangeEnd?: (value: SliderValue) => void;
  /** Lowest value. @default 0 */
  min?: number;
  /** Highest value. @default 100 */
  max?: number;

  /** Radix compatibility: always receives an array. Prefer `onChange`. */
  onValueChange?: (value: number[]) => void;
  /** Radix compatibility: always receives an array. Prefer `onChangeEnd`. */
  onValueCommit?: (value: number[]) => void;
  /** Radix compatibility: prefer `isDisabled`. */
  disabled?: boolean;
}

const toArray = (value: SliderValue) => (Array.isArray(value) ? value : [value]);

/**
 * Pick a number (or a range with two thumbs) by dragging along a track:
 * 6px track, cobalt fill, 16px thumbs with the focus halo. Arrow keys step,
 * Page Up/Down jump, Home/End go to the ends.
 *
 * Use for approximate values where the position matters more than the exact
 * number (zoom, thresholds, budgets in a filter). For exact amounts use
 * NumberField.
 *
 * `formatOptions` writes the value as money, a percentage or a unit that `Intl.NumberFormat` knows; `valueFormat`
 * writes it in any other way.
 *
 * Accepts the Radix props of the older wrapper (`value: number[]`, `defaultValue`,
 * `onValueChange`, `onValueCommit`, `min`, `max`, `step`, `disabled`) so
 * `components/ui/slider` can re-export it.
 */
export function Slider<P extends SliderProps>(props: Complete<P, SliderProps, NeedsName<P> & NeedsHandler<P, "value", "onChange", "defaultValue">>): ReactElement | null;
export function Slider({
  ref,
  className,
  label,
  showValue = false,
  valueFormat,
  value,
  defaultValue,
  onChange,
  onChangeEnd,
  onValueChange,
  onValueCommit,
  min = 0,
  max = 100,
  disabled,
  isDisabled,
  orientation = "horizontal",
  ...props
}: SliderProps) {
  const vertical = orientation === "vertical";
  return (
    <AriaSlider<SliderValue>
      {...props}
      ref={ref}
      value={value}
      // Radix defaulted a missing value to one thumb at `min`.
      defaultValue={value === undefined ? (defaultValue ?? min) : undefined}
      minValue={min}
      maxValue={max}
      orientation={orientation}
      isDisabled={isDisabled ?? disabled}
      onChange={(next) => {
        onChange?.(next);
        onValueChange?.(toArray(next));
      }}
      onChangeEnd={(next) => {
        onChangeEnd?.(next);
        onValueCommit?.(toArray(next));
      }}
      data-slot="slider"
      className={cn(
        "relative flex touch-none select-none flex-col gap-2 disabled:opacity-50",
        vertical ? "min-h-0 items-center" : "min-w-0",
        className,
      )}
    >
      {({ state }) => {
        // React Aria offers only `Intl` options, and finds the slider of a thumb by this very object: a copy would not do.
        if (valueFormat) {
          Object.assign(state, {
            getThumbValueLabel: (index: number) => valueFormat(state.getThumbValue(index)),
            getFormattedValue: () => state.values.map((entry) => valueFormat(entry)).join(" – "),
          });
        }
        return (
          <>
          {label || showValue ? (
            <div className="flex items-center justify-between gap-2">
              {label ? <FieldLabel>{label}</FieldLabel> : <span />}
              {/* The text of the app sets its own direction: "20 px" keeps its order in right-to-left text. */}
                {showValue ? <SliderOutput dir={valueFormat ? "auto" : undefined} className="text-xs tabular-nums text-foreground-secondary" /> : null}
            </div>
          ) : null}
          <SliderTrack
            data-slot="slider-track"
            className={cn("relative flex items-center", vertical ? "h-full w-(--size-step-4) flex-col" : "h-(--size-step-4) w-full")}
          >
            {({ state }) => {
              const percents = state.values.map((_, index) => state.getThumbPercent(index) * 100);
              const start = percents.length > 1 ? (percents[0] ?? 0) : 0;
              const end = percents.length > 1 ? (percents[percents.length - 1] ?? 0) : (percents[0] ?? 0);
              return (
                <>
                  <div
                    className={cn(

                      // position-exception: range and track overlay the slider axis
                      "absolute rounded-pill bg-background-active forced-track",
                      vertical ?
                      // direction-exception: slider track center uses physical coordinates
                      "inset-y-0 left-1/2 w-(--size-step-1-5) -translate-x-1/2" : "inset-x-0 top-1/2 h-(--size-step-1-5) -translate-y-1/2",
                    )}
                  />
                  <div
                    data-slot="slider-range"
                    className={cn(

                      // position-exception: range and track overlay the slider axis
                      "absolute rounded-pill bg-primary forced-on",
                      vertical ?
                      // direction-exception: slider track center uses physical coordinates
                      "left-1/2 w-(--size-step-1-5) -translate-x-1/2" : "top-1/2 h-(--size-step-1-5) -translate-y-1/2",
                    )}
                    style={
                      vertical
                        ? { bottom: `${start}%`, height: `${end - start}%` }
                        : { insetInlineStart: `${start}%`, width: `${end - start}%` }
                    }
                  />
                  {state.values.map((_, index) => (
                    <SliderThumb
                      key={index}
                      index={index}
                      data-slot="slider-thumb"
                      className={cn(
                        "size-(--size-step-4) rounded-pill border-2 border-primary bg-background-raised cursor-grab dragging:cursor-grabbing disabled:cursor-not-allowed",
                        "transition-[box-shadow] duration-(--duration-fast) ease-standard",
                        "hover:ring-2 hover:ring-ring/20 focus-visible:ring-2 focus-visible:ring-ring dragging:ring-2 dragging:ring-ring",
                        // The track is as thick as the thumb, so the thumb sits centred at offset 0.
                        vertical ?
                        // direction-exception: slider track center uses physical coordinates
                        "left-1/2" : "top-1/2",
                      )}
                    />
                  ))}
                </>
              );
            }}
          </SliderTrack>
          </>
        );
      }}
    </AriaSlider>
  );
}
