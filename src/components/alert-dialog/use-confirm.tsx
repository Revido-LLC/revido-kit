"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { UNSAFE_PortalProvider, useUNSAFE_PortalContext } from "react-aria/PortalProvider";
import { useOverlayOutlet, type OverlayOutlet } from "../../providers/overlay-outlet";
import { AlertDialog, type AlertDialogProps } from "./alert-dialog";

export interface ConfirmOptions extends Pick<AlertDialogProps, "title" | "description" | "children" | "confirmLabel" | "cancelLabel" | "danger" | "confirmMode" | "holdDurationMs" | "finalFocusRef"> {
  /**
   * The work itself. The dialog stays open with a loading button until it is done, and closes. When it fails the dialog
   * stays open, so the person can try again: show the error in a toast and throw it again. As with `AlertDialog` the
   * error then also reaches your error tracking.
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
  const isMounted = useRef(false);
  const exit = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
      clearTimeout(exit.current);
      // Gone with its KitProvider: nobody can answer any more. StrictMode mounts twice, so look again after that.
      setTimeout(() => { if (!isMounted.current) onAnswer(false); });
    };
  }, [onAnswer]);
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
        exit.current = setTimeout(onGone, EXIT_MS);
      }}
    />
  );
}

type GetContainer = ReturnType<typeof useUNSAFE_PortalContext>["getContainer"];

function ask(outlet: OverlayOutlet, key: string, options: ConfirmOptions, getContainer: GetContainer): Promise<boolean> {
  return new Promise((resolve) => {
    const dialog = <ConfirmDialog key={key} options={options} onAnswer={resolve} onGone={() => outlet.hide(key)} />;
    // The theme of the place that asks, which the outlet at the top of the app does not know.
    outlet.show(key, getContainer ? <UNSAFE_PortalProvider getContainer={getContainer}>{dialog}</UNSAFE_PortalProvider> : dialog);
  });
}

/**
 * Asks before something that can't be undone, in one line: `if (await confirm({ title, description, danger: true })) …`.
 * It is the Kit's AlertDialog, so it replaces `window.confirm` and a dialog with its own open state. It needs
 * KitProvider, and shows in the theme of the place that asks. It renders at that provider, so content that needs a
 * provider of your own below it brings that along. For something that can be undone do not ask: do it, and offer Undo in a toast.
 */
export function useConfirm(): Confirm {
  const outlet = useOverlayOutlet("useConfirm");
  const { getContainer } = useUNSAFE_PortalContext();
  const id = useId();
  const count = useRef(0);
  return useCallback((options) => ask(outlet, `${id}${(count.current += 1)}`, options, getContainer), [outlet, id, getContainer]);
}
