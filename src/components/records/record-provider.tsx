"use client";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { RecordDetailResult, RecordRef, RecordResult, RecordSummary } from "./types";
import { recordKey } from "./types";
import { RecordPeek } from "./record-peek";

export interface RecordProviderProps {
  /** The part of the app that shows records. */
  children: ReactNode;
  /** Loads the summaries of the records on screen, in one batch. */
  loadSummaries: (refs: RecordRef[]) => Promise<RecordResult[]>;
  /** Loads the detail of a record when its preview opens. */
  loadDetail: (ref: RecordRef) => Promise<RecordDetailResult>;
  /** Called for "Open page"; without it the record's `href` opens. */
  onOpenPage?: (summary: RecordSummary) => void;
  /** Shows "Ask Rev about this" and is called when it is chosen. */
  onAskRev?: (summary: RecordSummary) => void;
  /** Whether the current reader can use Rev; controls the panel action. */
  canAskRev?: boolean;
  /** Used when a workspace's editable drawer hands its place to a read-only record. */
  returnToWorkspace?: { title: string; onBack: () => void };
  /** Return true after the host opens an editable same-project issue; call back to restore this peek. */
  onOpenWorkspaceIssue?: (summary: RecordSummary, back: () => void) => boolean;
}
export interface RecordContextValue extends Omit<RecordProviderProps, "children"> {
  openRecord: (summary: RecordSummary) => void;
  closeRecord: () => void;
  current: RecordSummary | null;
  summaries: ReadonlyMap<string, RecordResult>;
  load: (refs: RecordRef[]) => Promise<RecordResult[]>;
}
const RecordContext = createContext<RecordContextValue | null>(null);
/** Access the provider's loaders and panel navigation from a record surface. */
export function useRecordProvider(): RecordContextValue | null { return useContext(RecordContext); }

/** Supplies Kit record surfaces with app-owned loading and actions, and hosts one read-only peek. */
export function RecordProvider({ children, loadSummaries, loadDetail, onOpenPage, onAskRev, canAskRev = true, returnToWorkspace, onOpenWorkspaceIssue }: RecordProviderProps) {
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
  const value = useMemo<RecordContextValue>(() => ({ loadSummaries, loadDetail, onOpenPage, onAskRev, canAskRev, returnToWorkspace, onOpenWorkspaceIssue, openRecord: setCurrent, closeRecord: () => setCurrent(null), current, summaries, load }), [loadSummaries, loadDetail, onOpenPage, onAskRev, canAskRev, returnToWorkspace, onOpenWorkspaceIssue, current, summaries, load]);
  return <RecordContext.Provider value={value}>{children}<RecordPeek summary={current} onClose={() => setCurrent(null)} onOpenPage={onOpenPage} onAskRev={canAskRev ? onAskRev : undefined} loadDetail={loadDetail} returnToWorkspace={returnToWorkspace} onOpenWorkspaceIssue={onOpenWorkspaceIssue} /></RecordContext.Provider>;
}
