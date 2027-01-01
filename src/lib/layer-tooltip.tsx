"use client";

import { useContext, useEffect, useId, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { Tooltip as AriaTooltip, TooltipContext, TooltipTriggerStateContext, useSlottedContext, type TooltipProps as AriaTooltipProps } from "react-aria-components";
import { useTooltipTriggerState } from "react-stately";
import { cn } from "./cn";
import { isFocusVisible, isKeyboardModality } from "./interaction-modality";
import { useLocalDirection } from "./local-direction";
import { kitLayerStyle, popoverMotion, useOverlayPlacement } from "./overlay";
import { surfaceTier } from "./surface-styles";

/** @internal */
export const tooltipSurface = (size: "compact" | "wide") => cn(
  `z-tooltip flex items-center gap-1.5 rounded-control ${surfaceTier.popover} border border-border px-2 py-1 text-xs text-popover-foreground shadow-popover`,
  size === "compact" ? "max-w-(--popover-width-xs)" : "max-w-(--popover-width-lg)",
  popoverMotion,
  "duration-(--duration-fast)",
);

/** @internal React Aria's Tooltip in the Kit's layer, reading in the direction of the part of the page its trigger is in. */
export function LayerTooltip({ placement, ...props }: AriaTooltipProps) {
  const placementProps = useOverlayPlacement();
  const trigger = useSlottedContext(TooltipContext);
  const state = useContext(TooltipTriggerStateContext);
  const { dir, place } = useLocalDirection(props.triggerRef ?? trigger?.triggerRef, state?.isOpen ?? false);
  return <AriaTooltip {...placementProps} offset={6} data-slot="tooltip" style={kitLayerStyle} dir={dir} {...props} placement={place(placement)} />;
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

/**
 * One tooltip for a long list: it shows the text of `attribute` on the element under the pointer, or with keyboard
 * focus, inside `container`. A `Tooltip` around every row would cost each of them several hooks and contexts.
 * @internal
 */
export function DelegatedTooltip({ container, attribute, placement, delay }: { container: RefObject<HTMLElement | null>; attribute: string; placement: AriaTooltipProps["placement"]; delay: number }) {
  const state = useTooltipTriggerState({ delay, closeDelay: 0 });
  const [anchor, setAnchor] = useState<Element | null>(null);
  const trigger = useMemo(() => ({ current: anchor }), [anchor]);
  const latest = useRef(state);
  useEffect(() => { latest.current = state; });
  const id = useId();
  const { isOpen } = state;
  useEffect(() => {
    if (!anchor || !isOpen || anchor.hasAttribute("aria-describedby")) return;
    anchor.setAttribute("aria-describedby", id);
    return () => anchor.removeAttribute("aria-describedby");
  }, [anchor, isOpen, id]);

  useEffect(() => {
    const root = container.current;
    if (!root) return;
    let current: Element | null = null;
    const find = (target: EventTarget | null) => target instanceof Element ? target.closest(`[${attribute}]`) : null;
    const show = (element: Element, isImmediate: boolean) => {
      current = element;
      setAnchor(element);
      latest.current.open(isImmediate);
    };
    const hide = () => { current = null; latest.current.close(true); };
    const onPointerOver = (event: PointerEvent) => {
      const next = find(event.target);
      // Rows that move under a resting pointer, with the keyboard in use, are not hovered by anyone.
      if (event.pointerType === "touch" || next === current || (next && isKeyboardModality())) return;
      if (current) hide();
      if (next) show(next, false);
    };
    const onFocusIn = (event: FocusEvent) => { const next = find(event.target); if (next && isFocusVisible()) show(next, true); };
    const onEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !latest.current.isOpen) return;
      event.stopPropagation();
      hide();
    };
    const gone: (keyof HTMLElementEventMap)[] = ["pointerleave", "focusout", "pointerdown", "keydown"];
    root.addEventListener("pointerover", onPointerOver);
    root.addEventListener("focusin", onFocusIn);
    gone.forEach((type) => root.addEventListener(type, hide));
    root.ownerDocument.addEventListener("keydown", onEscape, true);
    return () => {
      root.removeEventListener("pointerover", onPointerOver);
      root.removeEventListener("focusin", onFocusIn);
      gone.forEach((type) => root.removeEventListener(type, hide));
      root.ownerDocument.removeEventListener("keydown", onEscape, true);
    };
  }, [container, attribute]);

  return (
    <TooltipTriggerStateContext.Provider value={state}>
      <LayerTooltip triggerRef={trigger} placement={placement} className={tooltipSurface("compact")}>
        <span id={id}>{anchor?.getAttribute(attribute)}</span>
      </LayerTooltip>
    </TooltipTriggerStateContext.Provider>
  );
}
