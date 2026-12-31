"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { useContext, useId, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { Button } from "../button/button";
import { RecordCtaButton, type RecordCta } from "./record-actions";
import { RecordEditsContext } from "./use-pending-edits";

/**
 * Record create/edit footer: leading danger action, then cancel and primary at the end, side by side as in a
 * DialogFooter. The buttons take a second line only when they do not fit. In a narrow record the hint has its own line.
 */
export function RecordFooter({ primary, cancel, leading, hint }: {
  /** The main action, such as saving. */
  primary: RecordCta;
  /** Cancel button; asks first when there are unsaved edits. */
  cancel?: { label?: string; onPress: () => void };
  /** Action at the start of the footer, such as deleting. */
  leading?: RecordCta;
  /** Supporting hint beside record footer actions; provide it for validation or disabled-action reasons. */
  hint?: ReactNode;
}) {
  const t = useKitMessages();
  const reasonId = useId();
  const edits = useContext(RecordEditsContext);
  const reason = hint ?? (primary.isDisabled ? primary.disabledReason : undefined);
  return <div data-slot="record-footer" className="@container px-(--record-gutter,var(--size-step-6)) py-4">
    <div data-slot="record-footer-row" className="flex flex-wrap items-start justify-end gap-2 @sm:flex-nowrap">
      {leading ? <div className={cn("order-2 flex grow @sm:order-1 @sm:shrink-0", reason && "@sm:grow-0")}><RecordCtaButton cta={leading} variant="outline" /></div> : null}
      {reason ? <p id={reasonId} title={typeof reason === "string" ? reason : undefined} className="m-0 order-1 min-w-0 basis-full text-xs text-foreground-tertiary @sm:order-2 @sm:flex-1 @sm:self-center @sm:truncate">{reason}</p> : null}
      <div className="order-3 flex min-w-0 flex-wrap items-start justify-end gap-2 @sm:shrink-0 @sm:flex-nowrap *:data-[slot=record-cta]:items-end">
        {cancel ? <Button variant="outline" onPress={() => { if (edits) void edits.requestLeave(cancel.onPress); else cancel.onPress(); }}>{cancel.label ?? t("Cancel")}</Button> : null}
        <RecordCtaButton cta={primary} reasonId={reason && primary.disabledReason ? reasonId : undefined} />
      </div>
    </div>
  </div>;
}
