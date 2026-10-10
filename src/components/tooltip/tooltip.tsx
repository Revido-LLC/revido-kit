"use client";

import type { ReactNode } from "react";
import {
  Tooltip as AriaTooltip,
  TooltipTrigger,
  type TooltipProps as AriaTooltipProps,
} from "react-aria-components";
import { cn } from "../../lib/cn";
import { kitLayerStyle } from "../popover/popover";

export interface TooltipProps {
  /** The trigger: a Kit `Button` (or any focusable React Aria element). */
  children: ReactNode;
  /** Short label shown in the tooltip. */
  content: ReactNode;
  /** Keyboard shortcut rendered as keys after the label, e.g. `["⌘", "K"]` or `"E"`. */
  shortcut?: string | string[];
  /** Default `top`. */
  placement?: AriaTooltipProps["placement"];
  /** Hover delay before opening, ms. Default 500 (keyboard focus opens immediately). */
  delay?: number;
  /** Delay before closing, ms. Default 0. */
  closeDelay?: number;
  isDisabled?: boolean;
  isOpen?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  className?: string;
}

/**
 * A short text hint for an icon-only or truncated control, optionally with its
 * keyboard shortcut. Opens after 500ms of hover or on keyboard focus.
 *
 * Wrap a single focusable trigger (Kit `Button`). Not for essential information
 * or interactive content — tooltips are invisible on touch; use a `Popover`.
 */
export function Tooltip({
  children,
  content,
  shortcut,
  placement = "top",
  delay = 500,
  closeDelay = 0,
  isDisabled,
  isOpen,
  defaultOpen,
  onOpenChange,
  className,
}: TooltipProps) {
  const keys = shortcut === undefined ? [] : Array.isArray(shortcut) ? shortcut : [shortcut];
  return (
    <TooltipTrigger
      delay={delay}
      closeDelay={closeDelay}
      isDisabled={isDisabled}
      isOpen={isOpen}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
    >
      {children}
      <AriaTooltip
        placement={placement}
        offset={6}
        data-slot="tooltip"
        style={kitLayerStyle}
        className={cn(
          "z-popover flex max-w-64 items-center gap-1.5 rounded-sm bg-foreground px-2 py-1 text-xs text-background",
          "entering:animate-in entering:fade-in-0 entering:zoom-in-95",
          "exiting:animate-out exiting:fade-out-0 exiting:zoom-out-95",
          "duration-(--duration-fast) ease-standard motion-reduce:animate-none",
          className,
        )}
      >
        <span>{content}</span>
        {keys.length > 0 ? (
          <kbd data-slot="tooltip-shortcut" className="flex items-center gap-0.5 font-sans">
            {keys.map((key, index) => (
              <span
                // Keys can repeat (e.g. "G G"), so the index is part of the key.
                key={`${key}-${index}`}
                className="inline-flex h-4 min-w-4 items-center justify-center rounded-sm bg-background/15 px-1 text-2xs font-medium"
              >
                {key}
              </span>
            ))}
          </kbd>
        ) : null}
      </AriaTooltip>
    </TooltipTrigger>
  );
}
