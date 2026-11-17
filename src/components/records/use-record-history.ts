"use client";
import { useCallback, useState } from "react";
import { recordKey, type RecordSummary } from "./types";
export interface RecordHistory { current: RecordSummary | null; previous: RecordSummary | null; canBack: boolean; open: (summary: RecordSummary) => void; back: () => void; reset: (summary?: RecordSummary | null) => void; entries: readonly RecordSummary[] }
/** A single Back path for read-only record peeks. The eleventh record silently drops the oldest. */
export function useRecordHistory(initial: RecordSummary | null = null): RecordHistory {
  const [entries, setEntries] = useState<RecordSummary[]>(initial ? [initial] : []);
  const open = useCallback((summary: RecordSummary) => setEntries((old) => recordKey(old.at(-1) ?? { type: summary.type, id: "" }) === recordKey(summary) ? old : [...old, summary].slice(-10)), []);
  const back = useCallback(() => setEntries((old) => old.slice(0, -1)), []);
  const reset = useCallback((summary?: RecordSummary | null) => setEntries(summary ? [summary] : []), []);
  return { current: entries.at(-1) ?? null, previous: entries.at(-2) ?? null, canBack: entries.length > 1, open, back, reset, entries };
}
