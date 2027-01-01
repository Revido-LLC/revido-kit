"use client";

import { cloneElement, isValidElement, useContext, useMemo, useRef, type ReactElement, type ReactNode, type Ref } from "react";
import { mergeProps, mergeRefs, useFocusable } from "react-aria";
import {
  Tooltip as AriaTooltip,
  TooltipContext,
  TooltipTrigger,
  TooltipTriggerStateContext,
  useSlottedContext,
  type TooltipProps as AriaTooltipProps,
} from "react-aria-components";
import { useTooltipTriggerState } from "react-stately";
import { cn } from "../../lib/cn";
import { surfaceTier } from "../../lib/surface-styles";
import { useLocalDirection } from "../../lib/local-direction";
import { kitLayerStyle, popoverMotion, useOverlayPlacement } from "../../lib/overlay";

export interface TooltipProps {
  /** One trigger: Kit control, clipped text, native link, or a link component forwarding DOM props/ref. */
  children: ReactNode;
  /** Short label shown in the tooltip. */
  content: ReactNode;
  /** Keyboard shortcut rendered as keys after the label, e.g. `["⌘", "K"]` or `"E"`. */
  shortcut?: string | string[];
  /** Maximum width from Kit layout tokens. */
  size?: "compact" | "wide";
  /** Default `top`. */
  placement?: AriaTooltipProps["placement"];
  /** Shift the tooltip along the trigger's cross axis, in CSS pixels. */
  crossOffset?: number;
  /** Hover delay before opening, ms. Default 500 (keyboard focus opens immediately). */
  delay?: number;
  /** Delay before closing, ms. Default 0. */
  closeDelay?: number;
  /** Never shows the tooltip. */
  isDisabled?: boolean;
  /** Open state, when the app controls it. */
  isOpen?: boolean;
  /** Starts open, when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when it opens or closes. */
  onOpenChange?: (isOpen: boolean) => void;
  className?: string;
}

const tooltipSurface = (size: "compact" | "wide") => cn(
  `z-tooltip flex items-center gap-1.5 rounded-control ${surfaceTier.popover} border border-border px-2 py-1 text-xs text-popover-foreground shadow-popover`,
  size === "compact" ? "max-w-(--popover-width-xs)" : "max-w-(--popover-width-lg)",
  popoverMotion,
  "duration-(--duration-fast)",
);

/**
 * A short text hint for an icon-only or truncated control, optionally with its
 * keyboard shortcut. Opens after 500ms of hover or on keyboard focus.
 *
 * Wrap one trigger. React Aria focus hooks wire native text and links (including router
 * links that forward DOM props/ref), without adding a button or DOM wrapper.
 * Not for essential information
 * or interactive content — tooltips are invisible on touch; use a `Popover`.
 */
export function Tooltip({
  children,
  content,
  shortcut,
  size = "compact",
  placement = "top",
  crossOffset,
  delay = 500,
  closeDelay = 0,
  isDisabled,
  isOpen,
  defaultOpen,
  onOpenChange,
  className,
}: TooltipProps) {
  const keys = shortcut === undefined ? [] : Array.isArray(shortcut) ? shortcut : [shortcut];
  const child = isValidElement<{ className?: string }>(children) ? children : <span>{children}</span>;
  return (
    <TooltipTrigger
      delay={delay}
      closeDelay={closeDelay}
      isDisabled={isDisabled}
      isOpen={isOpen}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
    >
      <TooltipTarget>{child}</TooltipTarget>
      <LayerTooltip
        placement={placement}
        crossOffset={crossOffset}
        className={cn(tooltipSurface(size), className)}
      >
        <span>{content}</span>
        {keys.length > 0 ? (
          <kbd data-slot="tooltip-shortcut" className="flex items-center gap-0.5 font-sans">
            {keys.map((key, index) => (
              <span
                // Keys can repeat (e.g. "G G"), so the index is part of the key.
                key={`${key}-${index}`}
                className="inline-flex h-(--size-step-4) min-w-(--size-step-4) items-center justify-center rounded-sm bg-background/15 px-1 text-2xs font-medium"
              >
                {key}
              </span>
            ))}
          </kbd>
        ) : null}
      </LayerTooltip>
    </TooltipTrigger>
  );
}

/**
 * An open tooltip on an element that cannot be wrapped, such as a chip that React Aria renders from a collection. The
 * owner decides when it shows; `onClose` runs when the page scrolls away under it.
 * @internal
 */
export function AnchoredTooltip({ anchor, onClose, children }: { anchor: Element; onClose: () => void; children: ReactNode }) {
  const state = useTooltipTriggerState({ isOpen: true, onOpenChange: (open) => { if (!open) onClose(); } });
  const trigger = useMemo(() => ({ current: anchor }), [anchor]);
  return (
    // React Aria's Tooltip reads its state from here, also without a trigger.
    <TooltipTriggerStateContext.Provider value={state}>
      <LayerTooltip isOpen triggerRef={trigger} placement="top" className={tooltipSurface("wide")}>
        <span className="min-w-0 break-all">{children}</span>
      </LayerTooltip>
    </TooltipTriggerStateContext.Provider>
  );
}

/** React Aria's Tooltip in the Kit's layer, reading in the direction of the part of the page its trigger is in. */
function LayerTooltip({ placement, ...props }: AriaTooltipProps) {
  const placementProps = useOverlayPlacement();
  const trigger = useSlottedContext(TooltipContext);
  const state = useContext(TooltipTriggerStateContext);
  const { dir, place } = useLocalDirection(props.triggerRef ?? trigger?.triggerRef, state?.isOpen ?? false);
  return <AriaTooltip {...placementProps} offset={6} data-slot="tooltip" style={kitLayerStyle} dir={dir} {...props} placement={place(placement)} />;
}

function TooltipTarget({ children }: { children: ReactElement<{ className?: string; ref?: Ref<HTMLElement> }> }) {
  const ref = useRef<HTMLElement>(null);
  // useFocusable consumes TooltipTrigger's context without assigning an action
  // role to text (the higher-level Focusable component requires such a role).
  const { focusableProps } = useFocusable({}, ref);
  return cloneElement(children, {
    ...mergeProps(focusableProps, children.props),
    ref: mergeRefs(ref, children.props.ref),
    className: cn("outline-none focus-visible:ring-2 focus-visible:ring-ring", children.props.className),
  });
}
