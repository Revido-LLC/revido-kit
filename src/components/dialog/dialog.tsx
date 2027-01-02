"use client";

import type { Complete, NeedsOpenHandler } from "../../lib/complete-props";
import { useKitMessages } from "../../providers/kit-messages";

import {
  useContext,
  useLayoutEffect,
  useState,
  type HTMLAttributes,
  type ReactNode,
  type RefObject,
  type ReactElement,
} from "react";
import {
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
import { DialogDescriptionContext, DialogDescriptionProvider, useDescriptionWiring } from "../../lib/dialog-description";
import { FocusTargets } from "../../lib/focus-targets";
import { InlineDialog } from "../../lib/inline-dialog";
import { LayerDialog } from "../../lib/layer-dialog";
import { ModalPortalProvider } from "../../lib/modal-portal";
import { Button, type ButtonProps } from "../button/button";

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
  /** Near-fullscreen (padded by the overlay). For a record that is opened in full. */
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
  /**
   * Draws the dialog open in the page where you write it, for docs, previews and tests. It covers nothing and does not take
   * the focus. Use it without a trigger. `isOpen={false}` hides it, and a close button in it only calls `onOpenChange`.
   */
  inline?: boolean;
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
export function Dialog<P extends DialogProps>(props: Pick<DialogProps, "children"> & Complete<P, DialogProps, NeedsOpenHandler<P>>): ReactElement | null;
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
  inline = false,
  "aria-label": ariaLabel,
}: DialogProps) {
  const { describedBy, value } = useDescriptionWiring();
  const [portalHost, setPortalHost] = useState<Element | null>(null);
  const panelClass = cn(
    "relative flex min-h-0 w-full min-w-0 self-stretch flex-col justify-between overflow-hidden rounded-dialog border border-border",
    `pointer-events-auto in-data-exiting:pointer-events-none ${surfaceTier.overlay} text-body text-popover-foreground shadow-dialog outline-none`,
  );
  if (inline) {
    if (isOpen === false) return null;
    return (
      <DialogDescriptionProvider value={value}>
        <InlineDialog role={role} aria-label={ariaLabel} aria-describedby={describedBy} data-slot="dialog" data-size={size} onClose={() => onOpenChange?.(false)} className={cn(panelClass, SIZES[size], className)}>
          {children}
        </InlineDialog>
      </DialogDescriptionProvider>
    );
  }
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
        <DialogDescriptionProvider value={value}>
          <LayerDialog
            role={role}
            aria-label={ariaLabel}
            aria-describedby={describedBy}
            data-slot="dialog"
            data-size={size}
            className={cn(panelClass, className)}
          >
            {children}
          </LayerDialog>
        </DialogDescriptionProvider>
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

/** The dialog's accessible name (16px semibold), at the start of the header. An Icon or IconTile before the text gets its own space. Required unless `aria-label` is set. */
export function DialogTitle({ className, ...props }: HeadingProps) {
  return (
    <Heading
      slot="title"
      data-slot="dialog-title"
      className={cn("m-0 text-base font-semibold text-foreground has-[>:is(svg,[data-slot=icon-tile])]:flex has-[>:is(svg,[data-slot=icon-tile])]:items-center has-[>:is(svg,[data-slot=icon-tile])]:gap-2 [&>svg]:shrink-0", className)}
      {...props}
    />
  );
}

/** Supporting text under the title; wired to the dialog's `aria-describedby`. */
export function DialogDescription({ className, id, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  const ctx = useContext(DialogDescriptionContext);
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
      className={cn("flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain px-5 pb-3 [--disclosure-inset:0px]", className)}
      {...props}
    />
  );
}

/** Actions at the end, primary action last. They take a second line only when they do not fit. */
export function DialogFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn("flex flex-wrap items-center justify-end gap-2 px-5 pt-2 pb-5", className)}
      {...props}
    />
  );
}

/**
 * A Kit `Button` (outline by default) that closes the surrounding Dialog,
 * Sheet or Popover. Its `onPress` still runs first.
 */
export function DialogClose({ variant = "outline", onPress, children: childrenMessageOverride, ...props }: ButtonProps) {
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
