"use client";

import { useCallback, useState, type ReactNode } from "react";
import { UNSAFE_PortalProvider } from "react-aria/PortalProvider";

/**
 * Renders the Kit overlays (Popover, Menu, Select, Tooltip, FilterButton…)
 * opened inside `children` into this subtree instead of `document.body`.
 *
 * Only for hosting the Kit inside a foreign modal — e.g. a Radix/shadcn
 * Dialog or Sheet. Such modals disable pointer events outside their content,
 * pull focus back into it and close on any outside click, so a Kit popover
 * portalled to `body` would be unusable. Put `OverlayHost` inside the modal's
 * content element. Kit Dialogs/Sheets don't need it.
 */
export function OverlayHost({ children }: {
  /** Content rendered inside the overlay host; provide it when composing its body or slots. */
  children: ReactNode }) {
  const [container, setContainer] = useState<HTMLElement | null>(null);
  const getContainer = useCallback(() => container, [container]);
  return (
    <UNSAFE_PortalProvider getContainer={getContainer}>
      {children}
      {/* Positioned and zero-size: react-aria measures it to place overlays, and it never covers the modal. */}
      <div ref={setContainer} data-slot="overlay-host" className="absolute top-0 left-0 size-0" />
    </UNSAFE_PortalProvider>
  );
}
