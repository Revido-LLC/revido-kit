"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { Pencil } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { cn } from "../../lib/cn";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import { TextField } from "../input/text-field";
import type { OptionLeading } from "../option/option";
import { WorkItemColumns, workItemColumns, useWorkItemColumnLayout } from "./work-item-columns";

const DensityContext = createContext(false);
const OPEN_TARGET = "button[data-work-item-open]";
const REVEAL = "hidden group-hover/work-item:flex group-focus-within/work-item:flex [@media(hover:none)]:flex";
const REVEAL_RENAME = "hidden group-hover/work-item:inline-flex group-focus-within/work-item:inline-flex [@media(hover:none)]:inline-flex";

export interface WorkItemListProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
  /** Defaults all child rows to 32px drawer density; rows may override it. */
  compact?: boolean;
}

/**
 * Quiet, divider-free collection of related tasks, features, bugs or dependencies.
 * Name the group with `aria-label` and compose WorkItemRow plus InlineAddRow.
 * Arrow Up/Down and Home/End move between record buttons; Tab reaches their
 * sibling quick controls. Controls keep their own arrow keys. Use ListView for
 * selectable collections and DataTable for sortable, multi-column data.
 */
export function WorkItemList({ compact = false, children, className, ref, onKeyDown, onFocusCapture, ...props }: WorkItemListProps) {
  const t = useKitMessages();
  const listRef = useRef<HTMLDivElement | null>(null);
  const focusedId = useRef<string | null>(null);
  const targets = useCallback(() => Array.from(listRef.current?.querySelectorAll<HTMLButtonElement>(OPEN_TARGET) ?? [])
    .filter((button) => button.closest('[data-slot="work-item-list"]') === listRef.current && !button.disabled), []);
  const rove = useCallback((buttons: HTMLButtonElement[], current?: HTMLButtonElement) => {
    const active = current ?? buttons.find((button) => button.dataset.workItemOpen === focusedId.current) ?? buttons[0];
    for (const button of buttons) button.tabIndex = button === active ? 0 : -1;
    if (active) focusedId.current = active.dataset.workItemOpen ?? null;
  }, []);

  // Reconcile the tab stop after children arrive, disappear or finish renaming.
  useEffect(() => {
    rove(targets());
    const observer = new MutationObserver(() => rove(targets()));
    if (listRef.current) observer.observe(listRef.current, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [rove, targets]);

  return (
    <DensityContext.Provider value={compact}>
      <div
        {...props}
        ref={(node) => { listRef.current = node; if (typeof ref === "function") ref(node); else if (ref) ref.current = node; }}
        role="group"
        data-slot="work-item-list"
        data-density={compact ? "compact" : "default"}
        className={cn("@container/work-items flex min-w-0 flex-col", className)}
        onFocusCapture={(event) => {
          if (event.target instanceof HTMLButtonElement && event.target.matches(OPEN_TARGET) && event.target.closest('[data-slot="work-item-list"]') === event.currentTarget) rove(targets(), event.target);
          onFocusCapture?.(event);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
          if (!(event.target instanceof HTMLButtonElement) || !event.target.matches(OPEN_TARGET)) return;
          const buttons = targets();
          const index = buttons.indexOf(event.target);
          if (index < 0) return;
          let next: number;
          if (event.key === "ArrowDown") next = Math.min(index + 1, buttons.length - 1);
          else if (event.key === "ArrowUp") next = Math.max(index - 1, 0);
          else if (event.key === "Home") next = 0;
          else if (event.key === "End") next = buttons.length - 1;
          else return;
          event.preventDefault();
          event.stopPropagation();
          buttons[next]?.focus();
        }}
      >
        {children}
      </div>
    </DensityContext.Provider>
  );
}

/** Minimal record identity. Apps own the rest of the record and its persistence. */
export interface WorkItem {
  id: string;
  name: string;
}

export interface WorkItemRowProps<T extends WorkItem = WorkItem> extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  ref?: Ref<HTMLDivElement>;
  /** Work item rendered by work item row; provide it when the row represents a particular task. */
  item: T;
  /** Omit for a read-only summary without record-button semantics. */
  onOpen?: (item: T) => void;
  /** Canonical rename adapter. Reject to retain the draft and expose retry. */
  onNameChange?: (id: string, name: string) => void | Promise<void>;
  /** Muted, tabular record identifier; kept separate from the title. */
  identifier?: ReactNode;
  /** Status, priority, type glyphs or icon pickers; siblings of the open button. */
  leading?: ReactNode | OptionLeading;
  /** Quiet progress, story points, avatars and read-only status. */
  metadata?: ReactNode;
  /** Reviewer content shown by work item row; provide it when the work item has an assigned reviewer. */
  reviewer?: ReactNode;
  /** Quick controls. Use icon PropertySelect controls and actionsAlwaysVisible in compact rows. */
  actions?: ReactNode;
  /** Touch always reveals controls, regardless of this desktop override. */
  actionsAlwaysVisible?: boolean;
  /** Use the denser presentation of work item row; enable it in narrow or information-dense layouts. */
  compact?: boolean;
}

/**
 * Shared related-work row: leading → identifier → truncated title → aligned metadata →
 * reviewer → quick actions. Kit status/assignee/priority controls and SP/progress
 * metadata share fixed trailing columns, including empty values. Partial progress
 * is encoded in the status glyph and a quiet percentage. Default rows are 36px;
 * compact drawer rows are 32px, with a second metadata line in narrow containers.
 * The record button and controls are siblings, never nested interactive elements.
 * The title owns remaining width. Identifiers truncate with their full value in
 * a native tooltip; leading/metadata are bounded. Hidden actions and the hover
 * pencil use display:none, so they reserve no title space. Use always-visible icon
 * PropertySelect controls for status, priority and assignee in compact lists.
 * Enter/Space opens; F2 or the pencil renames. Enter/blur trims and saves, Escape
 * cancels, unchanged/empty names do nothing. Failed writes keep the draft.
 * Use within WorkItemList for arrow navigation. Not for multi-select or table data.
 */
export function WorkItemRow<T extends WorkItem>({ item, onOpen, onNameChange, identifier, leading, metadata, reviewer, actions, actionsAlwaysVisible = false, compact: density, children, className, onClick, ref, ...props }: WorkItemRowProps<T>) {
  const t = useKitMessages();
  const rowRef = useRef<HTMLDivElement | null>(null);
  const renderedCategory = useWorkItemColumnLayout(rowRef);
  const inheritedDensity = useContext(DensityContext);
  const compact = density ?? inheritedDensity;
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(item.name);
  const [observedName, setObservedName] = useState(item.name);
  const [draft, setDraft] = useState(item.name);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const activeEdit = useRef(false);
  const saving = useRef(false);
  const returnFocus = useRef(false);
  const inputRoot = useRef<HTMLDivElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const pencilRef = useRef<HTMLButtonElement>(null);

  // Accept a new canonical title, but never replace an in-flight user draft.
  if (observedName !== item.name) {
    setObservedName(item.name);
    setName(item.name);
    if (!editing) setDraft(item.name);
  }

  // Layout effect: move focus in the same commit that swaps the title and the
  // rename field, so focus never falls to <body> between them.
  useLayoutEffect(() => {
    if (editing) {
      const input = inputRoot.current?.querySelector("input");
      input?.focus();
      input?.select();
    } else if (returnFocus.current) {
      returnFocus.current = false;
      (openRef.current ?? summaryRef.current ?? pencilRef.current)?.focus();
    }
  }, [editing]);

  const begin = () => {
    if (!onNameChange || saving.current) return;
    activeEdit.current = true;
    setDraft(name);
    setError(null);
    setEditing(true);
  };
  const close = (restoreFocus: boolean) => {
    activeEdit.current = false;
    returnFocus.current = restoreFocus;
    setEditing(false);
    setError(null);
  };
  const save = async (restoreFocus: boolean) => {
    if (!activeEdit.current || saving.current) return;
    const trimmed = draft.trim();
    if (!trimmed || trimmed === name) { close(restoreFocus); return; }
    saving.current = true;
    setPending(true);
    setError(null);
    try {
      await onNameChange?.(item.id, trimmed);
      setName(trimmed);
      close(restoreFocus);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : t("Could not save the name. Try again."));
    } finally {
      saving.current = false;
      setPending(false);
    }
  };

  const trailing = workItemColumns(leading, metadata, actions, item, t);
  if (renderedCategory === "done" || renderedCategory === "cancelled") trailing.progress = undefined;
  const visual = trailing.rest.leading.length > 0 ? trailing.rest.leading : null;
  const aligned = compact || Object.values(trailing.columns).some((value) => value != null) || trailing.progress !== undefined;
  const extraMetadata = trailing.rest.metadata.length > 0 ? trailing.rest.metadata : null;
  const extraActions = trailing.rest.actions.length > 0 ? trailing.rest.actions : null;
  const identifierNode = identifier != null && <span data-slot="work-item-identifier" title={typeof identifier === "string" || typeof identifier === "number" ? String(identifier) : undefined} className="max-w-(--size-step-12) min-w-0 shrink truncate text-2xs tabular-nums text-foreground-tertiary sm:max-w-(--size-step-24)">{identifier}</span>;
  const title = <>{identifierNode}<span data-slot="work-item-title" className="min-w-0 flex-1 truncate text-body font-normal text-foreground transition-colors group-hover/work-item:text-primary-text">{name}</span></>;

  return (
    <div
      {...props}
      ref={(node) => { rowRef.current = node; if (typeof ref === "function") ref(node); else if (ref) ref.current = node; }}
      data-slot="work-item-row"
      data-density={compact ? "compact" : "default"}
      className={cn("group/work-item min-w-0", className)}
      onClick={(event) => {
        if (onOpen || onNameChange || reviewer || actions) event.stopPropagation();
        onClick?.(event);
        // Passive metadata/row whitespace opens, while every nested control keeps
        // its own activation (including focusable tooltip/progress affordances).
        if (event.defaultPrevented || editing || !(event.target instanceof Element)) return;
        const control = event.target.closest('button, a, input, textarea, select, [role="button"], [role="combobox"], [tabindex], [data-slot="work-item-actions"], [data-slot="work-item-reviewer"]');
        if (control && event.currentTarget.contains(control)) return;
        onOpen?.(item);
      }}
    >
      <div data-slot="work-item-row-content" style={{ gridTemplateColumns: "auto minmax(0, 1fr) calc(var(--spacing) * 16) calc(var(--spacing) * 7) repeat(3, calc(var(--spacing) * 6)) auto" }} className={cn("relative grid min-w-0 items-center gap-x-1 rounded-control px-1 [--work-item-metadata-row:1] @max-sm/work-items:[--work-item-metadata-row:2] transition-colors hover:bg-background-hover focus-within:bg-background-hover", compact ? "min-h-control" : "min-h-row")}>
        {visual != null && <div data-slot="work-item-leading" className="col-start-1 row-start-1 flex max-w-full shrink-0 items-center gap-1 overflow-hidden">{visual}</div>}
        <div data-slot="work-item-title-region" className="relative col-start-2 row-start-1 flex min-w-0 flex-1 items-center overflow-hidden @max-sm/work-items:col-end-9">
        {editing ? <div className="flex min-w-0 items-center gap-2">
          {identifierNode}
          <div ref={inputRoot} className="min-w-0 flex-1 overflow-hidden">
            <TextField aria-label={t("Rename {name}", { name })} value={draft} onChange={setDraft} isReadOnly={pending} aria-busy={pending || undefined} inputClassName="h-control-compact px-1.5 text-body" onBlur={() => { void save(false); }} onKeyDown={(event) => {
              if (event.key === "Enter") { event.preventDefault(); void save(true); }
              else if (event.key === "Escape" && !saving.current) { event.preventDefault(); setDraft(name); close(true); }
            }} />
          </div>
        </div> : onOpen ? <Button ref={openRef} variant="ghost" aria-label={name} data-work-item-open={item.id} className={cn("w-full min-w-0 flex-1 shrink justify-start gap-2 overflow-hidden rounded-control px-0 text-start hover:bg-transparent", compact ? "h-control" : "h-row")} onPress={() => onOpen(item)} onKeyDown={(event) => {
          if (event.key === "F2" && onNameChange) { event.preventDefault(); event.stopPropagation(); begin(); }
        }}>{title}</Button> : <div ref={summaryRef} data-slot="work-item-summary" tabIndex={onNameChange ? 0 : undefined} className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden rounded-control outline-none focus-visible:ring-3 focus-visible:ring-ring/35" onKeyDown={(event) => {
          if (event.key === "F2" && onNameChange) { event.preventDefault(); event.stopPropagation(); begin(); }
        }}>{title}</div>}
        {!editing && onNameChange && <Button ref={pencilRef} variant="ghost" size="icon-xs" aria-label={t("Rename {name}", { name })} className={cn("text-foreground-tertiary", REVEAL_RENAME)} onPress={begin}><Icon as={Pencil} size="xs" /></Button>}
        </div>
        {(aligned || extraMetadata != null) && <div data-slot="work-item-metadata" style={{ display: "contents" }} className="self-end flex min-w-0 shrink-0 items-center gap-2 overflow-hidden text-2xs tabular-nums text-foreground-tertiary">{extraMetadata != null && <div data-slot="work-item-extra-metadata" style={{ gridColumn: "3 / 5", gridRow: "var(--work-item-metadata-row)" }} className="flex min-w-0 items-center justify-end gap-2 overflow-hidden">{extraMetadata}</div>}{aligned && <WorkItemColumns value={trailing} />}</div>}
        {(reviewer != null || extraActions != null) && <div data-slot="work-item-extra-controls" style={{ gridColumn: 8, gridRow: "var(--work-item-metadata-row)" }} className="flex min-w-0 items-center gap-1">
          {reviewer != null && <div data-slot="work-item-reviewer" className="flex min-w-0 shrink-0 items-center gap-1 overflow-hidden">{reviewer}</div>}
          {extraActions != null && <div data-slot="work-item-controls" className={cn("max-w-full min-w-0 shrink-0 items-center overflow-hidden", actionsAlwaysVisible ? "flex" : REVEAL)}><div data-slot="work-item-actions" className="flex min-w-0 items-center gap-1">{extraActions}</div></div>}
        </div>}
        {children}
      </div>
      {error && <p role="alert" className="px-1 py-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}
