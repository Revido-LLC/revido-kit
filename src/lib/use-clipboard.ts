"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface UseClipboardOptions {
  /** Milliseconds before `copied` resets to `false`. @default 2000 */
  timeoutMs?: number;
}

export interface UseClipboardReturn {
  /** `true` (or the caller-supplied `id`) while within the reset window, otherwise `false`. */
  copied: boolean | string;
  /** Copies `text` to the clipboard, falling back to a hidden textarea when `navigator.clipboard` is unavailable or rejects. */
  copy: (text: string, id?: string) => Promise<boolean>;
}

function fallbackCopy(text: string): boolean {
  if (typeof document === "undefined" || !document.body) return false;
  const textArea = document.createElement("textarea");
  textArea.value = text;
  textArea.setAttribute("readonly", "");
  textArea.style.position = "fixed";
  textArea.style.opacity = "0";
  document.body.appendChild(textArea);
  textArea.select();
  try {
    return typeof document.execCommand === "function" ? document.execCommand("copy") : false;
  } catch {
    return false;
  } finally {
    textArea.remove();
  }
}

/**
 * Copy plain text to the clipboard with an optional timed `copied` indicator
 * and a DOM `execCommand("copy")` fallback when Clipboard API is unavailable.
 */
export function useClipboard({ timeoutMs = 2000 }: UseClipboardOptions = {}): UseClipboardReturn {
  const [copied, setCopied] = useState<boolean | string>(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimer, [clearTimer]);

  const scheduleReset = useCallback(
    (id?: string) => {
      clearTimer();
      setCopied(id ?? true);
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        setCopied(false);
      }, timeoutMs);
    },
    [clearTimer, timeoutMs],
  );

  const copy = useCallback(
    async (text: string, id?: string): Promise<boolean> => {
      if (typeof navigator !== "undefined" && navigator.clipboard && typeof window !== "undefined" && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(text);
          scheduleReset(id);
          return true;
        } catch {
          const ok = fallbackCopy(text);
          if (ok) scheduleReset(id);
          return ok;
        }
      }
      const ok = fallbackCopy(text);
      if (ok) scheduleReset(id);
      return ok;
    },
    [scheduleReset],
  );

  return { copied, copy };
}
