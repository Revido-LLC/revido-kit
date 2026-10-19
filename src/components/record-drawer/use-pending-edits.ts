"use client";

import { createContext, useCallback, useRef } from "react";

export interface PendingEdits {
  register: (id: string, save: () => Promise<void>) => () => void;
  flush: () => Promise<boolean>;
}

/** Register dirty editors and save them before leaving a record. Failures stay registered for retry. */
export function usePendingEdits(): PendingEdits {
  const saves = useRef(new Map<string, () => Promise<void>>());
  const flushing = useRef<Promise<boolean> | null>(null);
  const register = useCallback((id: string, save: () => Promise<void>) => {
    saves.current.set(id, save);
    return () => { if (saves.current.get(id) === save) saves.current.delete(id); };
  }, []);
  const flush = useCallback(() => {
    if (flushing.current) return flushing.current;
    const work = (async () => {
      // Typing may register a newer draft while a network save is in flight.
      // Drain those revisions too before allowing navigation.
      while (saves.current.size > 0) {
        const results = await Promise.all([...saves.current].map(async ([id, save]) => {
          try {
            await save();
            if (saves.current.get(id) === save) saves.current.delete(id);
            return true;
          } catch { return false; }
        }));
        if (!results.every(Boolean)) return false;
      }
      return true;
    })();
    flushing.current = work;
    void work.finally(() => { flushing.current = null; });
    return work;
  }, []);
  return { register, flush };
}

export interface RecordEdits extends PendingEdits {
  /** Guard consumer-driven record swaps with the same save-before-leave flow. */
  requestLeave: (action: () => void) => Promise<void>;
  beginSubmission: () => () => void;
}

/** Internal coordination shared by record editors and CTA components. */
export const RecordEditsContext = createContext<RecordEdits | null>(null);
