"use client";

import { useEffect, useRef, type ComponentProps } from "react";
import { useFocusManager, FocusScope } from "react-aria";
import { useMediaQuery } from "../../lib/use-media-query";
import { useIsomorphicLayoutEffect } from "../../lib/use-isomorphic-layout-effect";
import { cn } from "../../lib/cn";

export interface ResponsivePanelProps extends Omit<ComponentProps<"div">, "role" | "aria-modal"> {
  /** Accessible name for the responsive panel; provide it when the control needs a clear label. */
  label: string;
  /** Open content becomes a modal on small screens; desktop remains in the document layout. */
  active?: boolean;
  /** Breakpoint below which responsive panel becomes a modal; choose it for narrow layouts. */
  modalBelow?: "sm" | "md" | false;
  /** Handle dismiss from the responsive panel; provide it when the application needs to respond to that interaction. */
  onDismiss?: () => void;
}

/** Responsive presentation and focus containment, without owning data or save policy. */
export function ResponsivePanel({ label, active = true, modalBelow = "sm", onDismiss, onKeyDown, className, children, ref, ...props }: ResponsivePanelProps) {
  const narrow = useMediaQuery(modalBelow === "md" ? "(max-width: 767px)" : "(max-width: 639px)");
  const modal = active && Boolean(modalBelow) && narrow;
  return <FocusScope contain={modal}><PanelContent {...props} ref={ref} label={label} modal={modal} onDismiss={onDismiss} onKeyDown={onKeyDown} className={className}>{children}</PanelContent></FocusScope>;
}

function PanelContent({ label, modal, onDismiss, onKeyDown, className, children, ref, ...props }: ResponsivePanelProps & { modal: boolean }) {
  const focusManager = useFocusManager();
  const root = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const wasModal = useRef(false);

  // Snapshot before descendants commit their own autofocus.
  const activationFocus = modal && !wasModal.current && typeof document !== "undefined" ? document.activeElement : null;

  // FocusScope's autofocus/restoration follow mount, but this scope deliberately
  // survives close and breakpoint changes so editors keep their local state.
  useEffect(() => {
    const panel = root.current;
    if (!panel) return;
    if (modal && !wasModal.current) {
      const focused = panel.ownerDocument.activeElement;
      const previous = activationFocus instanceof HTMLElement && !panel.contains(activationFocus) ? activationFocus : focused;
      if (previous instanceof HTMLElement && !panel.contains(previous)) opener.current = previous;
      if (!panel.contains(focused)) focusManager?.focusFirst({ tabbable: true }) ?? panel.focus();
    } else if (!modal && wasModal.current) {
      const focused = panel.ownerDocument.activeElement;
      if (opener.current?.isConnected && (panel.contains(focused) || focused === panel.ownerDocument.body)) opener.current.focus();
      opener.current = null;
    }
    wasModal.current = modal;
  }, [modal, focusManager, activationFocus]);

  useIsomorphicLayoutEffect(() => {
    const panel = root.current;
    return () => {
      const previousOpener = opener.current;
      // Restore after the scope's containment listeners and DOM have gone away.
      queueMicrotask(() => {
        if (panel && !panel.isConnected && previousOpener?.isConnected && (panel.contains(panel.ownerDocument.activeElement) || panel.ownerDocument.activeElement === panel.ownerDocument.body)) previousOpener.focus();
      });
      opener.current = null;
      wasModal.current = false;
    };
  }, []);

  return <div {...props} ref={node => { root.current = node; if (typeof ref === "function") return ref(node); if (ref) ref.current = node; }} tabIndex={props.tabIndex ?? -1}
      data-slot="responsive-panel" data-modal={modal || undefined}
      role={modal ? "dialog" : undefined} aria-modal={modal || undefined} aria-label={modal ? label : props["aria-label"]}
      className={cn("flex min-h-0 min-w-0 flex-col bg-background", modal &&
        // position-exception: responsive panel becomes a viewport modal on small screens
        "fixed inset-0 z-modal overflow-auto", className)}
      onKeyDown={event => {
        onKeyDown?.(event);
        if (!event.defaultPrevented && modal && event.key === "Escape" && event.currentTarget.contains(event.target as Node) && onDismiss) {
          event.preventDefault(); event.stopPropagation(); onDismiss();
        }
      }}>{children}</div>;
}
