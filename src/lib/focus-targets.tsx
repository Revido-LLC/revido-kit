"use client";

import { useContext, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { OverlayTriggerStateContext } from "react-aria-components";
import { currentOpeners, focusOpener, giveFocus, rememberOpeners } from "./openers";

/** @internal */
export interface FocusTargetsProps {
  /** Element to focus when the surface opens instead of the first tabbable element. */
  initialFocusRef?: RefObject<HTMLElement | null>;
  /** Element to restore focus to when the surface closes (e.g., if the trigger unmounted). */
  finalFocusRef?: RefObject<HTMLElement | null>;
  /** The surface, to bring focus back into it when it is opened again while it still closes. */
  panel: Element | null;
}

/**
 * Internal: focuses `initialFocusRef` after a dialog surface mounts, and
 * `finalFocusRef` when it unmounts. Without one React Aria gives focus back, but
 * not after a surface that opened from a menu item and closes again within half a
 * second: it then does not know which layer was active, so what opened it is focused here.
 * Rendered inside the surface, so mount and unmount track its open and close.
 * A surface opened again while it still closes
 * does not mount again, so React Aria would leave focus on the page behind it,
 * where Escape and Tab do not reach the dialog: focus moves in here instead.
 * While it closes, the surface is inert: a second Enter must not press its button again.
 * @internal
 */
export function FocusTargets({ initialFocusRef, finalFocusRef, panel }: FocusTargetsProps) {
  const isOpen = useContext(OverlayTriggerStateContext)?.isOpen ?? true;
  // Read while rendering: a menu item is still there, and a field with `autoFocus` has not taken focus yet.
  const [openers] = useState(currentOpeners);
  useLayoutEffect(() => {
    if (panel) rememberOpeners(panel, openers);
  }, [panel, openers]);
  const wasOpen = useRef(isOpen);
  useLayoutEffect(() => {
    // Only on a change: what else makes a surface inert, such as a dialog over it, stays in charge while it is open.
    if (wasOpen.current !== isOpen) panel?.toggleAttribute("inert", !isOpen);
  }, [isOpen, panel]);
  useEffect(() => {
    if (wasOpen.current === isOpen) return;
    wasOpen.current = isOpen;
    if (!isOpen || !panel || panel.contains(document.activeElement)) return;
    const target = initialFocusRef?.current ?? panel.querySelector<HTMLElement>('[role="dialog"], [role="alertdialog"]');
    target?.focus();
  }, [isOpen, panel, initialFocusRef]);
  // Latest refs without re-running the mount effect (a new ref object mid-open
  // must not refocus or restore early).
  const latest = useRef<Partial<FocusTargetsProps>>({});
  useLayoutEffect(() => {
    latest.current = { initialFocusRef, finalFocusRef, panel };
  });
  // Guard against React StrictMode's dev-only mount -> cleanup -> remount replay
  // so finalFocusRef only runs on a real unmount.
  const mountedRef = useRef(false);
  useEffect(() => {
    mountedRef.current = true;
    const frame = requestAnimationFrame(() => {
      const target = latest.current.initialFocusRef?.current;
      if (target?.isConnected) target.focus();
    });
    return () => {
      mountedRef.current = false;
      cancelAnimationFrame(frame);
      const target = latest.current.finalFocusRef?.current;
      const { panel: surface } = latest.current;
      const page = document;
      const isFocusLost = () => {
        const active = page.activeElement;
        // Someone who already went on, into a field on the page, keeps the focus there.
        return !mountedRef.current && (!active || active === page.body || !active.isConnected);
      };
      // React Aria restores focus in a requestAnimationFrame during unmount; a
      // microtask lands first, so the requested target wins even when the
      // trigger that opened the surface has already unmounted.
      queueMicrotask(() => {
        if (isFocusLost()) giveFocus(target);
      });
      // After React Aria's own frame, for when it did not. A non-modal sheet has no `panel` here: it gives focus back
      // itself, as soon as it starts to close.
      if (surface) requestAnimationFrame(() => {
        if (isFocusLost()) focusOpener(openers);
      });
    };
  }, [openers]);
  return null;
}
