"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { PanelRightOpen, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "../../lib/cn";
import { interactiveRow, rowPadding } from "../../lib/surface-styles";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import { TextField } from "../input/text-field";

export interface InlineAddRowProps {
  /** Visible ghost-row action and accessible field label, e.g. "Add task". */
  label: string;
  /** Hint shown before a value is entered; use it to suggest the expected inline add row input. */
  placeholder?: string;
  /** Creates by name. Reject to keep the draft for retry. */
  onCreate?: (name: string) => void | Promise<void>;
  /** Optional canonical form for details beyond the name. */
  onOpenFullForm?: () => void;
  /** Text for the full Form control in the inline add row; customize it for the surrounding action. */
  fullFormLabel?: string;
  /** Use the denser presentation of inline add row; enable it in narrow or information-dense layouts. */
  compact?: boolean;
  className?: string;
  /** Controlled editor state, for a collection's section-header add action. */
  isOpen?: boolean;
  /** Receive open changes from the inline add row; use it to synchronize controlled state. */
  onOpenChange?: (open: boolean) => void;
  /** A section can own the trigger while this component owns the draft. */
  hideTrigger?: boolean;
}

/**
 * Ghost add row at the end of a WorkItemList. Press to enter a name; Enter
 * creates and keeps the empty field focused for the next record. Escape closes
 * without writing; blur does not submit. Empty names and duplicate pending
 * submissions are ignored; failures retain drafts and announce an error.
 * Name-only creation requires onCreate; without it the row opens the full form.
 * Not for complex validation or mandatory additional fields: use a drawer form.
 */
export function InlineAddRow({ label, placeholder, onCreate, onOpenFullForm, fullFormLabel: fullFormLabelMessageOverride, compact = false, className, isOpen, onOpenChange, hideTrigger = false }: InlineAddRowProps) {
  const t = useKitMessages();
  const fullFormLabel = fullFormLabelMessageOverride === undefined ? t("Open full form") : fullFormLabelMessageOverride;
  const [open, setOpen] = useState(false);
  const editing = isOpen ?? open;
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const saving = useRef(false);
  const restoreFocus = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const changeOpen = (value: boolean) => { setOpen(value); onOpenChange?.(value); };

  useEffect(() => {
    if (editing) rootRef.current?.querySelector("input")?.focus();
    else if (restoreFocus.current) { restoreFocus.current = false; triggerRef.current?.focus(); }
  }, [editing]);

  const submit = async () => {
    const name = draft.trim();
    if (!name || !onCreate || saving.current) return;
    saving.current = true;
    setPending(true);
    setError(null);
    try {
      await onCreate(name);
      setDraft("");
      rootRef.current?.querySelector("input")?.focus();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : t("Could not create the item. Try again."));
    } finally {
      saving.current = false;
      setPending(false);
    }
  };

  if (!editing && hideTrigger) return null;

  return (
    <div ref={rootRef} data-slot="inline-add-row" data-density={compact ? "compact" : "default"} className={cn("min-w-0", className)}>
      <div
        className={cn(
          "flex min-w-0 items-center gap-2 rounded-control",
          "min-h-control-height-md",
          rowPadding.compact,
          interactiveRow,
        )}
      >
        {editing && onCreate ? <>
          <Icon as={Plus} size="sm" tone="tertiary" />
          <TextField aria-label={label} placeholder={placeholder ?? `${label}…`} value={draft} onChange={setDraft} isReadOnly={pending} aria-busy={pending || undefined} className="min-w-0 flex-1" inputClassName="h-auto min-h-0 px-1.5 py-0 text-body" onKeyDown={(event) => {
            if (event.key === "Enter") { event.preventDefault(); void submit(); }
            else if (event.key === "Escape" && !saving.current) { event.preventDefault(); setDraft(""); setError(null); restoreFocus.current = true; changeOpen(false); }
          }} />
        </> : <Button ref={triggerRef} variant="ghost" disabled={!onCreate && !onOpenFullForm} className="h-auto min-h-0 min-w-0 flex-1 justify-start gap-2 rounded-control px-0 py-0 text-body font-normal text-foreground-tertiary hover:bg-transparent hover:text-foreground active:bg-transparent pressed:bg-transparent" onPress={() => { if (onCreate) changeOpen(true); else onOpenFullForm?.(); }}><Icon as={Plus} size="sm" /><span className="truncate">{label}</span></Button>}
        {onOpenFullForm && onCreate && <Button variant="ghost" size="icon-sm" aria-label={fullFormLabel} title={fullFormLabel} disabled={pending} onPress={onOpenFullForm}><Icon as={PanelRightOpen} size="sm" tone="tertiary" /></Button>}
      </div>
      {error && <p role="alert" className="px-3 py-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}
