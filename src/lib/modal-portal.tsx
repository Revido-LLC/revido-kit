"use client";

import { useLayoutEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { ModalPortalContext } from "./overlay";
import { PageGutterRoot } from "./page-gutter";
import { observeResize } from "./use-resize-observer";
import { ViewportScopeContext, type ViewportScope } from "./viewport-scope";

/** Margin kept between a floating layer and the edge of the viewport or panel: React Aria's own default, in px. */
const EDGE_PX = 12;

/**
 * Gives a Kit modal panel (Sheet, Dialog, Peek) a place for its floating children (Popover, Menu, Select,
 * ComboBox, DatePicker…) to open.
 *
 * Floating layers stay inside the panel's DOM so the modal keeps them reachable (React Aria hides everything
 * outside the modal from assistive tech and treats outside presses as dismissals). They portal into a host that
 * covers the viewport from its origin: React Aria positions an overlay relative to its portal container and
 * clamps it with the container's *own* origin ignored, so a container sitting at the panel's offset (a right
 * Sheet at x = 800) let a popover run past the viewport edge. A viewport-origin host makes container and viewport
 * coordinates identical, which restores flip and shift. The host is click-through; layers opt back in.
 *
 * The host re-defines `--popover-viewport-max` for the panel, so the existing width caps (`max-w-(--popover-viewport-max)`)
 * shrink a layer to the drawer instead of the viewport. Render it inside the panel element and pass that element as
 * `panel`. @internal
 */
export function ModalPortalProvider({ panel, viewport = null, children }: { panel: Element | null;
  /** The `KitViewportScope` that the panel opens in. Without it the panel lies over the window. */
  viewport?: ViewportScope | null; children: ReactNode }) {
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  const [measured, setMeasured] = useState<{ width: number; padding: number }>();

  useLayoutEffect(() => {
    if (!panel) return;
    const measure = () => {
      // A fixed panel hugging a viewport edge (a floating drawer) pushes the layer margin in by its own inset; a
      // centred dialog is far from every edge and needs no extra. Read from the box's offsets, not its rect, which
      // is mid-slide while the drawer animates in.
      const style = window.getComputedStyle(panel);
      const insets = style.position === "fixed" ? [style.top, style.right, style.bottom, style.left].map(parseFloat).filter((edge) => edge > 0) : [];
      const inset = Math.min(EDGE_PX * 2, ...insets);
      setMeasured({ width: Math.round(panel.getBoundingClientRect().width), padding: EDGE_PX + (inset < EDGE_PX * 2 ? inset : 0) });
    };
    measure();
    return observeResize([panel], measure);
  }, [panel]);

  const value = useMemo(() => ({ host, width: measured?.width, padding: measured?.padding }), [host, measured]);
  return (
    <ModalPortalContext.Provider value={value}>
      {/* A panel over the whole page: its content follows the window again. */}
      <ViewportScopeContext.Provider value={viewport}><PageGutterRoot>{children}</PageGutterRoot></ViewportScopeContext.Provider>
      <div
        ref={setHost}
        data-slot="overlay-host"
        // position-exception: viewport-origin portal host for floating layers; click-through, layers opt back in
        className="pointer-events-none fixed inset-0 z-popover *:pointer-events-auto"
        style={measured?.width ? ({ "--popover-viewport-max": `${Math.max(0, measured.width - EDGE_PX * 2)}px` } as CSSProperties) : undefined}
      />
    </ModalPortalContext.Provider>
  );
}
