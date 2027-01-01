"use client";

import { Check, Copy, Pencil } from "lucide-react";
import { useEffect, useRef, useState, type HTMLAttributes, type Ref } from "react";
import { cn } from "../../lib/cn";
import { useKitMessages } from "../../providers/kit-messages";
import { Button } from "../button/button";
import { Tooltip } from "../tooltip/tooltip";

export interface MessageCopyButtonProps extends Omit<HTMLAttributes<HTMLSpanElement>, "onCopy"> {
  /** Ref to the root span. */
  ref?: Ref<HTMLSpanElement>;
  /** The text to copy, or a function returning it (called on press, so an expensive conversion such as Markdown export only runs when used). */
  text: string | (() => string);
  /** Accessible name and tooltip at rest. Pass a translation for non-English UIs. @default "Copy" */
  label?: string;
  /** Shown for 2 seconds after a successful copy. Pass a translation for non-English UIs. @default "Copied" */
  copiedLabel?: string;
  /** Shown for 2 seconds when the clipboard is unavailable or refuses. Pass a translation for non-English UIs. @default "Couldn't copy" */
  failedLabel?: string;
  /** Called after each attempt, with the outcome. */
  onCopy?: (result: "copied" | "failed") => void;
}

export interface MessageEditButtonProps extends Omit<HTMLAttributes<HTMLSpanElement>, "onPress"> {
  /** Ref to the root span. */
  ref?: Ref<HTMLSpanElement>;
  /** Called on press, typically to show the message's inline `editor`. */
  onPress: () => void;
  /** Accessible name and tooltip. Pass a translation for non-English UIs. @default "Edit" */
  label?: string;
  /** Blocks editing, for example while a reply is still streaming. */
  isDisabled?: boolean;
}

/** @internal */
export function useMessageCopy(text: string | (() => string), label = "Copy", copiedLabel = "Copied", failedLabel = "Couldn't copy", onCopy?: MessageCopyButtonProps["onCopy"]) {
  const [result, setResult] = useState<"copied" | "failed" | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current !== null) clearTimeout(timer.current); }, []);
  const currentLabel = result === "copied" ? copiedLabel : result === "failed" ? failedLabel : label;
  const copy = async () => {
    if (timer.current !== null) clearTimeout(timer.current);
    let outcome: "copied" | "failed" = "failed";
    try {
      const value = typeof text === "function" ? text() : text;
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(value);
      outcome = "copied";
    } catch {
      outcome = "failed";
    }
    setResult(outcome);
    onCopy?.(outcome);
    timer.current = setTimeout(() => { setResult(null); timer.current = null; }, 2000);
  };
  return { result, currentLabel, copiedLabel, failedLabel, copy };
}

type CopyAction = ReturnType<typeof useMessageCopy>;

/** @internal */
export function MessageCopyControl({ action, className, ref, ...props }: Omit<MessageCopyButtonProps, "text" | "label" | "copiedLabel" | "failedLabel" | "onCopy"> & { action: CopyAction }) {
  return <span ref={ref} {...props} data-slot="message-copy-button" className={cn("inline-flex items-center", className)}>
    <Tooltip content={action.currentLabel}>
      <Button variant="ghost" size="icon-xs" aria-label={action.currentLabel} onPress={action.copy}>
        {action.result === "copied" ? <Check aria-hidden /> : <Copy aria-hidden />}
      </Button>
    </Tooltip>
    <span role="status" aria-live="polite" className="sr-only">{action.result === "copied" ? action.copiedLabel : action.result === "failed" ? action.failedLabel : null}</span>
  </span>;
}

/**
 * A quiet copy action for an assistant message's actions row. Use it when the
 * application can supply the exact text to copy; do not use it for an unfinished reply.
 */
export function MessageCopyButton({ text, label: labelOverride, copiedLabel: copiedLabelOverride, failedLabel: failedLabelOverride, onCopy, ...props }: MessageCopyButtonProps) {
  const t = useKitMessages();
  const label = labelOverride ?? t("Copy");
  const copiedLabel = copiedLabelOverride ?? t("Copied");
  const failedLabel = failedLabelOverride ?? t("Couldn't copy");
  const action = useMessageCopy(text, label, copiedLabel, failedLabel, onCopy);
  return <MessageCopyControl action={action} {...props} />;
}

/**
 * A quiet edit action for a user message's actions row. Use it when the
 * application can replace the message, for example to resend it with changes.
 */
export function MessageEditButton({ onPress, label: labelOverride, isDisabled, className, ref, ...props }: MessageEditButtonProps) {
  const t = useKitMessages();
  const label = labelOverride ?? t("Edit");
  return <span ref={ref} {...props} data-slot="message-edit-button" className={cn("inline-flex items-center", className)}>
    <Tooltip content={label}>
      <Button variant="ghost" size="icon-xs" aria-label={label} disabled={isDisabled} onPress={onPress}>
        <Pencil aria-hidden />
      </Button>
    </Tooltip>
  </span>;
}
