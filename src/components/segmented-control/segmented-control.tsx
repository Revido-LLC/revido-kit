"use client";

import { useRef, type ReactNode } from "react";
import { ToggleButton, ToggleButtonGroup } from "react-aria-components";
import { cn } from "../../lib/cn";
import { Tooltip } from "../tooltip/tooltip";
import { SegmentIndicator, useSegmentIndicator } from "../tabs/segment-indicator";
import { segmentStyles } from "../tabs/segment-styles";

export interface SegmentedControlOption<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
  isDisabled?: boolean;
}

export interface SegmentedControlProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: ReadonlyArray<SegmentedControlOption<T>>;
  "aria-label": string;
  size?: "sm" | "md";
  iconOnly?: boolean;
  /**
   * Hide the labels visually below this breakpoint (icons stay; the label stays
   * the accessible name). For view switches in tight toolbars on small screens.
   * Every option needs an `icon`.
   */
  hideLabelsBelow?: "sm" | "md";
  className?: string;
}

const SEGMENT_SELECTOR = '[data-slot="segmented-control-option"]';

const HIDDEN_LABEL = { sm: "max-sm:sr-only", md: "max-md:sr-only" } as const;

/**
 * An exclusive switch for how the same data is shown: Board/List, Day/Week/Month,
 * or chart type. Use Tabs when each choice owns a panel of content, Switch for on/off,
 * and Select when there are more than about five choices. Arrow keys move
 * between choices; Space and Enter select the focused choice.
 */
export function SegmentedControl<T extends string>({
  value,
  onChange,
  options,
  "aria-label": ariaLabel,
  size = "md",
  iconOnly = false,
  hideLabelsBelow,
  className,
}: SegmentedControlProps<T>) {
  const trackRef = useRef<HTMLDivElement>(null);
  const { box, animated } = useSegmentIndicator(trackRef, SEGMENT_SELECTOR, [value, options.length, size, iconOnly, hideLabelsBelow]);

  return (
    <ToggleButtonGroup
      ref={trackRef}
      data-slot="segmented-control"
      aria-label={ariaLabel}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={new Set([value])}
      onSelectionChange={(keys) => {
        const next = [...keys][0];
        if (next !== undefined && next !== value) onChange(next as T);
      }}
      // `relative isolate` anchors the sliding pill; `data-pill` tells the options it now paints the raised surface.
      data-pill={box ? "" : undefined}
      className={cn(segmentStyles.track, "group/segments relative isolate", className)}
    >
      <SegmentIndicator box={box} animated={animated} slot="segmented-control-indicator" />
      {options.map((option) => {
        const button = (
          <ToggleButton
            key={option.value}
            id={option.value}
            aria-label={iconOnly ? option.label : undefined}
            isDisabled={option.isDisabled}
            data-slot="segmented-control-option"
            className={cn(...segmentStyles.segment, segmentStyles.sizes[size])}
          >
            {option.icon}
            {iconOnly ? null : hideLabelsBelow ? <span className={HIDDEN_LABEL[hideLabelsBelow]}>{option.label}</span> : option.label}
          </ToggleButton>
        );
        return iconOnly ? <Tooltip key={option.value} content={option.label}>{button}</Tooltip> : button;
      })}
    </ToggleButtonGroup>
  );
}
