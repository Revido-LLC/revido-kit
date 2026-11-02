"use client";

import { useContext, useState, type ContextType } from "react";
import { OverlayTriggerStateContext } from "react-aria-components";

/** Open/close state of a dialog-like overlay (React Aria's trigger state). */
export type OverlayState = NonNullable<ContextType<typeof OverlayTriggerStateContext>>;

interface OverlayStateProps {
  isOpen?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
}

/**
 * Internal: uses the surrounding `DialogTrigger`'s state, or local
 * (un)controlled state when the overlay is controlled or stands alone. Lets
 * animated overlays (Dialog, Sheet) mount and unmount themselves inside
 * `AnimatePresence` so their exit animation can play.
 */
export function useOverlayState({ isOpen, defaultOpen, onOpenChange }: OverlayStateProps): OverlayState {
  const context = useContext(OverlayTriggerStateContext);
  const [uncontrolled, setUncontrolled] = useState(defaultOpen ?? false);
  const useLocal = isOpen !== undefined || defaultOpen !== undefined || !context;
  if (!useLocal) return context;
  const open = isOpen ?? uncontrolled;
  const setOpen = (next: boolean) => {
    if (isOpen === undefined) setUncontrolled(next);
    onOpenChange?.(next);
  };
  return {
    isOpen: open,
    setOpen,
    open: () => setOpen(true),
    close: () => setOpen(false),
    toggle: () => setOpen(!open),
    point: null,
    setPoint: () => {},
  };
}
