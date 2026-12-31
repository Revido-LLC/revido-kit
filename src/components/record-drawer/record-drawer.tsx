"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { surfaceTier } from "../../lib/surface-styles";
import { Children, Fragment, isValidElement, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { AlertDialog } from "../alert-dialog/alert-dialog";
import { Badge } from "../badge/badge";
import { useShortcut } from "../kbd/use-shortcut";
import { Peek } from "../peek/peek";
import { RecordHeader } from "./record-header";
import { RecordSectionPlacementContext } from "./record-section";
import { PropertyRailContext } from "../../lib/property-context";
import { rootRem } from "../../lib/root-rem";
import { useResizeObserver } from "../../lib/use-resize-observer";
import { RecordDockContext } from "./record-dock";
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
  /** Open state. */
  isOpen: boolean;
  /** Render inside an existing overlay; the host owns focus, scrolling and keyboard events. */
  embedded?: boolean;
  /** Forwarded to Peek — keep the drawer mounted until this fires so close can slide out. */
  onExitComplete?: () => void;
  /** Called when it opens or closes. */
  onOpenChange: (open: boolean) => void;
  /** Readable record type for the header and announcements. */
  recordType: string;
  /** Control size for the record drawer; choose a compact size in dense layouts or a larger size for touch targets. */
  size?: "record" | "md" | "sm";
  /** `create` puts focus in the title, `view` on the heading. */
  mode?: "view" | "create";
  /** Parent trail ending in the record ID. The breadcrumb owns identity. */
  breadcrumb?: ReactNode;
  /** Current breadcrumb identity and link. Relative links resolve in the browser; feedback names the display ID. */
  recordId?: { label: string; copyValue: string };
  /** Record title in the header. */
  title: ReactNode;
  /** Actions on this record, in the header. */
  actions?: RecordAction[];
  /** Previous and next record, also with J/K and the arrow keys. */
  navigation?: RecordNavigation;
  /** Shows a back button; called when it is pressed. */
  onBack?: () => void;
  /** Expanded layout, when the app controls it. */
  expanded?: boolean;
  /** Called when the drawer expands or shrinks. */
  onExpandedChange?: (expanded: boolean) => void;
  /** Full-width status or warning above the record content. */
  banner?: ReactNode;
  /** Compact, wrapping chips at the top of the main column; progress stays inline. */
  propertyBar?: ReactNode;
  /** Chronological activity after the content sections; the composer follows the newest entry. */
  comments?: ReactNode;
  /** The record's main content. */
  children: ReactNode;
  /** Independently scrolling canvas rail aligned with the main column below the header. */
  rail?: ReactNode;
  /** Actions or summary that stay below the content. */
  footer?: ReactNode;
  /** Accessible name; defaults to a text `title`. */
  "aria-label"?: string;
}

const INTERACTIVE_TARGETS = 'a,button,input,textarea,select,[contenteditable="true"],[role="button"],[role="link"],[role="radio"],[role="checkbox"],[role="row"],[role="option"],[role="menuitem"],[role="tab"],[role="separator"]';
// Composer Enter shortcuts send a draft; they must reach the editor before drawer expansion.
const ownsEnter = (target: HTMLElement, modified: boolean) => !target.closest('[data-slot="editor-composer"][data-size="compact"]') && (modified || !target.closest(INTERACTIVE_TARGETS));

/**
 * Rem. Narrower than this a record uses its phone layout. Below the default drawer's smallest width (560px minus its
 * 2px border), so that one always shows its actions; at the sm drawer's max (480px), so sm never does. Matches the
 * `record-phone:` variant.
 */
const NARROW_RECORD_WIDTH = 30;

/** The property bar as single items, so that a narrow record can show its tags beside the name of the record. */
function propertyItems(propertyBar: ReactNode): ReactNode[] {
  return Children.toArray(isValidElement<{ children?: ReactNode }>(propertyBar) && propertyBar.type === Fragment ? propertyBar.props.children : propertyBar);
}
const isTag = (item: ReactNode) => isValidElement(item) && item.type === Badge;

function RecordContent({ mode, embedded, onNarrowChange, children }: { mode: "view" | "create"; embedded: boolean; onNarrowChange: (narrow: boolean) => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useResizeObserver(ref, (element, [entry]) => {
    const width = entry ? entry.contentRect.width : element.clientWidth;
    if (width > 0) onNarrowChange(width < NARROW_RECORD_WIDTH * rootRem());
  }, [], { measuresFirst: true });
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
export function RecordDrawer({ isOpen, embedded = false, onExitComplete, onOpenChange, recordType, size = "record", mode = "view", expanded: expandedProp, onExpandedChange, breadcrumb, recordId, title, actions, navigation, onBack, banner, propertyBar, comments, children, rail, footer, "aria-label": ariaLabel }: RecordDrawerProps) {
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
  const [narrow, setNarrow] = useState(false);
  const [dock, setDock] = useState<HTMLDivElement | null>(null);
  const [localExpanded, setLocalExpanded] = useState(false);
  if (!isOpen && localExpanded) setLocalExpanded(false);
  const expanded = expandedProp ?? localExpanded;
  const opener = useRef<HTMLElement | null>(typeof document !== "undefined" && document.activeElement instanceof HTMLElement ? document.activeElement : null);
  const contentRef = useRef<HTMLDivElement>(null);
  const items = propertyItems(propertyBar);
  // With a name above the title, tags stand beside it instead of taking a line of their own.
  const tags = narrow && recordId ? items.filter(isTag) : [];
  const properties = tags.length ? items.filter((item) => !isTag(item)) : items;
  const record = recordId?.copyValue;
  useLayoutEffect(() => {
    // The next record starts at its top, not where the last one was left.
    contentRef.current?.querySelectorAll('[data-slot="record-scroll"], [data-slot="record-body"], [data-slot="record-main"], [data-slot="record-rail"]').forEach((element) => { element.scrollTop = 0; });
  }, [record]);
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
      <RecordContent mode={mode} embedded={embedded} onNarrowChange={setNarrow}>
        {/* Wide, the header stays and the columns scroll. Narrow, everything between toolbar and dock scrolls, title included. */}
        <div data-slot="record-scroll" className="flex min-h-0 flex-1 flex-col record-phone:block record-phone:overflow-y-auto record-phone:overscroll-contain record-phone:scrollbar-subtle">
        <RecordHeader tags={tags.length ? tags : undefined} narrow={narrow} hasRail={Boolean(rail)} breadcrumb={breadcrumb} recordId={recordId} title={title} actions={actions} navigation={navigation ? { ...navigation, onPrevious: () => { void requestLeave(navigation.onPrevious); }, onNext: () => { void requestLeave(navigation.onNext); } } : undefined} onBack={onBack ? () => { void requestLeave(onBack); } : undefined} expanded={expanded} onExpandedChange={setExpanded} onClose={close} />
        {banner ? <div data-slot="record-banner" className="shrink-0 flex flex-col gap-2 px-(--record-gutter) py-3 empty:hidden record-phone:pt-0"><RecordDockContext.Provider value={dock}>{banner}</RecordDockContext.Provider></div> : null}
        <div data-slot="record-body" className="@container min-h-0 flex-1 overflow-y-auto overscroll-contain scrollbar-subtle record-phone:overflow-visible">
          <div className={rail ? "grid min-h-full @[44rem]:h-full @[44rem]:min-h-0 @[44rem]:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] @[66rem]:grid-cols-[minmax(0,1fr)_22rem]" : "min-h-full"}>
            <div data-slot="record-main" className="min-w-0 @[44rem]:overflow-y-auto scrollbar-subtle">
              {properties.length ? <div data-slot="record-property-bar" className="flex flex-wrap items-center gap-1.5 border-b border-border-subtle px-(--record-gutter) py-3 record-phone:border-b-0 record-phone:pt-0 record-phone:pb-2">{properties}</div> : null}
              <RecordSectionPlacementContext.Provider value="main"><div data-slot="record-main-content" className="gap-y-2 py-2 record-phone:gap-y-0">{children}</div></RecordSectionPlacementContext.Provider>
              {comments ? <div data-slot="record-comments" className="border-t border-border-subtle px-(--record-gutter) py-4">{comments}</div> : null}
            </div>
            {rail ? <RecordSectionPlacementContext.Provider value="rail"><PropertyRailContext.Provider value><aside aria-label={t("Record properties")} data-slot="record-rail" className={`min-w-0 border-t border-border-subtle ${surfaceTier.quietControl} py-2 @[44rem]:overflow-y-auto @[44rem]:border-t-0 @[44rem]:border-s scrollbar-subtle`} style={{ "--record-label-width": "var(--size-step-28)" } as React.CSSProperties}>{rail}</aside></PropertyRailContext.Provider></RecordSectionPlacementContext.Provider> : null}
          </div>
        </div>
        </div>
        {/* A decision waits under the thumb in a narrow record; a footer has that place already. */}
        {narrow && banner && !footer ? <div ref={setDock} data-slot="record-dock" className="max-h-1/2 shrink-0 overflow-y-auto border-t border-border-subtle px-(--record-gutter) py-3 empty:hidden" /> : null}
        {footer ? <div data-slot="record-footer-slot" className="shrink-0 border-t border-border-subtle px-(--record-gutter) py-4 has-data-[slot=record-footer]:p-0">{footer}</div> : null}
      </RecordContent>
    </div>
  );
  return <RecordEditsContext.Provider value={{ ...edits, requestLeave, beginSubmission }}>
    {embedded ? (isOpen ? content : null) : <Peek isOpen={isOpen} onOpenChange={(open) => { if (open) onOpenChange(true); else close(); }} onExitComplete={onExitComplete} aria-label={ariaLabel ?? (typeof title === "string" ? title : t("Record"))} widthCookie={`kit-record-${recordType}-width`} size={size} expanded={expanded} onExpandedChange={setExpanded}>{content}</Peek>}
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
  /** Progress or a compact summary, right after the chips. */
  children: ReactNode }) {
  return <div data-slot="record-property-bar-end" className="inline-flex items-center gap-1.5">{children}</div>;
}
