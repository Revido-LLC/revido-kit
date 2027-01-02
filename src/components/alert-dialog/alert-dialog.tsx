"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { useContext, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { OverlayTriggerStateContext } from "react-aria-components";
import { Button } from "../button/button";
import { DEFAULT_HOLD_DURATION_MS, formatSeconds, HoldToConfirmButton } from "../button/hold-to-confirm-button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../dialog/dialog";

export interface AlertDialogProps {
  /** The question or statement, e.g. "Delete this project?". Required. */
  title: ReactNode;
  /** What happens and whether it can be undone. Required. */
  description: ReactNode;
  /** Optional extra content (e.g. a list of affected items). */
  children?: ReactNode;
  /** Confirm button label. Default "Confirm" ("Delete" when `danger`). */
  confirmLabel?: ReactNode;
  /** Cancel button label. Default "Cancel". */
  cancelLabel?: ReactNode;
  /** Irreversible action: the confirm button uses the `danger` variant. */
  danger?: boolean;
  /**
   * How the confirm button is activated. `click` (default) is a normal press;
   * `hold` requires pressing and holding it for `holdDurationMs` while a fill
   * shows progress (or holding Space/Enter) — for irreversible actions like
   * Delete. Releasing early cancels. Screen-reader activation (no hold possible)
   * confirms immediately.
   */
  confirmMode?: "click" | "hold";
  /**
   * Hold time in milliseconds for `confirmMode="hold"`.
   * @default 1200
   */
  holdDurationMs?: number;
  /**
   * Runs on confirm. Return a promise to keep the dialog open with a loading
   * button until it settles; it closes on success. When it throws or rejects the
   * dialog stays open; take the error with `onError`, or it stays an unhandled rejection.
   */
  onConfirm?: () => void | Promise<unknown>;
  /**
   * Takes the error of a failed `onConfirm`, to show your own message: in `children`, or as a toast. The dialog stays
   * open, so the person can try again.
   */
  onError?: (error: unknown) => void;
  /** App-owned pending work. Disables Cancel/Confirm and Escape while a save runs. */
  isPending?: boolean;
  /** Block confirmation for validation/stale previews while Cancel and body controls remain usable. */
  isConfirmDisabled?: boolean;
  /** Close after onConfirm resolves. Set false when the app closes only after a successful save. @default true */
  closeOnConfirm?: boolean;
  /**
   * Runs when the user cancels: the Cancel button, or Escape when controlled
   * with `isOpen`. Inside a `DialogTrigger`, Escape is reported by the
   * trigger's `onOpenChange`.
   */
  onCancel?: () => void;
  /** Controlled open state (only when not inside a `DialogTrigger`). */
  isOpen?: boolean;
  /** Starts open, when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when it opens or closes. */
  onOpenChange?: (isOpen: boolean) => void;
  /** Element to restore focus to when it closes, for when the one that opened it is gone by then, such as a deleted row. */
  finalFocusRef?: RefObject<HTMLElement | null>;
  className?: string;
}

/**
 * Confirmation dialog (`role="alertdialog"`) for decisions that need an
 * explicit answer — usually before something destructive. Small, never closes
 * on backdrop click, sits above other dialogs, and focuses the safe action.
 *
 * Use with a `DialogTrigger` or `isOpen`. Not for forms or multi-step tasks
 * (use `Dialog`) and not for undoable actions (do it, then offer Undo in a toast).
 */
export function AlertDialog({
  title,
  description,
  children,
  confirmLabel,
  cancelLabel: cancelLabelMessageOverride,
  danger = false,
  confirmMode = "click",
  holdDurationMs = DEFAULT_HOLD_DURATION_MS,
  onConfirm,
  onError,
  isPending = false,
  isConfirmDisabled = false,
  closeOnConfirm = true,
  onCancel,
  isOpen,
  defaultOpen,
  onOpenChange,
  finalFocusRef,
  className,
}: AlertDialogProps) {
  const t = useKitMessages();
  const cancelLabel = cancelLabelMessageOverride === undefined ? t("Cancel") : cancelLabelMessageOverride;
  const [internalPending, setInternalPending] = useState(false);
  const pending = isPending || internalPending;
  const confirmedRef = useRef(false);
  const hold = confirmMode === "hold";
  const controlled = isOpen !== undefined || defaultOpen !== undefined;
  return (
    <Dialog
      role="alertdialog"
      size="sm"
      isDismissable={false}
      isKeyboardDismissDisabled={pending}
      isOpen={isOpen}
      defaultOpen={defaultOpen}
      onOpenChange={
        controlled
          ? (open) => {
              if (!open && !confirmedRef.current) onCancel?.();
              confirmedRef.current = false;
              onOpenChange?.(open);
            }
          : undefined
      }
      finalFocusRef={finalFocusRef}
      className={className}
    >
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      {children || hold ? (
        <DialogBody>
          {children}
          {hold ? (
            // Sighted hint; screen readers get the same instruction on the button itself.
            // Spacing from optional body children comes from DialogBody's flex gap.
            <p aria-hidden data-slot="alert-dialog-hold-hint" className="m-0 text-xs text-foreground-tertiary">
              {t("Press and hold the button for {seconds} seconds to confirm.", { seconds: formatSeconds(holdDurationMs) })}
            </p>
          ) : null}
        </DialogBody>
      ) : null}
      <DialogFooter>
        <DialogClose
          disabled={pending}
          autoFocus
          onPress={() => {
            // Controlled mode reports the cancel through onOpenChange instead.
            if (!controlled) onCancel?.();
          }}
        >
          {cancelLabel}
        </DialogClose>
        <ConfirmButton
          isDisabled={isConfirmDisabled}
          pending={pending}
          onPendingChange={setInternalPending}
          closeOnConfirm={closeOnConfirm}
          danger={danger}
          holdDurationMs={hold ? holdDurationMs : undefined}
          onConfirm={onConfirm}
          onError={onError}
          confirmedRef={confirmedRef}
        >
          {confirmLabel ?? (danger ? t("Delete") : t("Confirm"))}
        </ConfirmButton>
      </DialogFooter>
    </Dialog>
  );
}

function ConfirmButton({
  danger,
  holdDurationMs,
  onConfirm,
  onError,
  confirmedRef,
  pending,
  isDisabled,
  onPendingChange,
  closeOnConfirm,
  children,
}: Pick<AlertDialogProps, "danger" | "onConfirm" | "onError"> & {
  /** Set in hold mode. */
  holdDurationMs?: number;
  confirmedRef: RefObject<boolean>;
  children: ReactNode;
  pending: boolean;
  isDisabled: boolean;
  onPendingChange: (pending: boolean) => void;
  closeOnConfirm: boolean;
}) {
  const state = useContext(OverlayTriggerStateContext);
  const ref = useRef<HTMLButtonElement>(null);
  const wasPending = useRef(false);
  useEffect(() => {
    // The browser takes focus away from a button that is disabled while it loads. Still open after that, as when the
    // action failed, the dialog would not hear Escape or Tab.
    if (wasPending.current && !pending && state?.isOpen !== false && document.activeElement === document.body) ref.current?.focus();
    wasPending.current = pending;
  }, [pending, state?.isOpen]);

  async function confirm() {
    if (pending || isDisabled) return;
    const result = onConfirm?.();
    if (!(result instanceof Promise)) {
      if (closeOnConfirm) { confirmedRef.current = true; state?.close(); }
      return;
    }
    onPendingChange(true);
    try {
      await result;
      if (closeOnConfirm) { confirmedRef.current = true; state?.close(); }
    } finally {
      onPendingChange(false);
    }
  }

  // Without `onError` the app's own error reporting still hears of it, as an unhandled rejection.
  const press = () => void (onError ? confirm().catch(onError) : confirm());

  const variant = danger ? "danger" : "primary";
  if (holdDurationMs !== undefined) {
    return (
      <HoldToConfirmButton
        ref={ref}
        disabled={isDisabled}
        variant={variant}
        loading={pending}
        holdDurationMs={holdDurationMs}
        data-slot="alert-dialog-confirm"
        onConfirm={press}
      >
        {children}
      </HoldToConfirmButton>
    );
  }

  return (
    <Button ref={ref} variant={variant} disabled={isDisabled} loading={pending} data-slot="alert-dialog-confirm" onPress={press}>
      {children}
    </Button>
  );
}
