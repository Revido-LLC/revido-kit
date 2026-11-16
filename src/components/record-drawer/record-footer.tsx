"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { useContext, useId, type ReactNode } from "react";
import { Button } from "../button/button";
import { RecordCtaButton, type RecordCta } from "./record-actions";
import { RecordEditsContext } from "./use-pending-edits";

/** Record create/edit footer: leading danger action, then cancel and primary. Stacks on phones. */
export function RecordFooter({ primary, cancel, leading, hint }: { primary: RecordCta; cancel?: { label?: string; onPress: () => void }; leading?: RecordCta; hint?: ReactNode }) {
  const t = useKitMessages();
  const reasonId = useId();
  const edits = useContext(RecordEditsContext);
  const reason = hint ?? (primary.isDisabled ? primary.disabledReason : undefined);
  return <div data-slot="record-footer" className="@container px-6 py-4">
    <div data-slot="record-footer-row" className="flex flex-col gap-2 @sm:flex-row @sm:items-center">
      {leading ? <div className="order-2 @sm:order-1 @sm:shrink-0"><RecordCtaButton cta={leading} variant="secondary" /></div> : null}
      {reason ? <p id={reasonId} title={typeof reason === "string" ? reason : undefined} className="order-1 min-w-0 text-xs text-foreground-tertiary @sm:order-2 @sm:flex-1 @sm:truncate">{reason}</p> : null}
      <div className="order-3 flex flex-col gap-2 @sm:self-end @sm:shrink-0 @sm:flex-row">
        {cancel ? <Button variant="secondary" onPress={() => { if (edits) void edits.requestLeave(cancel.onPress); else cancel.onPress(); }}>{cancel.label ?? t("Cancel")}</Button> : null}
        <RecordCtaButton cta={primary} reasonId={reason && primary.disabledReason ? reasonId : undefined} />
      </div>
    </div>
  </div>;
}
