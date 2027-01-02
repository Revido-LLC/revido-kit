"use client";

import { AnimatePresence, useIsPresent, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import {
  useContext,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
  type RefObject,
  type ReactElement,
} from "react";
import { createPortal } from "react-dom";
import { useUNSAFE_PortalContext } from "react-aria/PortalProvider";
import {
  Modal,
  ModalOverlay,
  OverlayTriggerStateContext,
  type DialogRenderProps,
} from "react-aria-components";
import type { Complete, NeedsOpenHandler } from "../../lib/complete-props";
import { cn } from "../../lib/cn";
import { surfaceTier } from "../../lib/surface-styles";
import { isInFloatingOverlay, shouldCloseModalOnInteractOutside } from "../../lib/overlay";
import { ModalPortalProvider } from "../../lib/modal-portal";
import { ViewportScopeContext } from "../../lib/viewport-scope";
import { currentOpeners, focusOpener, giveFocus } from "../../lib/openers";
import { useOverlayState, type OverlayState } from "../../lib/overlay-state";
import { springs } from "../../motion";
import { useSheetDrag } from "./use-sheet-drag";
import {
  DialogBody,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../dialog/dialog";
import { DialogDescriptionProvider, useDescriptionWiring } from "../../lib/dialog-description";
import { FocusTargets } from "../../lib/focus-targets";
import { InlineDialog } from "../../lib/inline-dialog";
import { LayerDialog } from "../../lib/layer-dialog";

const MotionModalOverlay = m.create(ModalOverlay);
const MotionModal = m.create(Modal);

/**
 * Tells React Aria that the sheet is closing while it still slides out. Left "open" until it is gone, it would keep the
 * page behind it inert and swallow the next clicks.
 */
function PresentOverlay(props: ComponentProps<typeof MotionModalOverlay>) {
  const isPresent = useIsPresent();
  return <MotionModalOverlay isOpen={isPresent} isExiting={!isPresent} {...props} />;
}

// Side sheets float: inset from the viewport edges (--drawer-inset) with dialog corners, border and shadow, at every
// width. With `--drawer-flush: 1` they fill the screen from edge to edge, without corners and border.
// `overflow-clip` keeps the rounded corners clean without making the panel a scroll container.
const FLOATING = "panel-insets top-(--panel-top) bottom-[calc(var(--keyboard)+var(--panel-bottom))] overflow-clip rounded-(--panel-radius) border-(length:--panel-line) pt-(--panel-pad-top) pb-(--panel-pad-bottom)";
const SIDES = {
  right: cn(FLOATING,
  // direction-exception: sheet side names describe physical screen edges
  "right-(--panel-right) pr-(--panel-pad-right)"),
  left: cn(FLOATING,
  // direction-exception: sheet side names describe physical screen edges
  "left-(--panel-left) pl-(--panel-pad-left)"),
  bottom:
  // position-exception: the fill below the edge shows when the sheet is pulled up past its place
  "inset-x-0 bottom-(--keyboard) w-full px-[max(var(--safe-left),var(--safe-right))] pb-(--safe-bottom) rounded-t-dialog border-t after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-(--size-step-10) after:bg-inherit",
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
  /** The sheet's parts: header, body and footer. */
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
  /** Starts open, when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when it opens or closes. */
  onOpenChange?: (isOpen: boolean) => void;
  /** Element to focus when the surface opens instead of the first tabbable element. */
  initialFocusRef?: RefObject<HTMLElement | null>;
  /** Element to restore focus to when the surface closes (e.g., if the trigger unmounted). */
  finalFocusRef?: RefObject<HTMLElement | null>;
  /** Maximum height of a bottom sheet. Defaults to `95dvh`; an open keyboard takes its part off. */
  maxHeight?: CSSProperties["maxHeight"];
  /** Called when a bottom sheet is dragged or flicked down by its grabber. Return `false` to keep it open; it then slides back. */
  onRequestClose?: () => boolean | void;
  /**
   * Draws the sheet open in the page where you write it, for docs, previews and tests. It covers nothing and does not take
   * the focus. It is as high as its place. Use it without a trigger. `isOpen={false}` hides it, and a close button in it only calls `onOpenChange`.
   */
  inline?: boolean;
  /** Accessible name when the sheet has no `SheetTitle`. */
  "aria-label"?: string;
  className?: string;
}

/**
 * Side panel that slides in from an edge with the `panel` spring: record
 * details, long forms, filters. Inside a `KitViewportScope` it covers that region, not the window. Composes with `SheetHeader`, `SheetTitle`,
 * `SheetDescription`, `SheetBody`, `SheetFooter` and `SheetClose`.
 *
 * A side sheet floats at `--drawer-inset` from the edges of the screen. With `--drawer-flush: 1`, for example only on
 * phones, it goes from edge to edge: no gap, corners or border.
 *
 * Animates with `m` from motion/react under the `LazyMotion` that `KitProvider`
 * sets up (or the app's own); reduced motion is also honoured here. Use inside
 * a `DialogTrigger` or control with `isOpen`. Not for short
 * decisions (use `Dialog`/`AlertDialog`).
 */
const markModal = (element: HTMLElement | null) => element?.setAttribute("aria-modal", "true");

export function Sheet<P extends SheetProps>(props: Pick<SheetProps, "children"> & Complete<P, SheetProps, NeedsOpenHandler<P>>): ReactElement | null;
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
  maxHeight = "95dvh",
  onRequestClose,
  inline = false,
  className,
  "aria-label": ariaLabel,
}: SheetProps) {
  const state = useOverlayState({ isOpen, defaultOpen, onOpenChange });
  const reduceMotion = useReducedMotion();
  const viewport = useContext(ViewportScopeContext);
  // In a region the sheet waits for the place it opens in, or it would start over the window and mount twice.
  const isHostReady = !viewport || Boolean(viewport.host);
  const { describedBy, value } = useDescriptionWiring();
  const [portalHost, setPortalHost] = useState<Element | null>(null);
  const { draggedOut, grabberProps } = useSheetDrag({ isOpen: state.isOpen, reduceMotion: Boolean(reduceMotion), onRequestClose, close: state.close });
  const instant = reduceMotion || draggedOut;
  const transition = instant ? { duration: 0 } : springs.panel;
  const fade = instant ? { duration: 0 } : { duration: 0.18 };
  // `pointer-events-auto` keeps the panel hittable when a nested Radix modal
  // popover sets `body { pointer-events: none }` — otherwise chrome clicks fall
  // through and React Aria dismisses the whole sheet.
  const panelClass = cn(
    `screen-insets pointer-events-auto fixed flex flex-col border-border ${surfaceTier.overlay} text-body text-popover-foreground shadow-dialog outline-none`,
    SIDES[side],
    side !== "bottom" && WIDTHS[size],
    className,
  );
  const panelStyle = side === "bottom" ? { maxHeight: `min(${typeof maxHeight === "number" ? `${maxHeight}px` : maxHeight}, 100dvh - var(--keyboard) - max(1rem, var(--safe-top))${viewport ? ", 100% - 1rem" : ""})` } : { maxWidth: "calc(100% - 2 * var(--panel-gap))" };
  if (inline) {
    if (isOpen === false) return null;
    return (
      <div
        data-slot="sheet-panel"
        className={cn(
          `flex h-full max-w-full flex-col overflow-clip border-border ${surfaceTier.overlay} text-body text-popover-foreground shadow-dialog`,
          side === "bottom" ? "rounded-t-dialog border-t" : cn("rounded-dialog border", WIDTHS[size]),
          className,
        )}
        style={side === "bottom" ? { maxHeight } : undefined}
      >
        <DialogDescriptionProvider value={value}>
          <InlineDialog aria-label={ariaLabel} aria-describedby={describedBy} data-slot="sheet" data-side={side} onClose={() => onOpenChange?.(false)} className="flex min-h-0 flex-1 flex-col justify-between outline-none">
            {(opts) => <>
              {side === "bottom" ? <SheetGrabber /> : null}
              {typeof children === "function" ? children(opts) : children}
            </>}
          </InlineDialog>
        </DialogDescriptionProvider>
      </div>
    );
  }
  const content = (
    <DialogDescriptionProvider value={value}>
      <LayerDialog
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
          <FocusTargets initialFocusRef={initialFocusRef} finalFocusRef={finalFocusRef} panel={portalHost} />
          {side === "bottom" ? <SheetGrabber {...grabberProps} /> : null}
          {typeof children === "function" ? children(opts) : children}
        </>}
      </LayerDialog>
    </DialogDescriptionProvider>
  );

  if (!modal) {
    return (
      <NonModalSheet
        state={state}
        isDismissable={isDismissable ?? false}
        isKeyboardDismissDisabled={isKeyboardDismissDisabled}
        finalFocusRef={finalFocusRef}
        isHostReady={isHostReady}
        host={viewport?.host}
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
      {isHostReady && state.isOpen ? (
        <PresentOverlay
          key="sheet"
          UNSTABLE_portalContainer={viewport?.host ?? undefined}
          onOpenChange={state.setOpen}
          isDismissable={isDismissable ?? true}
          isKeyboardDismissDisabled={isKeyboardDismissDisabled}
          shouldCloseOnInteractOutside={shouldCloseModalOnInteractOutside}
          data-slot="sheet-overlay"
          // The fade runs on a custom property, never on inline `opacity`: React Aria saves and restores that one while
          // the overlay enters, and on touch it can put Motion's first value (0) back after the fade has finished.
          className="pointer-events-auto fixed inset-0 z-modal bg-overlay opacity-(--sheet-overlay-opacity) exiting:pointer-events-none"
          // motion-exception: mounts after interaction
          initial={{ "--sheet-overlay-opacity": 0 }}
          animate={{ "--sheet-overlay-opacity": 1 }}
          exit={{ "--sheet-overlay-opacity": 0 }}
          transition={fade}
        >
          <MotionModal
            ref={setPortalHost}
            data-slot="sheet-panel"
            className={cn("z-modal exiting:pointer-events-none", panelClass)}
            style={panelStyle}
            initial={OFFSCREEN[side]}
            animate={{ x: 0, y: 0 }}
            exit={OFFSCREEN[side]}
            transition={transition}
          >
            <ModalPortalProvider panel={portalHost} viewport={viewport}>{content}</ModalPortalProvider>
          </MotionModal>
        </PresentOverlay>
      ) : null}
    </AnimatePresence>
  );
}

function SheetGrabber(props: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="sheet-grabber"
      aria-hidden="true"
      className={
      // position-exception: the area above the panel belongs to the grabber too, so a thumb has 44px
      "group/sheet-grabber relative flex h-(--size-step-7) shrink-0 cursor-grab touch-none items-center justify-center before:absolute before:inset-x-0 before:-top-4 before:bottom-0 active:cursor-grabbing"}
      {...props}
    >
      <span className="h-(--size-step-1) w-(--size-step-9) rounded-full bg-foreground-tertiary transition-colors duration-(--duration-fast) ease-standard hover:bg-border-strong active:bg-foreground-tertiary group-hover/sheet-grabber:bg-border-strong group-active/sheet-grabber:bg-foreground-tertiary motion-reduce:transition-none" />
    </div>
  );
}

/**
 * Non-modal shell: uses the active portal host, exposes the state to `SheetClose`,
 * closes on Escape from inside, and (opt-in) on a pointer-down outside. Focus that
 * was inside goes back to where it was before the sheet opened.
 */
function NonModalSheet({
  state,
  isDismissable,
  isKeyboardDismissDisabled,
  finalFocusRef,
  isHostReady,
  host,
  children,
}: {
  state: OverlayState;
  isDismissable: boolean;
  isKeyboardDismissDisabled: boolean;
  finalFocusRef?: RefObject<HTMLElement | null>;
  isHostReady: boolean;
  /** Of the `KitViewportScope` around it, when there is one. */
  host?: HTMLElement | null;
  children: (ref: RefObject<HTMLDivElement | null>) => ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const { isOpen, close } = state;
  const { getContainer } = useUNSAFE_PortalContext();

  // Read while rendering: a field with `autoFocus` has already taken focus when effects run.
  const [opened, setOpened] = useState<{ isOpen: boolean; openers: readonly HTMLElement[]; isBack: boolean }>({ isOpen: false, openers: [], isBack: false });
  if (opened.isOpen !== isOpen) {
    setOpened({
      isOpen,
      openers: isOpen ? currentOpeners() : opened.openers,
      // Opened again while it still slides out: the dialog does not mount again, so it does not take focus by itself.
      isBack: isOpen && ref.current !== null,
    });
  }

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!isOpen) return;
    if (opened.isBack && !ref.current?.contains(document.activeElement)) ref.current?.querySelector<HTMLElement>('[role="dialog"]')?.focus();
    return () => {
      const active = document.activeElement;
      const isFocusLost = !active || active === document.body || ref.current?.contains(active);
      const target = finalFocusRef?.current;
      if (isFocusLost && !giveFocus(target)) focusOpener(opened.openers);
    };
  }, [isOpen, opened.openers, opened.isBack, finalFocusRef]);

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

  if (!mounted || !isHostReady) return null;
  return createPortal(
    <OverlayTriggerStateContext.Provider value={state}>{children(ref)}</OverlayTriggerStateContext.Provider>,
    host ?? getContainer?.() ?? document.body,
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
  return <DialogFooter data-slot="sheet-footer" role={role ?? (ariaLabel ? "region" : undefined)} aria-label={ariaLabel} className={cn("shrink-0 border-t border-border-subtle pt-3 pb-3", className)} {...props} />;
}
/** Closes the sheet. Same as `DialogClose`. */
export const SheetClose = DialogClose;
