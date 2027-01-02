"use client";

import { Dialog, DialogContext, OverlayTriggerStateContext, PopoverContext, Provider, type DialogProps } from "react-aria-components";
import { useOverlayState } from "./overlay-state";
import { PageGutterRoot } from "./page-gutter";

/**
 * What a Popover, Dialog or Sheet with `inline` draws: the same dialog with the same parts, in the page where it is
 * written. Nothing is covered, hidden from screen readers or locked, and it does not take the focus. It is open for as
 * long as it is there; a close button in it only calls `onClose`.
 * @internal
 */
export function InlineDialog({ onClose, ...props }: DialogProps & { onClose?: () => void }) {
  const state = useOverlayState({ isOpen: true, onOpenChange: (isOpen) => { if (!isOpen) onClose?.(); } });
  return (
    <Provider values={[[OverlayTriggerStateContext, state], [PopoverContext, null], [DialogContext, null]]}>
      <PageGutterRoot>
        {/* React Aria's dialog takes the focus once it has entered, which this one never does. */}
        <Dialog {...props} isEntering />
      </PageGutterRoot>
    </Provider>
  );
}
