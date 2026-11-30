"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { surfaceTier } from "../../lib/surface-styles";
import { useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { AlertDialog } from "../alert-dialog/alert-dialog";
import { useShortcut } from "../kbd/use-shortcut";
import { Peek, type PeekInteractOutsideEvent } from "../peek/peek";
import { RecordHeader } from "./record-header";
import { RecordSectionPlacementContext } from "./record-section";
import { PropertyRailContext } from "../property/property-field";
import { RecordEditsContext, usePendingEdits } from "./use-pending-edits";

export interface RecordNavigation {
  index: number;
  total: number;
  onPrevious: () => void;
  onNext: () => void;
}

export interface RecordAction {
  id: string;
  label: string;
  icon: ReactNode;
  onAction: () => void;
  shortcut?: string;
  tone?: "default" | "danger";
  isDisabled?: boolean;
  disabledReason?: string;
  isHidden?: boolean;
  /** `menu` keeps a secondary action in ⋯ at every width. By default the first two actions show as icons. */
  placement?: "header" | "menu";
}

export interface RecordDrawerProps {
  /** Controlled open for the record drawer; provide it when the application owns this state. */
  isOpen: boolean;
  /** Render inside an existing overlay; the host owns focus, scrolling and keyboard events. */
  embedded?: boolean;
  /** Forwarded to Peek — keep the drawer mounted until this fires so close can slide out. */
  onExitComplete?: () => void;
  /** Receive open changes from the record drawer; use it to synchronize controlled state. */
  onOpenChange: (open: boolean) => void;
  /** Human-readable record type shown in the header and announcements; set it for the opened record. */
  recordType: string;
  /** Control size for the record drawer; choose a compact size in dense layouts or a larger size for touch targets. */
  size?: "record" | "md" | "sm";
  /** View or create mode of record drawer; set it to match the record workflow. */
  mode?: "view" | "create";
  /** Parent trail ending in the record ID. The breadcrumb owns identity. */
  breadcrumb?: ReactNode;
  /** Current breadcrumb identity and link. Relative links resolve in the browser; feedback names the display ID. */
  recordId?: { label: string; copyValue: string };
  /** Record title shown in the drawer header; set it for every opened record. */
  title: ReactNode;
  /** Header actions for this record; provide them when users can operate on the open record. */
  actions?: RecordAction[];
  /** Previous and next record controls; provide them when the drawer sits in a result set. */
  navigation?: RecordNavigation;
  /** Handle back from the record drawer; provide it when the application needs to respond to that interaction. */
  onBack?: () => void;
  /** Whether record drawer uses its expanded layout; set it from the owning expansion state. */
  expanded?: boolean;
  /** Receive expanded changes from the record drawer; use it to synchronize controlled state. */
  onExpandedChange?: (expanded: boolean) => void;
  /** Optional full-width status or warning above the record content; use it for record-level context. */
  banner?: ReactNode;
  /** Compact, wrapping chips at the top of the main column; progress stays inline. */
  propertyBar?: ReactNode;
  /** Chronological activity after the content sections; the composer follows the newest entry. */
  comments?: ReactNode;
  /** Content rendered inside the record drawer; provide it when composing its body or slots. */
  children: ReactNode;
  /** Independently scrolling canvas rail aligned with the main column below the header. */
  rail?: ReactNode;
  /** Actions or summary below the record content; use it when the drawer needs a persistent footer. */
  footer?: ReactNode;
  /**
   * Pressing outside the drawer closes it, like Escape and the close button: through the same leave guard, so unsaved
   * `useRecordEdits` changes still ask "Discard changes?" first. Set `false` for a drawer that holds other unsaved work.
   * See `Peek` for what does not count as outside. @default true
   */
  dismissOnOutsidePress?: boolean;
  /** Called before an outside press closes the drawer; `event.preventDefault()` keeps it open (dirty custom form, confirm step). */
  onInteractOutside?: (event: PeekInteractOutsideEvent) => void;
  /** Accessible name for the record drawer; provide it when the control needs a clear label. */
  "aria-label"?: string;
}

const INTERACTIVE_TARGETS = 'a,button,input,textarea,select,[contenteditable="true"],[role="button"],[role="link"],[role="radio"],[role="checkbox"],[role="row"],[role="option"],[role="menuitem"],[role="tab"],[role="separator"]';
// Composer Enter shortcuts send a draft; they must reach the editor before drawer expansion.
const ownsEnter = (target: HTMLElement, modified: boolean) => !target.closest('[data-slot="editor-composer"][data-size="compact"]') && (modified || !target.closest(INTERACTIVE_TARGETS));

function RecordContent({ mode, embedded, children }: { mode: "view" | "create"; embedded: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (embedded) return;
    const dialog = ref.current?.closest<HTMLElement>('[role="dialog"]');
    const title = mode === "create" ? ref.current?.querySelector<HTMLElement>('[data-slot="editable-title"]') : ref.current?.querySelector<HTMLElement>('[data-slot="record-header-title"] [tabindex="-1"], [data-slot="record-header-inline-title"] [tabindex="-1"]');
    (title ?? dialog)?.focus();
  }, [mode, embedded]);
  return <div ref={ref} className="flex h-full min-h-0 flex-col">{children}</div>;
}

/**
 * Non-modal record layout on Peek. Without identity the title shares the toolbar;
 * with a breadcrumb or record ID it occupies a separate row above the content.
 * Below 44rem the main column precedes the rail. Wider containers align their
 * tops and scroll independently; propertyBar belongs inside the main column.
 * Never repeat the ID (breadcrumb owns it) or any property shown in the properties bar.
 * Put unique metadata in propertyBar or rail. Use Sheet for unrelated modal forms.
 */
export function RecordDrawer({ isOpen, embedded = false, onExitComplete, onOpenChange, recordType, size = "record", mode = "view", expanded: expandedProp, onExpandedChange, breadcrumb, recordId, title, actions, navigation, onBack, banner, propertyBar, comments, children, rail, footer, dismissOnOutsidePress, onInteractOutside, "aria-label": ariaLabel }: RecordDrawerProps) {
  const t = useKitMessages();
  const edits = usePendingEdits();
  const flush = edits.flush;
  const submissions = useRef(0);
  const leaving = useRef(false);
  const keepLeavePrompt = useRef(false);
  const [leavePrompt, setLeavePrompt] = useState<{ action: () => void; submitting: boolean } | null>(null);
  const beginSubmission = useCallback(() => {
    submissions.current += 1;
    return () => { submissions.current -= 1; };
  }, []);
  const requestLeave = useCallback(async (action: () => void) => {
    if (leaving.current) return;
    leaving.current = true;
    if (submissions.current > 0) { setLeavePrompt({ action, submitting: true }); return; }
    if (!await flush()) { setLeavePrompt({ action, submitting: false }); return; }
    try { action(); } finally { leaving.current = false; }
  }, [flush]);
  const [localExpanded, setLocalExpanded] = useState(false);
  if (!isOpen && localExpanded) setLocalExpanded(false);
  const expanded = expandedProp ?? localExpanded;
  const opener = useRef<HTMLElement | null>(typeof document !== "undefined" && document.activeElement instanceof HTMLElement ? document.activeElement : null);
  const contentRef = useRef<HTMLDivElement>(null);
  const setExpanded = (next: boolean) => {
    if (expandedProp === undefined) setLocalExpanded(next);
    onExpandedChange?.(next);
  };

  useLayoutEffect(() => {
    if (embedded) return;
    if (!isOpen) {
      const remember = (event: FocusEvent) => { if (event.target instanceof HTMLElement && !event.target.closest('[data-slot="peek"]')) opener.current = event.target; };
      document.addEventListener("focusin", remember);
      return () => document.removeEventListener("focusin", remember);
    }
    return () => {
      // React Aria also restores dialog focus; finish after its unmount cleanup.
      const target = opener.current;
      requestAnimationFrame(() => { if (target?.isConnected) target.focus(); });
    };
  }, [isOpen, embedded]);

  const close = () => { void requestLeave(() => onOpenChange(false)); };
  const inScope = (event: KeyboardEvent) => !leavePrompt && (event.target === document.body || contentRef.current?.closest('[role="dialog"]')?.contains(event.target as Node));
  useShortcut("j", (event) => { if (inScope(event) && navigation && navigation.index < navigation.total - 1) void requestLeave(navigation.onNext); }, { enabled: isOpen && !embedded, preventDefault: false });
  useShortcut("ArrowDown", (event) => { if (inScope(event) && navigation && navigation.index < navigation.total - 1) { event.preventDefault(); void requestLeave(navigation.onNext); } }, { enabled: isOpen && !embedded, preventDefault: false });
  useShortcut("k", (event) => { if (inScope(event) && navigation && navigation.index > 0) void requestLeave(navigation.onPrevious); }, { enabled: isOpen && !embedded, preventDefault: false });
  useShortcut("ArrowUp", (event) => { if (inScope(event) && navigation && navigation.index > 0) { event.preventDefault(); void requestLeave(navigation.onPrevious); } }, { enabled: isOpen && !embedded, preventDefault: false });

  useEffect(() => {
    if (!isOpen || embedded) return;
    // Peek owns the outer dialog; capture its keys before its document handlers.
    const handle = (event: KeyboardEvent) => {
      const dialog = contentRef.current?.closest('[role="dialog"]');
      if (!dialog?.contains(event.target as Node) || event.defaultPrevented || event.isComposing) return;
      if (event.key === "Escape") {
        const target = event.target as HTMLElement;
        if (target.isContentEditable || /^(input|textarea|select)$/i.test(target.tagName)) return;
        event.preventDefault(); event.stopPropagation();
        if (expanded) setExpanded(false); else close();
      } else if (event.key === "Enter") {
        const target = event.target as HTMLElement;
        if (!ownsEnter(target, (event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey)) return;
        event.preventDefault(); event.stopPropagation(); setExpanded(true);
      }
    };
    document.addEventListener("keydown", handle, true);
    return () => document.removeEventListener("keydown", handle, true);
  });

  const content = (
    <div ref={contentRef} data-slot="record-drawer" data-size={size} data-mode={mode} className={`flex min-h-0 flex-1 flex-col ${surfaceTier.overlay}`} onKeyDown={(event) => {
      if (embedded || !contentRef.current?.contains(event.target as Node) || event.nativeEvent.isComposing) return;
      if (event.defaultPrevented) { event.stopPropagation(); return; }
      if (event.key === "Escape") {
        event.preventDefault(); event.stopPropagation();
        if (expanded) setExpanded(false); else close();
      } else if (event.key === "Enter") {
        const target = event.target as HTMLElement;
        if (!ownsEnter(target, (event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey)) return;
        event.preventDefault(); event.stopPropagation(); setExpanded(true);
      }
    }}>
      <RecordContent mode={mode} embedded={embedded}>
        <RecordHeader hasRail={Boolean(rail)} breadcrumb={breadcrumb} recordId={recordId} title={title} actions={actions} navigation={navigation ? { ...navigation, onPrevious: () => { void requestLeave(navigation.onPrevious); }, onNext: () => { void requestLeave(navigation.onNext); } } : undefined} onBack={onBack ? () => { void requestLeave(onBack); } : undefined} expanded={expanded} onExpandedChange={setExpanded} onClose={close} />
        {banner ? <div data-slot="record-banner" className="shrink-0 flex flex-col gap-2 px-6 pt-3 empty:hidden">{banner}</div> : null}
        <div data-slot="record-body" className="@container min-h-0 flex-1 overflow-y-auto scrollbar-subtle">
          <div className={rail ? "grid min-h-full @[44rem]:h-full @[44rem]:min-h-0 @[44rem]:grid-cols-3" : "min-h-full"}>
            <div data-slot="record-main" className="min-w-0 @[44rem]:col-span-2 @[44rem]:overflow-y-auto scrollbar-subtle">
              {propertyBar ? <div data-slot="record-property-bar" className="flex flex-wrap items-center gap-1.5 border-b border-border-subtle px-6 py-2">{propertyBar}</div> : null}
              <RecordSectionPlacementContext.Provider value="main"><div data-slot="record-main-content" className="flex flex-col gap-4 py-4">{children}</div></RecordSectionPlacementContext.Provider>
              {comments ? <div data-slot="record-comments" className="border-t border-border-subtle px-6 py-4">{comments}</div> : null}
            </div>
            {rail ? <RecordSectionPlacementContext.Provider value="rail"><PropertyRailContext.Provider value><aside aria-label={t("Record properties")} data-slot="record-rail" className={`min-w-0 border-t border-border-subtle ${surfaceTier.inset} py-2 @[44rem]:overflow-y-auto @[44rem]:border-t-0 @[44rem]:border-s scrollbar-subtle`} style={{ "--record-label-width": "var(--size-step-28)" } as React.CSSProperties}>{rail}</aside></PropertyRailContext.Provider></RecordSectionPlacementContext.Provider> : null}
          </div>
        </div>
        {footer ? <div data-slot="record-footer-slot" className="shrink-0 border-t border-border-subtle">{footer}</div> : null}
      </RecordContent>
    </div>
  );
  return <RecordEditsContext.Provider value={{ ...edits, requestLeave, beginSubmission }}>
    {embedded ? (isOpen ? content : null) : <Peek isOpen={isOpen} onOpenChange={(open) => { if (open) onOpenChange(true); else close(); }} onExitComplete={onExitComplete} dismissOnOutsidePress={dismissOnOutsidePress} onInteractOutside={onInteractOutside} aria-label={ariaLabel ?? (typeof title === "string" ? title : t("Record"))} widthCookie={`kit-record-${recordType}-width`} size={size} expanded={expanded} onExpandedChange={setExpanded}>{content}</Peek>}
    <AlertDialog isOpen={leavePrompt !== null} onOpenChange={(open) => { if (!open && !keepLeavePrompt.current) { setLeavePrompt(null); leaving.current = false; } }} onCancel={() => { keepLeavePrompt.current = false; setLeavePrompt(null); leaving.current = false; }} title={leavePrompt?.submitting ? t("Action in progress") : t("Discard changes?")} description={leavePrompt?.submitting ? t("The action is still running. Leaving this record will not cancel it.") : t("Your changes couldn't be saved. Discard them to leave this record, or keep editing and try again.")} danger={!leavePrompt?.submitting} confirmLabel={leavePrompt?.submitting ? t("Leave anyway") : t("Discard")} cancelLabel={t("Keep editing")} onConfirm={async () => {
      if (!leavePrompt) return;
      keepLeavePrompt.current = false;
      if (leavePrompt.submitting && !await edits.flush()) {
        keepLeavePrompt.current = true;
        setLeavePrompt({ action: leavePrompt.action, submitting: false });
        return;
      }
      const action = leavePrompt.action;
      setLeavePrompt(null); leaving.current = false; action();
    }} />
  </RecordEditsContext.Provider>;
}

/** Save registration and guarded navigation for editors mounted inside a RecordDrawer. */
export function useRecordPendingEdits() {
  const context = useContext(RecordEditsContext);
  if (!context) throw new Error("useRecordPendingEdits must be used inside RecordDrawer");
  return context;
}

/** Inline property-bar group for progress or a compact summary, immediately after the chips. */
export function RecordPropertyBarEnd({ children }: {
  /** Content rendered inside the record property bar end; provide it when composing its body or slots. */
  children: ReactNode }) {
  return <div data-slot="record-property-bar-end" className="inline-flex items-center gap-1.5">{children}</div>;
}
