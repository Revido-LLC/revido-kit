const resizeEvent = "kit-editor-composer-height";
/** External browser preference with a deterministic server snapshot for hydration. */
export function composerHeightStore(
  storageKey: string | undefined,
  min: number,
  max: number
) {
  let height = min;
  const listeners = new Set<() => void>();
  const clamp = (value: number) => Math.min(max, Math.max(min, value));
  const getSnapshot = () => {
    if (storageKey && typeof window !== "undefined") {
      try {
        const stored = window.localStorage.getItem(storageKey);
        if (stored !== null && Number.isFinite(Number(stored)))
          return clamp(Number(stored));
      } catch {
        /* Resizing still works when browser storage is disabled. */
      }
    }
    return height;
  };
  return {
    getSnapshot,
    getServerSnapshot: () => min,
    subscribe: (notify: () => void) => {
      listeners.add(notify);
      if (typeof window !== "undefined") {
        window.addEventListener("storage", notify);
        window.addEventListener(resizeEvent, notify);
      }
      return () => {
        listeners.delete(notify);
        if (typeof window !== "undefined") {
          window.removeEventListener("storage", notify);
          window.removeEventListener(resizeEvent, notify);
        }
      };
    },
    resize: (value: number) => {
      height = clamp(value);
      if (storageKey && typeof window !== "undefined") {
        try {
          window.localStorage.setItem(storageKey, String(height));
          window.dispatchEvent(new window.Event(resizeEvent));
        } catch {
          /* Persistence is optional. */
        }
      }
      for (const notify of listeners) notify();
    },
  };
}
