"use client";

import { useLayoutEffect, useState, type CSSProperties, type ReactNode } from "react";
import { ModalPaddingContext, ModalPortalContext, ModalWidthContext, OVERLAY_EDGE_PADDING, OVERLAY_MAX_WIDTH_VAR } from "./overlay";

/**
 * Gives a Kit modal panel (Sheet, Dialog, Peek) a place for its floating children (Popover, Menu, Select,
 * ComboBox, DatePicker…) to open.
 *
 * Floating layers stay inside the panel's DOM so the modal keeps them reachable (React Aria hides everything
 * outside the modal from assistive tech and treats outside presses as dismissals). They portal into a host that
 * covers the viewport from its origin: React Aria positions an overlay relative to its portal container and
 * clamps it with the container's *own* origin ignored, so a container that sits at the panel's offset (a right
 * Sheet at x = 800) let a popover run past the viewport edge. A viewport-origin host makes container and viewport
 * coordinates identical, which restores flip/shift. The host is click-through; layers opt back in.
 *
 * The host also publishes the panel's width (`--overlay-max-width` and `useModalWidth`) so layers cap their width
 * to the drawer instead of the viewport.
 *
 * Render it inside the panel element and pass that element as `panel`. @internal
 */
export function ModalPortalProvider({ panel, children }: { panel: Element | null; children: ReactNode }) {
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  const [width, setWidth] = useState<number | undefined>();
  const [padding, setPadding] = useState<number | undefined>();

  useLayoutEffect(() => {
    if (!panel) return;
    const measure = () => {
      const rect = panel.getBoundingClientRect();
      setWidth(Math.round(rect.width));
      // A fixed panel hugging a viewport edge (a floating drawer) pushes the layer margin in by its own inset; a
      // centred dialog is far from every edge and needs no extra. Read from the box's offsets, not its rect, which
      // is mid-slide while the drawer animates in.
      const style = window.getComputedStyle(panel);
      const insets = style.position === "fixed" ? [style.top, style.right, style.bottom, style.left].map(parseFloat).filter((edge) => edge > 0) : [];
      const gap = insets.length ? Math.min(...insets) : 0;
      setPadding(OVERLAY_EDGE_PADDING + (gap <= OVERLAY_EDGE_PADDING * 2 ? Math.round(gap) : 0));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(panel);
    return () => observer.disconnect();
  }, [panel]);

  return (
    <ModalPortalContext.Provider value={host}>
      <ModalWidthContext.Provider value={width}>
        <ModalPaddingContext.Provider value={padding}>
        {children}
        <div
          ref={setHost}
          data-slot="overlay-host"
          // position-exception: viewport-origin portal host for floating layers; click-through, layers opt back in
          className="pointer-events-none fixed inset-0 z-popover *:pointer-events-auto"
          style={width ? ({ [OVERLAY_MAX_WIDTH_VAR]: `${Math.max(0, width - OVERLAY_EDGE_PADDING * 2)}px` } as CSSProperties) : undefined}
        />
        </ModalPaddingContext.Provider>
      </ModalWidthContext.Provider>
    </ModalPortalContext.Provider>
  );
}
