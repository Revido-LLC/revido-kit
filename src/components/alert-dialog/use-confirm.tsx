"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { UNSAFE_PortalProvider, useUNSAFE_PortalContext } from "react-aria/PortalProvider";
import { cn } from "../../lib/cn";
import { useOverlayOutlet, type OverlayOutlet } from "../../providers/overlay-outlet";
import { useKitMessages } from "../../providers/kit-messages";
import { fieldStyles } from "../field/field";
import { AlertDialog, type AlertDialogProps } from "./alert-dialog";

export interface ConfirmOptions extends Pick<AlertDialogProps, "title" | "description" | "children" | "confirmLabel" | "cancelLabel" | "danger" | "confirmMode" | "holdDurationMs" | "finalFocusRef"> {
  /**
   * The work itself. The dialog stays open with a loading button until it is done, and closes. When it throws or
   * rejects the dialog stays open and says so, and the person can try again.
   */
  onConfirm?: () => void | Promise<unknown>;
  /**
   * Takes the error of a failed `onConfirm`, to show your own message (a toast) or to report it. The dialog still stays
   * open, but shows no message itself. Without it the error is written to the console.
   */
  onError?: (error: unknown) => void;
}

/** Asks and answers `true` when confirmed, `false` when cancelled. */
export type Confirm = (options: ConfirmOptions) => Promise<boolean>;

/** Leaves after its closing motion, and is then taken out of the outlet. */
const EXIT_MS = 400;

function ConfirmDialog({ options, onAnswer, onGone }: { options: ConfirmOptions; onAnswer: (isConfirmed: boolean) => void; onGone: () => void }) {
  const t = useKitMessages();
  const [isOpen, setOpen] = useState(true);
  const [hasFailed, setFailed] = useState(false);
  const { onConfirm, onError, children, ...content } = options;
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
  const close = (isConfirmed: boolean) => {
    if (!isMounted.current) return;
    setOpen(false);
    onAnswer(isConfirmed);
    exit.current = setTimeout(onGone, EXIT_MS);
  };
  return (
    <AlertDialog
      {...content}
      isOpen={isOpen}
      closeOnConfirm={false}
      onConfirm={async () => {
        setFailed(false);
        try {
          await onConfirm?.();
        } catch (error) {
          if (onError) onError(error);
          else {
            console.error(error);
            setFailed(true);
          }
          return;
        }
        close(true);
      }}
      onOpenChange={(open) => {
        if (!open) close(false);
      }}
    >
      {hasFailed ? <>{children}<p role="alert" className={cn("m-0", fieldStyles.error)}>{t("Couldn't complete the action. Try again.")}</p></> : children}
    </AlertDialog>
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
