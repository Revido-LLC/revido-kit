"use client";
import { useCallback, useMemo, useState, type ReactNode } from "react";
import type { RecordAction } from "../record-drawer/record-drawer";
import { RecordContext, type RecordContextValue } from "./record-context";
import { RecordPeek } from "./record-peek";
import { recordKey, type RecordDetailResult, type RecordRef, type RecordResult, type RecordSummary, type RecordTypes } from "./types";

export { useRecordProvider, type RecordContextValue } from "./record-context";

export interface RecordProviderProps {
  /** The part of the app that shows records. */
  children: ReactNode;
  /** Loads the summaries of the records on screen, in one batch. */
  loadSummaries: (refs: RecordRef[]) => Promise<RecordResult[]>;
  /** Loads the detail of a record when its preview opens. */
  loadDetail: (ref: RecordRef) => Promise<RecordDetailResult>;
  /** Called for "Open page"; without it the record's `href` opens. */
  onOpenPage?: (summary: RecordSummary) => void;
  /** Your own record types by name, such as `invoice`: a label, and optionally a context label and an icon. Every record surface inside reads them. An entry for a type the Kit knows replaces its name and icon. */
  recordTypes?: RecordTypes;
  /** Your own actions for the open record, by record; they follow "Ask Rev about this" and precede "Open page". */
  actions?: (summary: RecordSummary) => RecordAction[];
  /** Shows "Ask Rev about this" and is called when it is chosen. Older name for one entry in `actions`. */
  onAskRev?: (summary: RecordSummary) => void;
  /** Whether the current reader can use Rev. Older name for leaving the entry out of `actions`. */
  canAskRev?: boolean;
  /** Used when a workspace's editable drawer hands its place to a read-only record. */
  returnToWorkspace?: { title: string; onBack: () => void };
  /** Called for a related record in the panel. Return `true` after opening it in the app's own drawer; call `back` to restore this panel. */
  onOpenRelated?: (summary: RecordSummary, back: () => void) => boolean;
  /** Older name for `onOpenRelated`. */
  onOpenWorkspaceIssue?: (summary: RecordSummary, back: () => void) => boolean;
}

/** Supplies Kit record surfaces with app-owned loading and actions, and hosts one read-only peek. */
export function RecordProvider({ children, loadSummaries, loadDetail, onOpenPage, recordTypes, actions, onAskRev, canAskRev = true, returnToWorkspace, onOpenRelated, onOpenWorkspaceIssue }: RecordProviderProps) {
  const [summaries, setSummaries] = useState<ReadonlyMap<string, RecordResult>>(() => new Map());
  const [current, setCurrent] = useState<RecordSummary | null>(null);
  const load = useCallback(async (refs: RecordRef[]) => {
    const results = await loadSummaries(refs);
    setSummaries((previous) => {
      const next = new Map(previous);
      refs.forEach((ref, index) => next.set(recordKey(ref), results[index] ?? { status: "error" }));
      return next;
    });
    return results;
  }, [loadSummaries]);
  const value = useMemo<RecordContextValue>(() => ({ loadSummaries, loadDetail, onOpenPage, recordTypes, actions, onAskRev, canAskRev, returnToWorkspace, onOpenRelated, onOpenWorkspaceIssue, openRecord: setCurrent, closeRecord: () => setCurrent(null), current, summaries, load }), [loadSummaries, loadDetail, onOpenPage, recordTypes, actions, onAskRev, canAskRev, returnToWorkspace, onOpenRelated, onOpenWorkspaceIssue, current, summaries, load]);
  return <RecordContext.Provider value={value}>{children}<RecordPeek summary={current} onClose={() => setCurrent(null)} onOpenPage={onOpenPage} actions={actions} onAskRev={canAskRev ? onAskRev : undefined} loadDetail={loadDetail} returnToWorkspace={returnToWorkspace} onOpenRelated={onOpenRelated} onOpenWorkspaceIssue={onOpenWorkspaceIssue} /></RecordContext.Provider>;
}
