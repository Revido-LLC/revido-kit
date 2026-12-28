import { useContext, useEffect, useRef } from "react";
import { OverlayTriggerStateContext } from "react-aria-components";

/**
 * Ref for the list or dialog inside a popover. React Aria focuses it when it mounts, but a popover that opens again
 * while it still closes keeps the same one. Without this, focus is nowhere then, and the arrow keys and Escape do nothing.
 * A submenu opens under the pointer without taking focus, so it passes `false`.
 * @internal
 */
export function useReopenFocus<T extends HTMLElement>(takesFocus = true) {
  const ref = useRef<T>(null);
  const isOpen = useContext(OverlayTriggerStateContext)?.isOpen;
  const hasClosed = useRef(false);
  useEffect(() => {
    if (isOpen === false) hasClosed.current = true;
    else if (hasClosed.current) {
      hasClosed.current = false;
      if (takesFocus && !ref.current?.contains(document.activeElement)) ref.current?.focus();
    }
  }, [isOpen, takesFocus]);
  return ref;
}
