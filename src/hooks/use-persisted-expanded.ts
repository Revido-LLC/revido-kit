"use client";

import { useState } from "react";

interface UsePersistedExpandedOptions {
  /** Key of the reader's choice in `localStorage`; without one nothing is stored. */
  storageKey: string | undefined;
  /** Used until the reader has made a choice. */
  defaultExpanded: boolean;
  /** Expanded state, when the app controls it. */
  isExpanded: boolean | undefined;
  onExpandedChange: ((expanded: boolean) => void) | undefined;
}

/**
 * Expanded state that a browser remembers. Storage is a convenience: where it is denied, as in private browsing, the
 * disclosure still works. The stored choice is read once, so give the component `key={storageKey}` when that can change.
 * @internal
 */
export function usePersistedExpanded({ storageKey, defaultExpanded, isExpanded, onExpandedChange }: UsePersistedExpandedOptions): readonly [boolean, (expanded: boolean) => void] {
  const [localExpanded, setLocalExpanded] = useState(() => {
    try {
      if (storageKey && typeof window !== "undefined") {
        const stored = window.localStorage.getItem(storageKey);
        if (stored !== null) return stored === "true";
      }
    } catch { /* Fall back to the default. */ }
    return defaultExpanded;
  });
  const setExpanded = (next: boolean) => {
    setLocalExpanded(next);
    onExpandedChange?.(next);
    try {
      if (storageKey && typeof window !== "undefined") window.localStorage.setItem(storageKey, String(next));
    } catch { /* The choice lasts until the page is left. */ }
  };
  return [isExpanded ?? localExpanded, setExpanded];
}
