"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import { createDraftSync, type DraftSyncOptions } from "../lib/draft-sync";

/**
 * Transport alongside any controlled editor; call update after immediate local setState.
 * Key changes abort old transport and create a fresh load fence. Callbacks stay current
 * without restarting transport, and late completions from an old key are ignored.
 */
export function useDraftSync<T, Version = unknown>(options: DraftSyncOptions<T, Version>) {
  // Each key keeps its own controller: old operations must never call a new
  // editor's transport between render and effect cleanup.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const controller = useMemo(() => createDraftSync<T, Version>(options), [options.key]);
  const state = useSyncExternalStore(controller.subscribe, controller.getSnapshot, controller.getSnapshot);
  useEffect(() => { controller.configure(options); }, [controller, options]);
  useEffect(() => { controller.start(); return controller.stop; }, [controller]);
  return { ...controller, ...state };
}
