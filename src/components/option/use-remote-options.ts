"use client";

import { useEffect, useState } from "react";
import { useKitMessages } from "../../providers/kit-messages";

/**
 * Options from the server for the text in a search input (MultiComboBox, RecipientField). A newer search, `isDisabled`
 * and unmounting abort the one that runs, and its late answer is ignored. Pass a stable `load`: a new one searches again.
 * @internal
 */
export function useRemoteOptions<T>(load: ((query: string, signal: AbortSignal) => T[] | Promise<T[]>) | undefined, query: string, isDisabled = false) {
  const t = useKitMessages();
  const [results, setResults] = useState<T[]>([]);
  const [isPending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!load || isDisabled) return;
    const controller = new AbortController();
    setPending(true);
    setResults([]);
    setError(undefined);
    Promise.resolve().then(() => load(query, controller.signal)).then((next) => {
      if (!controller.signal.aborted) setResults(next);
    }, (reason: unknown) => {
      if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : t("Could not load options"));
    }).finally(() => { if (!controller.signal.aborted) setPending(false); });
    return () => controller.abort();
  }, [query, load, attempt, isDisabled]);
  return { results, isPending, error, retry: () => setAttempt((count) => count + 1) };
}
