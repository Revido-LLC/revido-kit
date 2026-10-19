"use client";

import { AnimatePresence, m, useReducedMotion } from "motion/react";
import {
  useContext,
  useEffect,
  useRef,
  useState,
  type ContextType,
  type HTMLAttributes,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import {
  Dialog as AriaDialog,
  Modal,
  ModalOverlay,
  OverlayTriggerStateContext,
  type DialogRenderProps,
} from "react-aria-components";
import { cn } from "../../lib/cn";
import { isInFloatingOverlay, shouldCloseModalOnInteractOutside } from "../../lib/overlay";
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

type OverlayState = NonNullable<ContextType<typeof OverlayTriggerStateContext>>;

const SIDES = {
  right: "inset-y-0 right-0 h-full max-w-full border-l",
  left: "inset-y-0 left-0 h-full max-w-full border-r",
  bottom: "inset-x-0 bottom-0 max-h-[85vh] w-full rounded-t-dialog border-t",
} as const;

const WIDTHS = {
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
  defaultOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  /** Accessible name when the sheet has no `SheetTitle`. */
  "aria-label"?: string;
  className?: string;
}

/**
 * Side panel that slides in from an edge with the `panel` spring: record
 * details, long forms, filters. Composes with `SheetHeader`, `SheetTitle`,
 * `SheetDescription`, `SheetBody`, `SheetFooter` and `SheetClose`.
 *
 * Animates with `m` from motion/react — the app must provide `LazyMotion`
 * (and `MotionConfig reducedMotion="user"`); reduced motion is also honoured
 * here. Use inside a `DialogTrigger` or control with `isOpen`. Not for short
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
  className,
  "aria-label": ariaLabel,
}: SheetProps) {
  const state = useSheetState({ isOpen, defaultOpen, onOpenChange });
  const reduceMotion = useReducedMotion();
  const { describedBy, value } = useDescriptionWiring();
  const transition = reduceMotion ? { duration: 0 } : springs.panel;
  const fade = reduceMotion ? { duration: 0 } : { duration: 0.18 };
  // `pointer-events-auto` keeps the panel hittable when a nested Radix modal
  // popover sets `body { pointer-events: none }` — otherwise chrome clicks fall
  // through and React Aria dismisses the whole sheet.
  const panelClass = cn(
    "pointer-events-auto fixed flex flex-col border-border bg-popover text-body text-popover-foreground shadow-dialog outline-none",
    SIDES[side],
    side !== "bottom" && WIDTHS[size],
    className,
  );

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
        className="flex h-full min-h-0 flex-col outline-none"
      >
        {children}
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
                className={cn("z-drawer", panelClass)}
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
          className="pointer-events-auto fixed inset-0 z-drawer bg-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={fade}
        >
          <MotionModal
            data-slot="sheet-panel"
            className={panelClass}
            initial={OFFSCREEN[side]}
            animate={{ x: 0, y: 0 }}
            exit={OFFSCREEN[side]}
            transition={transition}
          >
            {content}
          </MotionModal>
        </MotionModalOverlay>
      ) : null}
    </AnimatePresence>
  );
}

/** Uses the surrounding DialogTrigger's state, or local (un)controlled state. */
function useSheetState({
  isOpen,
  defaultOpen,
  onOpenChange,
}: Pick<SheetProps, "isOpen" | "defaultOpen" | "onOpenChange">): OverlayState {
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

/**
 * Non-modal shell: portals to <body>, exposes the state to `SheetClose`,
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
    document.body,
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
export function SheetFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <DialogFooter className={cn("mt-auto border-t border-border-subtle pt-3 pb-3", className)} {...props} />;
}
/** Closes the sheet. Same as `DialogClose`. */
export const SheetClose = DialogClose;
