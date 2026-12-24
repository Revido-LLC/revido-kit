"use client";

import { AnimatePresence, m, useReducedMotion } from "motion/react";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { useUNSAFE_PortalContext } from "react-aria/PortalProvider";
import {
  Dialog as AriaDialog,
  Modal,
  ModalOverlay,
  OverlayTriggerStateContext,
  type DialogRenderProps,
} from "react-aria-components";
import { cn } from "../../lib/cn";
import { surfaceTier } from "../../lib/surface-styles";
import { isInFloatingOverlay, shouldCloseModalOnInteractOutside } from "../../lib/overlay";
import { ModalPortalProvider } from "../../lib/modal-portal";
import { useOverlayState, type OverlayState } from "../../lib/overlay-state";
import { springs } from "../../motion";
import {
  DialogBody,
  DialogClose,
  DialogDescription,
  DialogDescriptionProvider,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  FocusTargets,
  useDescriptionWiring,
} from "../dialog/dialog";

const MotionModalOverlay = m.create(ModalOverlay);
const MotionModal = m.create(Modal);

// Side sheets float: inset from the viewport edges (--drawer-inset) with dialog corners, border and shadow, at every
// width. `overflow-clip` keeps the rounded corners clean without making the panel a scroll container.
const SIDES = {
  right:
  // direction-exception: sheet side names describe physical screen edges
  "inset-y-(--drawer-inset) right-(--drawer-inset) overflow-clip rounded-dialog border",
  left:
  // direction-exception: sheet side names describe physical screen edges
  "inset-y-(--drawer-inset) left-(--drawer-inset) overflow-clip rounded-dialog border",
  bottom: "inset-x-0 bottom-0 w-full rounded-t-dialog border-t",
} as const;

const WIDTHS = {
  xs: "w-(--drawer-width-xs)",
  sm: "w-(--drawer-width-sm)",
  md: "w-(--drawer-width-md)",
  lg: "w-(--drawer-width-lg)",
  xl: "w-(--drawer-width-xl)",
} as const;

// Past the full width so the inset gap and shadow of a floating panel are off screen too.
const OFFSCREEN = {
  right: { x: "110%" },
  left: { x: "-110%" },
  bottom: { y: "100%" },
} as const;

export type SheetSide = keyof typeof SIDES;
export type SheetSize = keyof typeof WIDTHS;

export interface SheetProps {
  /** Content rendered inside the sheet; provide it when composing its body or slots. */
  children?: ReactNode | ((opts: DialogRenderProps) => ReactNode);
  /** Edge it slides in from. Default `right`. */
  side?: SheetSide;
  /** Width for left/right sheets, from the `--drawer-width-*` tokens. Default `md`. */
  size?: SheetSize;
  /**
   * `true` (default): blocks the page with a backdrop and traps focus.
   * `false`: a non-modal panel — the page stays usable, focus is not trapped,
   * Escape inside the panel still closes it. Prefer `Peek` for record peeks
   * (resize + cookie width + Enter expand).
   */
  modal?: boolean;
  /** Close on a click outside (backdrop). Default true when modal, false when not. */
  isDismissable?: boolean;
  /** Disable closing with Escape. */
  isKeyboardDismissDisabled?: boolean;
  /** Controlled open state (only when not inside a `DialogTrigger`). */
  isOpen?: boolean;
  /** Initial uncontrolled open for the sheet; use it when the application does not control subsequent changes. */
  defaultOpen?: boolean;
  /** Receive open changes from the sheet; use it to synchronize controlled state. */
  onOpenChange?: (isOpen: boolean) => void;
  /** Element to focus when the surface opens instead of the first tabbable element. */
  initialFocusRef?: RefObject<HTMLElement | null>;
  /** Element to restore focus to when the surface closes (e.g., if the trigger unmounted). */
  finalFocusRef?: RefObject<HTMLElement | null>;
  /** Maximum height of a bottom sheet. Defaults to `95vh`. */
  maxHeight?: CSSProperties["maxHeight"];
  /** Called after a downward grabber swipe. Return `false` to keep the sheet open. */
  onRequestClose?: () => boolean | void;
  /** Accessible name when the sheet has no `SheetTitle`. */
  "aria-label"?: string;
  className?: string;
}

/**
 * Side panel that slides in from an edge with the `panel` spring: record
 * details, long forms, filters. Composes with `SheetHeader`, `SheetTitle`,
 * `SheetDescription`, `SheetBody`, `SheetFooter` and `SheetClose`.
 *
 * Animates with `m` from motion/react under the `LazyMotion` that `KitProvider`
 * sets up (or the app's own); reduced motion is also honoured here. Use inside
 * a `DialogTrigger` or control with `isOpen`. Not for short
 * decisions (use `Dialog`/`AlertDialog`).
 */
const markModal = (element: HTMLElement | null) => element?.setAttribute("aria-modal", "true");

export function Sheet({
  children,
  side = "right",
  size = "md",
  modal = true,
  isDismissable,
  isKeyboardDismissDisabled = false,
  isOpen,
  defaultOpen,
  onOpenChange,
  initialFocusRef,
  finalFocusRef,
  maxHeight = "95vh",
  onRequestClose,
  className,
  "aria-label": ariaLabel,
}: SheetProps) {
  const state = useOverlayState({ isOpen, defaultOpen, onOpenChange });
  const reduceMotion = useReducedMotion();
  const { describedBy, value } = useDescriptionWiring();
  const [portalHost, setPortalHost] = useState<Element | null>(null);
  const transition = reduceMotion ? { duration: 0 } : springs.panel;
  const fade = reduceMotion ? { duration: 0 } : { duration: 0.18 };
  // `pointer-events-auto` keeps the panel hittable when a nested Radix modal
  // popover sets `body { pointer-events: none }` — otherwise chrome clicks fall
  // through and React Aria dismisses the whole sheet.
  const panelClass = cn(
    `pointer-events-auto fixed flex flex-col border-border ${surfaceTier.overlay} text-body text-popover-foreground shadow-dialog outline-none`,
    SIDES[side],
    side !== "bottom" && WIDTHS[size],
    className,
  );
  const panelStyle = side === "bottom" ? { maxHeight } : { maxWidth: "calc(100% - 2 * var(--drawer-inset))" };
  const requestSwipeClose = () => {
    if (onRequestClose?.() !== false) state.close();
  };

  const content = (
    <DialogDescriptionProvider value={value}>
      <AriaDialog
        aria-label={ariaLabel}
        aria-describedby={describedBy}
        // A modal sheet says so to assistive tech (React Aria hides the page behind it but
        // filters an `aria-modal` prop, so set the attribute on the element).
        ref={modal ? markModal : undefined}
        data-slot="sheet"
        data-side={side}
        className="flex min-h-0 flex-1 flex-col justify-between outline-none"
      >
        {(opts) => <>
          <FocusTargets initialFocusRef={initialFocusRef} finalFocusRef={finalFocusRef} />
          {side === "bottom" ? <SheetGrabber onSwipeDown={requestSwipeClose} /> : null}
          {typeof children === "function" ? children(opts) : children}
        </>}
      </AriaDialog>
    </DialogDescriptionProvider>
  );

  if (!modal) {
    return (
      <NonModalSheet
        state={state}
        isDismissable={isDismissable ?? false}
        isKeyboardDismissDisabled={isKeyboardDismissDisabled}
      >
        {(ref) => (
          <AnimatePresence>
            {state.isOpen ? (
              <m.div
                ref={ref}
                key="sheet"
                data-slot="sheet-panel"
                className={cn("z-modal", panelClass)}
                style={panelStyle}
                initial={OFFSCREEN[side]}
                animate={{ x: 0, y: 0 }}
                exit={OFFSCREEN[side]}
                transition={transition}
              >
                {content}
              </m.div>
            ) : null}
          </AnimatePresence>
        )}
      </NonModalSheet>
    );
  }

  return (
    <AnimatePresence>
      {state.isOpen ? (
        <MotionModalOverlay
          key="sheet"
          isOpen
          onOpenChange={state.setOpen}
          isDismissable={isDismissable ?? true}
          isKeyboardDismissDisabled={isKeyboardDismissDisabled}
          shouldCloseOnInteractOutside={shouldCloseModalOnInteractOutside}
          data-slot="sheet-overlay"
          // The fade runs on a custom property, never on inline `opacity`: React Aria saves and restores that one while
          // the overlay enters, and on touch it can put Motion's first value (0) back after the fade has finished.
          className="pointer-events-auto fixed inset-0 z-modal bg-overlay opacity-(--sheet-overlay-opacity)"
          // motion-exception: mounts after interaction
          initial={{ "--sheet-overlay-opacity": 0 }}
          animate={{ "--sheet-overlay-opacity": 1 }}
          exit={{ "--sheet-overlay-opacity": 0 }}
          transition={fade}
        >
          <MotionModal
            ref={setPortalHost}
            data-slot="sheet-panel"
            className={cn("z-modal", panelClass)}
            style={panelStyle}
            initial={OFFSCREEN[side]}
            animate={{ x: 0, y: 0 }}
            exit={OFFSCREEN[side]}
            transition={transition}
          >
            <ModalPortalProvider panel={portalHost}>{content}</ModalPortalProvider>
          </MotionModal>
        </MotionModalOverlay>
      ) : null}
    </AnimatePresence>
  );
}

function SheetGrabber({ onSwipeDown }: { onSwipeDown: () => void }) {
  const start = useRef<{ pointerId: number; x: number; y: number } | null>(null);
  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    start.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };
  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const origin = start.current;
    start.current = null;
    if (!origin || origin.pointerId !== event.pointerId) return;
    const dx = event.clientX - origin.x;
    const dy = event.clientY - origin.y;
    if (dy >= 72 && dy > Math.abs(dx) * 1.5) onSwipeDown();
  };
  return (
    <div
      data-slot="sheet-grabber"
      aria-hidden="true"
      className="group/sheet-grabber flex h-(--size-step-7) shrink-0 cursor-grab touch-none items-center justify-center active:cursor-grabbing"
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => { start.current = null; }}
    >
      <span className="h-(--size-step-1) w-(--size-step-9) rounded-full bg-foreground-tertiary transition-colors duration-(--duration-fast) ease-standard hover:bg-border-strong active:bg-foreground-tertiary group-hover/sheet-grabber:bg-border-strong group-active/sheet-grabber:bg-foreground-tertiary motion-reduce:transition-none" />
    </div>
  );
}

/**
 * Non-modal shell: uses the active portal host, exposes the state to `SheetClose`,
 * closes on Escape from inside, and (opt-in) on a pointer-down outside.
 */
function NonModalSheet({
  state,
  isDismissable,
  isKeyboardDismissDisabled,
  children,
}: {
  state: OverlayState;
  isDismissable: boolean;
  isKeyboardDismissDisabled: boolean;
  children: (ref: RefObject<HTMLDivElement | null>) => ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const { isOpen, close } = state;
  const { getContainer } = useUNSAFE_PortalContext();

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape" || isKeyboardDismissDisabled) return;
      if (ref.current?.contains(event.target as Node)) close();
    }
    function onPointerDown(event: PointerEvent) {
      const target = event.target;
      if (!(target instanceof Element)) return;
      // Portaled pickers mount under <body>; don't treat them as outside.
      if (isInFloatingOverlay(target)) return;
      if (document.body.style.pointerEvents === "none") return;
      if (ref.current && !ref.current.contains(target)) close();
    }
    document.addEventListener("keydown", onKeyDown);
    if (isDismissable) document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [isOpen, close, isDismissable, isKeyboardDismissDisabled]);

  if (!mounted) return null;
  return createPortal(
    <OverlayTriggerStateContext.Provider value={state}>{children(ref)}</OverlayTriggerStateContext.Provider>,
    getContainer?.() ?? document.body,
  );
}

/** Title + description block of a Sheet. Same as `DialogHeader`. */
export const SheetHeader = DialogHeader;
/** The sheet's accessible name. Same as `DialogTitle`. */
export const SheetTitle = DialogTitle;
/** Supporting text, wired to `aria-describedby`. Same as `DialogDescription`. */
export const SheetDescription = DialogDescription;
/** Scrollable content area. Same as `DialogBody`. */
export const SheetBody = DialogBody;
/** Action row pinned to the bottom. Same as `DialogFooter`, with a top border. */
export function SheetFooter({ className, role, "aria-label": ariaLabel, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <DialogFooter data-slot="sheet-footer" role={role ?? (ariaLabel ? "region" : undefined)} aria-label={ariaLabel} className={cn("shrink-0 border-t border-border-subtle pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]", className)} {...props} />;
}
/** Closes the sheet. Same as `DialogClose`. */
export const SheetClose = DialogClose;
