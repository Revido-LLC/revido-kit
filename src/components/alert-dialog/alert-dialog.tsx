"use client";

import { useContext, useRef, useState, type ReactNode, type RefObject } from "react";
import { OverlayTriggerStateContext } from "react-aria-components";
import { Button } from "../button/button";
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
  /** Confirm button label. Default "Confirm" ("Delete" when `destructive`). */
  confirmLabel?: ReactNode;
  /** Cancel button label. Default "Cancel". */
  cancelLabel?: ReactNode;
  /** Irreversible action: the confirm button uses the `danger` variant. */
  destructive?: boolean;
  /**
   * Runs on confirm. Return a promise to keep the dialog open with a loading
   * button until it settles; it closes on success and stays open on rejection
   * (show the error yourself — the rejection is not swallowed).
   */
  onConfirm?: () => void | Promise<unknown>;
  /**
   * Runs when the user cancels: the Cancel button, or Escape when controlled
   * with `isOpen`. Inside a `DialogTrigger`, Escape is reported by the
   * trigger's `onOpenChange`.
   */
  onCancel?: () => void;
  /** Controlled open state (only when not inside a `DialogTrigger`). */
  isOpen?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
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
  cancelLabel = "Cancel",
  destructive = false,
  onConfirm,
  onCancel,
  isOpen,
  defaultOpen,
  onOpenChange,
  className,
}: AlertDialogProps) {
  const confirmedRef = useRef(false);
  const controlled = isOpen !== undefined || defaultOpen !== undefined;
  return (
    <Dialog
      role="alertdialog"
      size="sm"
      layer="confirmation"
      isDismissable={false}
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
      className={className}
    >
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      {children ? <DialogBody>{children}</DialogBody> : null}
      <DialogFooter>
        <DialogClose
          autoFocus
          onPress={() => {
            // Controlled mode reports the cancel through onOpenChange instead.
            if (!controlled) onCancel?.();
          }}
        >
          {cancelLabel}
        </DialogClose>
        <ConfirmButton destructive={destructive} onConfirm={onConfirm} confirmedRef={confirmedRef}>
          {confirmLabel ?? (destructive ? "Delete" : "Confirm")}
        </ConfirmButton>
      </DialogFooter>
    </Dialog>
  );
}

function ConfirmButton({
  destructive,
  onConfirm,
  confirmedRef,
  children,
}: Pick<AlertDialogProps, "destructive" | "onConfirm"> & {
  confirmedRef: RefObject<boolean>;
  children: ReactNode;
}) {
  const state = useContext(OverlayTriggerStateContext);
  const [pending, setPending] = useState(false);

  async function confirm() {
    const result = onConfirm?.();
    if (!(result instanceof Promise)) {
      confirmedRef.current = true;
      state?.close();
      return;
    }
    setPending(true);
    try {
      await result;
      confirmedRef.current = true;
      state?.close();
    } finally {
      setPending(false);
    }
  }

  return (
    <Button
      variant={destructive ? "danger" : "primary"}
      loading={pending}
      data-slot="alert-dialog-confirm"
      onPress={() => void confirm()}
    >
      {children}
    </Button>
  );
}
