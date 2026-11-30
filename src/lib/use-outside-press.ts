import { useEffect, useRef, type RefObject } from "react";
import { hasOpenLayer, isOverlayAbovePeek } from "../components/peek/peek-containment";

/**
 * Marks a control or row outside a side panel that opens or switches the record shown in it. A press on it never
 * dismisses the panel: the control's own handler swaps the record, so the drawer does not close and reopen.
 * Kit `DataTable` rows with a row action carry it; put it on your own list rows and "open record" buttons.
 */
export const PEEK_SWITCH_ATTRIBUTE = "data-peek-switch";

/** A press that moves farther than this (px) between down and up is a drag, not a click. */
const DRAG_TOLERANCE_PX = 4;

/** The press that is about to dismiss a side panel; call `preventDefault()` to keep it open. */
export interface PeekInteractOutsideEvent {
  /** The element that was pressed outside the panel. */
  target: Element;
  /** `mouse`, `touch` or `pen`. */
  pointerType: string;
  /** The pointer-up that completed the press. */
  originalEvent: PointerEvent;
  defaultPrevented: boolean;
  /** Keep the panel open: for unsaved edits, a confirm-discard step, or a control that switches records. */
  preventDefault: () => void;
}

/**
 * Dismisses a side panel (Peek, non-modal Sheet) when a mouse or touch press starts and ends outside it. Not outside:
 * the panel itself; menus, selects, popovers, tooltips, toasts and dialogs above it; controls marked `data-peek-switch`;
 * a press that ends a drag or text selection; a press while one of the panel's own layers is open (that layer closes
 * first and the panel stays). Pointer events cover touch, so a tap beside a panel dismisses it and a scroll gesture
 * (pointercancel) does not.
 * @internal
 */
export function useOutsidePressDismiss({ isOpen, enabled, panelRef, pageRootsRef, onDismiss, onInteractOutside }: {
  isOpen: boolean;
  enabled: boolean;
  panelRef: RefObject<HTMLElement | null>;
  /** Children of <body> when the panel opened: the page. Anything added later is an overlay above it. */
  pageRootsRef: RefObject<ReadonlySet<Element>>;
  onDismiss: () => void;
  onInteractOutside?: (event: PeekInteractOutsideEvent) => void;
}) {
  const guardRef = useRef(onInteractOutside);
  guardRef.current = onInteractOutside;
  const dismissRef = useRef(onDismiss);
  dismissRef.current = onDismiss;
  useEffect(() => {
    if (!isOpen || !enabled) return;
    let press: { pointerId: number; x: number; y: number; ignored: boolean } | null = null;
    const isOutside = (target: EventTarget | null): target is Element => {
      const panel = panelRef.current;
      if (!panel || !(target instanceof Element) || panel.contains(target)) return false;
      if (isOverlayAbovePeek(target, panel, pageRootsRef.current)) return false;
      // A nested modal library may lock the page (`pointer-events: none`) and send presses to <body>.
      return document.body.style.pointerEvents !== "none";
    };
    const onPointerDown = (event: PointerEvent) => {
      press = null;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      const panel = panelRef.current;
      if (!panel || !isOutside(event.target)) return;
      // A layer that is open now takes this press (a select closes first); so does a control that switches the record.
      const ignored = hasOpenLayer(panel, pageRootsRef.current) || Boolean(event.target.closest(`[${PEEK_SWITCH_ATTRIBUTE}]`));
      press = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, ignored };
    };
    const onPointerUp = (event: PointerEvent) => {
      const started = press;
      press = null;
      if (!started || started.pointerId !== event.pointerId || started.ignored || !isOutside(event.target)) return;
      const moved = Math.hypot(event.clientX - started.x, event.clientY - started.y) > DRAG_TOLERANCE_PX;
      if (moved && (window.getSelection()?.toString() ?? "") !== "") return;
      let prevented = false;
      guardRef.current?.({
        target: event.target,
        pointerType: event.pointerType,
        originalEvent: event,
        get defaultPrevented() { return prevented; },
        preventDefault: () => { prevented = true; },
      });
      if (!prevented) dismissRef.current();
    };
    const onPointerCancel = () => { press = null; };
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("pointerup", onPointerUp, true);
    document.addEventListener("pointercancel", onPointerCancel, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("pointerup", onPointerUp, true);
      document.removeEventListener("pointercancel", onPointerCancel, true);
    };
  }, [isOpen, enabled, panelRef, pageRootsRef]);
}
