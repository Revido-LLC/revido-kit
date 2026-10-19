"use client";

import { useEffect, useRef } from "react";
import { isMacPlatform } from "./kbd";

export interface UseShortcutOptions {
  /** Turn the listener off, e.g. while another surface owns the keyboard. Default true. */
  enabled?: boolean;
  /** Call `preventDefault()` when the shortcut fires (stops the browser's own ⌘K / Ctrl+K). Default true. */
  preventDefault?: boolean;
  /** Fire while the key is held down (auto-repeat). Default false. */
  allowRepeat?: boolean;
  /** Fire a bare key (no ⌘/Ctrl/Alt) while typing in an input, textarea, select or contenteditable. Default false. */
  allowInInput?: boolean;
}

interface ParsedShortcut {
  key: string;
  mod: boolean;
  meta: boolean;
  ctrl: boolean;
  alt: boolean;
  shift: boolean;
}

const KEY_ALIASES: Record<string, string> = { esc: "escape", space: " ", plus: "+", up: "arrowup", down: "arrowdown", left: "arrowleft", right: "arrowright" };

/** `"mod+shift+k"` → modifiers + key. Same grammar as `formatShortcut`. */
export function parseShortcut(shortcut: string): ParsedShortcut {
  const parts = shortcut
    .split("+")
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean);
  const parsed: ParsedShortcut = { key: "", mod: false, meta: false, ctrl: false, alt: false, shift: false };
  for (const part of parts) {
    if (part === "mod") parsed.mod = true;
    else if (part === "cmd" || part === "meta") parsed.meta = true;
    else if (part === "ctrl" || part === "control") parsed.ctrl = true;
    else if (part === "alt" || part === "option") parsed.alt = true;
    else if (part === "shift") parsed.shift = true;
    else parsed.key = KEY_ALIASES[part] ?? part;
  }
  return parsed;
}

/** Does this keyboard event match the shortcut? `mod` is ⌘ on mac, Ctrl elsewhere (exact modifiers). */
export function matchesShortcut(event: KeyboardEvent, shortcut: string, mac = isMacPlatform()): boolean {
  const want = parseShortcut(shortcut);
  if (!want.key || event.key.toLowerCase() !== want.key) return false;
  const wantMeta = want.meta || (want.mod && mac);
  const wantCtrl = want.ctrl || (want.mod && !mac);
  // Symbol keys such as "?" need Shift on most layouts, so Shift only counts for
  // letters, digits and named keys unless the shortcut asks for it.
  const shiftFree = !want.shift && want.key.length === 1 && !/[a-z0-9]/.test(want.key);
  const shiftOk = shiftFree || event.shiftKey === want.shift;
  return event.metaKey === wantMeta && event.ctrlKey === wantCtrl && event.altKey === want.alt && shiftOk;
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || /^(input|textarea|select)$/i.test(target.tagName);
}

/**
 * Run `handler` when a keyboard shortcut is pressed anywhere on the page.
 * Use the same string for display (`<KbdGroup shortcut="mod+k" />`) and
 * binding: `mod` is ⌘ on mac and Ctrl elsewhere. Shortcuts with a modifier
 * work while typing; bare keys (`"c"`, `"?"`) do not unless `allowInInput`.
 *
 * ```tsx
 * useShortcut("mod+k", () => setOpen((o) => !o));
 * ```
 */
export function useShortcut(shortcut: string, handler: (event: KeyboardEvent) => void, options: UseShortcutOptions = {}) {
  const { enabled = true, preventDefault = true, allowRepeat = false, allowInInput = false } = options;
  const handlerRef = useRef(handler);
  useEffect(() => {
    handlerRef.current = handler;
  });

  useEffect(() => {
    if (!enabled) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing) return;
      if (event.repeat && !allowRepeat) return;
      if (!matchesShortcut(event, shortcut)) return;
      const hasModifier = event.metaKey || event.ctrlKey || event.altKey;
      if (!hasModifier && !allowInInput && isTypingTarget(event.target)) return;
      if (preventDefault) event.preventDefault();
      handlerRef.current(event);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [shortcut, enabled, preventDefault, allowRepeat, allowInInput]);
}
