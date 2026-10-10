"use client";

import type { ReactNode } from "react";
import { ToggleButton, ToggleButtonGroup } from "react-aria-components";
import { cn } from "../../lib/cn";
import { Tooltip } from "../tooltip/tooltip";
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
  className?: string;
}

/**
 * An exclusive switch for how the same data is shown: Board/List, Day/Week/Month,
 * or chart type. Use Tabs for page or section navigation, Switch for on/off,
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
  className,
}: SegmentedControlProps<T>) {
  return (
    <ToggleButtonGroup
      data-slot="segmented-control"
      aria-label={ariaLabel}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={new Set([value])}
      onSelectionChange={(keys) => {
        const next = [...keys][0];
        if (next !== undefined && next !== value) onChange(next as T);
      }}
      className={cn(segmentStyles.track, className)}
    >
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
            {iconOnly ? null : option.label}
          </ToggleButton>
        );
        return iconOnly ? <Tooltip key={option.value} content={option.label}>{button}</Tooltip> : button;
      })}
    </ToggleButtonGroup>
  );
}
