"use client";

import { useRef } from "react";
import { ToggleButton, ToggleButtonGroup } from "react-aria-components";
import { cn } from "../../lib/cn";
import { OptionItemContent } from "../option/option-item-content";
import type { Option } from "../option/option";
import { Tooltip } from "../tooltip/tooltip";
import { SegmentIndicator, useSegmentIndicator } from "../tabs/segment-indicator";
import { segmentStyles } from "../tabs/segment-styles";

export interface SegmentedControlOption<T extends string> extends Omit<Option, "id"> {
  value: T;
}

export interface SegmentedControlProps<T extends string> {
  /** Controlled value displayed by the segmented control; provide it when the application owns the current value. */
  value: T;
  /** Receive changes from the segmented control; use it to update controlled application state. */
  onChange: (value: T) => void;
  /** Options rendered by the segmented control; provide them when configuring its content. */
  options: ReadonlyArray<SegmentedControlOption<T>>;
  /** Accessible name for the segmented control; provide it when the control needs a clear label. */
  "aria-label": string;
  /** Control size for the segmented control; choose a compact size in dense layouts or a larger size for touch targets. */
  size?: "sm" | "md" | "lg";
  /** Strong selection for a primary workspace view; neutral keeps the compact toolbar treatment. */
  emphasis?: "neutral" | "primary";
  /** Show only option icons in segmented control; use it when an accessible label is still provided. */
  iconOnly?: boolean;
  /**
   * Hide the labels visually below this breakpoint (icons stay; the label stays
   * the accessible name). For view switches in tight toolbars on small screens.
   * Every option needs a `leading` visual.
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
  emphasis = "neutral",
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
      data-emphasis={emphasis}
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
      className={cn(segmentStyles.track, "group/segments relative isolate", emphasis === "primary" && "gap-1 rounded-control border border-border p-1", className)}
    >
      <SegmentIndicator box={box} animated={animated} slot="segmented-control-indicator" className={emphasis === "primary" ? "rounded-control bg-primary" : undefined} />
      {options.map((option) => {
        const button = (
          <ToggleButton
            key={option.value}
            id={option.value}
            aria-label={iconOnly ? option.label : undefined}
            isDisabled={option.isDisabled}
            data-slot="segmented-control-option"
            className={cn(...segmentStyles.segment, segmentStyles.sizes[size], emphasis === "primary" && "rounded-control selected:bg-primary selected:text-primary-foreground selected:font-semibold")}
          >
            <OptionItemContent inheritIconColor={emphasis === "primary"} presentation="value" label={option.label} leading={option.leading} hideLabel={iconOnly} labelClassName={hideLabelsBelow ? HIDDEN_LABEL[hideLabelsBelow] : undefined} />
          </ToggleButton>
        );
        return iconOnly ? <Tooltip key={option.value} content={option.label}>{button}</Tooltip> : button;
      })}
    </ToggleButtonGroup>
  );
}
