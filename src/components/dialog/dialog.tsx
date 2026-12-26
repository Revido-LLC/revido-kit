"use client";

import { useKitMessages } from "../../providers/kit-messages";

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
  type RefObject,
} from "react";
import {
  Dialog as AriaDialog,
  DialogTrigger as AriaDialogTrigger,
  Heading,
  Modal,
  ModalOverlay,
  OverlayTriggerStateContext,
  type DialogRenderProps,
  type DialogTriggerProps as AriaDialogTriggerProps,
  type HeadingProps,
} from "react-aria-components";
import { cn } from "../../lib/cn";
import { surfaceTier } from "../../lib/surface-styles";
import { shouldCloseModalOnInteractOutside, stillUntilReady } from "../../lib/overlay";
import { ModalPortalProvider } from "../../lib/modal-portal";
import { currentOpeners, focusOpener, giveFocus, rememberOpeners } from "../../lib/openers";
import { Button, type ButtonProps } from "../button/button";

/* ------------------------------------------------------------------------- */
/* Description wiring (shared with Sheet and AlertDialog)                     */
/* ------------------------------------------------------------------------- */

interface DescriptionContextValue {
  id: string;
  register: (present: boolean) => void;
}

const DescriptionContext = createContext<DescriptionContextValue | null>(null);

/**
 * Internal: gives a dialog surface an `aria-describedby` that points at its
 * `DialogDescription`, but only while one is actually rendered.
 * @internal
 */
export function useDescriptionWiring() {
  const id = useId();
  const [present, setPresent] = useState(false);
  const value: DescriptionContextValue = { id, register: setPresent };
  return { describedBy: present ? id : undefined, value };
}

/** @internal */
export const DialogDescriptionProvider = DescriptionContext.Provider;

/* ------------------------------------------------------------------------- */
/* Focus targets (shared with Sheet)                                          */
/* ------------------------------------------------------------------------- */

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

/* ------------------------------------------------------------------------- */
/* Trigger                                                                    */
/* ------------------------------------------------------------------------- */

export type DialogTriggerProps = AriaDialogTriggerProps;

/**
 * Opens the `Dialog`, `Sheet`, `AlertDialog` or `Popover` placed next to its
 * trigger (a Kit `Button` or any React Aria pressable). Owns the open state;
 * pass `isOpen`/`onOpenChange` to control it.
 */
export function DialogTrigger(props: DialogTriggerProps) {
  return <AriaDialogTrigger {...props} />;
}

/* ------------------------------------------------------------------------- */
/* Dialog                                                                     */
/* ------------------------------------------------------------------------- */

const SIZES = {
  sm: "max-w-(--dialog-width-sm)",
  md: "max-w-(--dialog-width-md)",
  lg: "max-w-(--dialog-width-lg)",
  xl: "max-w-(--dialog-width-xl)",
  /** Near-fullscreen (padded by the overlay). Used by ERP DetailDrawer expand. */
  full: "max-w-none h-full",
} as const;

export type DialogSize = keyof typeof SIZES;

export interface DialogProps {
  /** The dialog's parts: header, body and footer. */
  children?: ReactNode | ((opts: DialogRenderProps) => ReactNode);
  /** Max width: sm 400 · md 520 (default) · lg 640 · xl 800 · full (viewport minus overlay padding). */
  size?: DialogSize;
  /** `center` (default) or `top` (15vh from the top — command palettes, search). */
  placement?: "center" | "top";
  /** ARIA role. AlertDialog passes `alertdialog`. */
  role?: "dialog" | "alertdialog";
  /** Close when the backdrop is clicked. Default true. */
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
  /** Accessible name when the dialog has no `DialogTitle`. */
  "aria-label"?: string;
  /** Classes for the dialog surface. */
  className?: string;
  /** Classes for the backdrop. */
  overlayClassName?: string;
}

/**
 * Modal dialog: a focused task or decision that blocks the page until done.
 * 10px radius, popover surface, dimmed backdrop, a short fade and zoom both ways (reduced motion:
 * none). The page takes clicks again the moment it closes, while the dialog still fades. Compose with `DialogHeader`/`DialogTitle`/`DialogDescription`,
 * `DialogBody` and `DialogFooter`; `DialogClose` closes it.
 *
 * Put it inside a `DialogTrigger` next to its trigger button, or control it with
 * `isOpen`/`onOpenChange`. Not for confirmations (use `AlertDialog`), side panels
 * (use `Sheet`) or light contextual content (use `Popover`).
 */
export function Dialog({
  children,
  size = "md",
  placement = "center",
  role = "dialog",
  isDismissable = true,
  isKeyboardDismissDisabled,
  isOpen,
  defaultOpen,
  onOpenChange,
  initialFocusRef,
  finalFocusRef,
  className,
  overlayClassName,
  "aria-label": ariaLabel,
}: DialogProps) {
  const { describedBy, value } = useDescriptionWiring();
  const [portalHost, setPortalHost] = useState<Element | null>(null);
  return (
    <ModalOverlay
      isOpen={isOpen}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      isDismissable={isDismissable}
      isKeyboardDismissDisabled={isKeyboardDismissDisabled}
      shouldCloseOnInteractOutside={shouldCloseModalOnInteractOutside}
      data-slot="dialog-overlay"
      className={cn(
        "pointer-events-auto fixed inset-0 flex justify-center overflow-y-auto overscroll-contain bg-overlay px-[max(1rem,var(--safe-left),var(--safe-right))]",
        // Every modal root (Dialog, Sheet overlay, Peek, non-modal Sheet panel) shares the modal layer, so the one
        // opened later — later in the DOM — paints on top: a dialog opened from a drawer always covers that drawer.
        "z-modal",
        "screen-insets pb-[calc(var(--keyboard)+max(1rem,var(--safe-bottom)))]",
        placement === "top" ? "items-start pt-[15vh]" : "items-center pt-[max(1rem,var(--safe-top))]",
        // Transitions, never keyframes keyed on the entering state: React Aria keeps a closing overlay mounted until
        // what runs at close has finished, and a cancelled keyframe animation never does. A closing dialog lets
        // every click through, on each layer that takes them back with `pointer-events-auto`.
        "transition-opacity duration-(--duration-base) ease-standard entering:opacity-0 motion-reduce:transition-none",
        "exiting:pointer-events-none exiting:opacity-0 exiting:duration-(--duration-fast)",
        stillUntilReady,
        overlayClassName,
      )}
    >
      <Modal
        ref={setPortalHost}
        className={cn(
          "pointer-events-auto relative z-modal flex max-h-full w-full justify-center outline-none",
          SIZES[size],
          "transition-[scale] duration-(--duration-base) ease-emphasized entering:scale-95 motion-reduce:transition-none",
          "exiting:pointer-events-none exiting:scale-95 exiting:duration-(--duration-fast)",
          stillUntilReady,
        )}
      >
        <FocusTargets initialFocusRef={initialFocusRef} finalFocusRef={finalFocusRef} panel={portalHost} />
        <ModalPortalProvider panel={portalHost}>
        <DescriptionContext.Provider value={value}>
          <AriaDialog
            role={role}
            aria-label={ariaLabel}
            aria-describedby={describedBy}
            data-slot="dialog"
            data-size={size}
            className={cn(
              "relative flex min-h-0 w-full min-w-0 self-stretch flex-col justify-between overflow-hidden rounded-dialog border border-border",
              `pointer-events-auto in-data-exiting:pointer-events-none ${surfaceTier.overlay} text-body text-popover-foreground shadow-dialog outline-none`,
              className,
            )}
          >
            {children}
          </AriaDialog>
        </DescriptionContext.Provider>
        </ModalPortalProvider>
      </Modal>
    </ModalOverlay>
  );
}

/* ------------------------------------------------------------------------- */
/* Slots                                                                      */
/* ------------------------------------------------------------------------- */

/** Title + description block at the top of a Dialog or Sheet. */
export function DialogHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div data-slot="dialog-header" className={cn("flex flex-col gap-1 px-5 pt-5 pb-3", className)} {...props} />;
}

/** The dialog's accessible name (16px semibold). Required unless `aria-label` is set. */
export function DialogTitle({ className, ...props }: HeadingProps) {
  return (
    <Heading
      slot="title"
      data-slot="dialog-title"
      className={cn("m-0 text-base font-semibold text-foreground", className)}
      {...props}
    />
  );
}

/** Supporting text under the title; wired to the dialog's `aria-describedby`. */
export function DialogDescription({ className, id, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  const ctx = useContext(DescriptionContext);
  const register = ctx?.register;
  useLayoutEffect(() => {
    if (!register) return;
    register(true);
    return () => register(false);
  }, [register]);
  return (
    <p
      id={id ?? ctx?.id}
      data-slot="dialog-description"
      className={cn("m-0 text-body text-foreground-secondary", className)}
      {...props}
    />
  );
}

/** Scrollable content area between header and footer. */
export function DialogBody({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="dialog-body"
      className={cn("flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain px-5 pb-3", className)}
      {...props}
    />
  );
}

/** Actions right-aligned; primary action last (rightmost). */
export function DialogFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn("flex items-center justify-end gap-2 px-5 pt-2 pb-5", className)}
      {...props}
    />
  );
}

/**
 * A Kit `Button` (secondary by default) that closes the surrounding Dialog,
 * Sheet or Popover. Its `onPress` still runs first.
 */
export function DialogClose({ variant = "secondary", onPress, children: childrenMessageOverride, ...props }: ButtonProps) {
  const t = useKitMessages();
  const children = childrenMessageOverride === undefined ? t("Cancel") : childrenMessageOverride;
  const state = useContext(OverlayTriggerStateContext);
  return (
    <Button
      variant={variant}
      onPress={() => {
        onPress?.();
        state?.close();
      }}
      {...props}
    >
      {children}
    </Button>
  );
}
