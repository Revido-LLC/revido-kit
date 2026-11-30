"use client";

import { AnimatePresence, m, useReducedMotion } from "motion/react";
import {
  useEffect,
  useLayoutEffect,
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
import { ModalPortalContext, shouldCloseModalOnInteractOutside } from "../../lib/overlay";
import { PEEK_SWITCH_ATTRIBUTE, useOutsidePressDismiss, type PeekInteractOutsideEvent } from "../../lib/use-outside-press";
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
  useDescriptionWiring,
} from "../dialog/dialog";

const MotionModalOverlay = m.create(ModalOverlay);
const MotionModal = m.create(Modal);

const SIDES = {
  right:
  // direction-exception: sheet side names describe physical screen edges
  "inset-y-0 right-0 h-full max-w-full border-l",
  left:
  // direction-exception: sheet side names describe physical screen edges
  "inset-y-0 left-0 h-full max-w-full border-r",
  bottom: "inset-x-0 bottom-0 w-full rounded-t-dialog border-t",
} as const;

const WIDTHS = {
  xs: "w-(--drawer-width-xs)",
  sm: "w-(--drawer-width-sm)",
  md: "w-(--drawer-width-md)",
  lg: "w-(--drawer-width-lg)",
  xl: "w-(--drawer-width-xl)",
} as const;

const OFFSCREEN = {
  right: { x: "100%" },
  left: { x: "-100%" },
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
  /**
   * Close when a press outside the sheet ends (the backdrop when modal, the page beside it when not). A non-modal sheet
   * ignores presses on its own menus, selects and dialogs, on controls marked `data-peek-switch`, and drags. Set `false`
   * for a sheet holding unsaved work, or guard with `onInteractOutside`. @default true
   */
  isDismissable?: boolean;
  /** Called before an outside press closes the sheet; `event.preventDefault()` keeps it open (dirty form, confirm step). */
  onInteractOutside?: (event: PeekInteractOutsideEvent) => void;
  /** Disable closing with Escape. */
  isKeyboardDismissDisabled?: boolean;
  /** Controlled open state (only when not inside a `DialogTrigger`). */
  isOpen?: boolean;
  /** Initial uncontrolled open for the sheet; use it when the application does not control subsequent changes. */
  defaultOpen?: boolean;
  /** Receive open changes from the sheet; use it to synchronize controlled state. */
  onOpenChange?: (isOpen: boolean) => void;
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
/** The modal Sheet's outside press reaches us as an element only: a guard sees a synthetic event for it. */
function outsideGuardPrevents(guard: SheetProps["onInteractOutside"], target: Element): boolean {
  if (!guard) return false;
  let prevented = false;
  guard({ target, pointerType: "mouse", originalEvent: undefined as unknown as PointerEvent, get defaultPrevented() { return prevented; }, preventDefault: () => { prevented = true; } });
  return prevented;
}

const markModal = (element: HTMLElement | null) => element?.setAttribute("aria-modal", "true");

export function Sheet({
  children,
  side = "right",
  size = "md",
  modal = true,
  isDismissable,
  onInteractOutside,
  isKeyboardDismissDisabled = false,
  isOpen,
  defaultOpen,
  onOpenChange,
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
  const panelStyle = side === "bottom" ? { maxHeight } : undefined;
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
        isDismissable={isDismissable ?? true}
        onInteractOutside={onInteractOutside}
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
          shouldCloseOnInteractOutside={(element) => shouldCloseModalOnInteractOutside(element) && !outsideGuardPrevents(onInteractOutside, element)}
          data-slot="sheet-overlay"
          className="pointer-events-auto fixed inset-0 z-modal bg-overlay"
          // motion-exception: mounts after interaction
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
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
            <ModalPortalContext.Provider value={portalHost}>{content}</ModalPortalContext.Provider>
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
      className="flex h-(--size-step-7) shrink-0 touch-none items-center justify-center"
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => { start.current = null; }}
    >
      <span className="h-(--size-step-1) w-(--size-step-9) rounded-full bg-foreground-tertiary" />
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
  onInteractOutside,
  children,
}: {
  state: OverlayState;
  isDismissable: boolean;
  isKeyboardDismissDisabled: boolean;
  onInteractOutside?: (event: PeekInteractOutsideEvent) => void;
  children: (ref: RefObject<HTMLDivElement | null>) => ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const pageRootsRef = useRef<ReadonlySet<Element>>(new Set());
  const [mounted, setMounted] = useState(false);
  const { isOpen, close } = state;
  const { getContainer } = useUNSAFE_PortalContext();

  useEffect(() => setMounted(true), []);
  // Children of <body> when the sheet opened: the page. Anything added later is an overlay above it.
  useLayoutEffect(() => {
    if (isOpen) pageRootsRef.current = new Set(Array.from(document.body.children).filter((child) => child !== ref.current && !ref.current?.contains(child)));
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape" || isKeyboardDismissDisabled) return;
      if (ref.current?.contains(event.target as Node)) close();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen, close, isKeyboardDismissDisabled]);
  useOutsidePressDismiss({ isOpen, enabled: isDismissable, panelRef: ref, pageRootsRef, onDismiss: close, onInteractOutside });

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
