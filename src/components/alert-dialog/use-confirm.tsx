"use client";

import { useCallback, useId, useRef, useState } from "react";
import { useOverlayOutlet, type OverlayOutlet } from "../../providers/overlay-outlet";
import { AlertDialog, type AlertDialogProps } from "./alert-dialog";

export interface ConfirmOptions extends Pick<AlertDialogProps, "title" | "description" | "children" | "confirmLabel" | "cancelLabel" | "danger" | "confirmMode" | "holdDurationMs"> {
  /**
   * The work itself. The dialog stays open with a loading button until it is done, and closes. When it fails the dialog
   * stays open, so the person can try again: show the error in a toast.
   */
  onConfirm?: () => void | Promise<unknown>;
}

/** Asks and answers `true` when confirmed, `false` when cancelled. */
export type Confirm = (options: ConfirmOptions) => Promise<boolean>;

/** Leaves after its closing motion, and is then taken out of the outlet. */
const EXIT_MS = 400;

function ConfirmDialog({ options, onAnswer, onGone }: { options: ConfirmOptions; onAnswer: (isConfirmed: boolean) => void; onGone: () => void }) {
  const [isOpen, setOpen] = useState(true);
  const isConfirmed = useRef(false);
  const { onConfirm, ...content } = options;
  return (
    <AlertDialog
      {...content}
      isOpen={isOpen}
      onConfirm={async () => {
        await onConfirm?.();
        isConfirmed.current = true;
      }}
      onOpenChange={(open) => {
        if (open) return;
        setOpen(false);
        onAnswer(isConfirmed.current);
        setTimeout(onGone, EXIT_MS);
      }}
    />
  );
}

function ask(outlet: OverlayOutlet, key: string, options: ConfirmOptions): Promise<boolean> {
  return new Promise((resolve) => outlet.show(key, <ConfirmDialog key={key} options={options} onAnswer={resolve} onGone={() => outlet.hide(key)} />));
}

/**
 * Asks before something that can't be undone, in one line: `if (await confirm({ title, description, danger: true })) …`.
 * It is the Kit's AlertDialog, so it replaces `window.confirm` and a dialog with its own open state. It needs
 * KitProvider. For something that can be undone do not ask: do it, and offer Undo in a toast.
 */
export function useConfirm(): Confirm {
  const outlet = useOverlayOutlet("useConfirm");
  const id = useId();
  const count = useRef(0);
  return useCallback((options) => ask(outlet, `${id}${(count.current += 1)}`, options), [outlet, id]);
}
