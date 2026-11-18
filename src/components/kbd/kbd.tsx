"use client";

import { useSyncExternalStore, type ComponentProps } from "react";
import { createKitMessageFormatter, type KitMessageFormatter, type KitMessageKey, type KitMessages } from "../../lib/messages";
import { useKitMessages } from "../../providers/kit-messages";
import { cn } from "../../lib/cn";

/** True on macOS / iOS. Always false on the server. */
export function isMacPlatform(): boolean {
  if (typeof navigator === "undefined") return false;
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
  const platform = nav.userAgentData?.platform || nav.platform || nav.userAgent;
  return /mac|iphone|ipad|ipod/i.test(platform);
}

const noop = () => () => {};

/**
 * `isMacPlatform()` as a hook that is hydration-safe: the server and the
 * first client render say "not mac", then it switches after hydration.
 */
export function useIsMac(): boolean {
  return useSyncExternalStore(noop, isMacPlatform, () => false);
}

const MAC: Record<string, string> = {
  mod: "⌘",
  cmd: "⌘",
  meta: "⌘",
  ctrl: "⌃",
  control: "⌃",
  alt: "⌥",
  option: "⌥",
  shift: "⇧",
  enter: "↵",
  return: "↵",
  backspace: "⌫",
  delete: "⌦",
  tab: "⇥",
  esc: "Esc",
  escape: "Esc",
};

const OTHER: Record<string, string> = {
  mod: "Ctrl",
  cmd: "Ctrl",
  meta: "Win",
  ctrl: "Ctrl",
  control: "Ctrl",
  alt: "Alt",
  option: "Alt",
  shift: "Shift",
  enter: "Enter",
  return: "Enter",
  backspace: "Backspace",
  delete: "Del",
  tab: "Tab",
  esc: "Esc",
  escape: "Esc",
};

const SHARED: Record<string, string> = {
  space: "Space",
  up: "↑",
  arrowup: "↑",
  down: "↓",
  arrowdown: "↓",
  left: "←",
  arrowleft: "←",
  right: "→",
  arrowright: "→",
  plus: "+",
};

export interface ShortcutOptions {
  /** Force the platform. Defaults to detecting it (non-mac on the server). */
  mac?: boolean;
  /** Translations for named keys such as Space and Enter; glyphs remain platform specific. */
  messages?: KitMessages;
}

/**
 * Split a shortcut like `"mod+shift+k"` into display keys for the platform:
 * mac `["⌘", "⇧", "K"]`, others `["Ctrl", "Shift", "K"]`.
 */
export function shortcutKeys(shortcut: string, { mac = isMacPlatform(), messages }: ShortcutOptions = {}): string[] {
  return translatedShortcutKeys(shortcut, mac, createKitMessageFormatter(messages));
}

function translatedShortcutKeys(shortcut: string, mac: boolean, t: KitMessageFormatter): string[] {
  const names = mac ? MAC : OTHER;
  return shortcut
    .split("+")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const key = part.toLowerCase();
      const known = names[key] ?? SHARED[key];
      // Only the named keys in our platform maps are catalog messages; app-defined keys stay literal.
      if (known) return /^[A-Za-z]+$/.test(known) ? t(known as KitMessageKey) : known;
      return part.length === 1 ? part.toUpperCase() : part[0]!.toUpperCase() + part.slice(1);
    });
}

/**
 * Format a shortcut for display: `formatShortcut("mod+k")` → `"⌘K"` on mac,
 * `"Ctrl+K"` elsewhere. Use the `mod` key for ⌘ on mac / Ctrl elsewhere.
 */
export function formatShortcut(shortcut: string, options: ShortcutOptions = {}): string {
  const mac = options.mac ?? isMacPlatform();
  return shortcutKeys(shortcut, { mac, messages: options.messages }).join(mac ? "" : "+");
}

/**
 * A single keycap (`<kbd>`): 11px medium text on a sunken, bordered chip.
 *
 * Use in tooltips, menus and help to show a key. For a whole shortcut use
 * KbdGroup with `shortcut="mod+k"` (platform-aware). Not for code — use
 * `<code>`.
 */
export function Kbd({ className, ...props }: ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-sm border border-border bg-background-sunken px-1 py-px",
        "font-sans text-2xs font-medium text-foreground-secondary select-none",
        "[&_svg:not([class*='size-'])]:size-(--size-step-3)",
        className,
      )}
      {...props}
    />
  );
}

export interface KbdGroupProps extends ComponentProps<"span"> {
  /** Render this shortcut as one keycap per key, e.g. `"mod+shift+p"`. Children are used otherwise. */
  shortcut?: string;
}

/**
 * A row of keycaps for a shortcut. Pass `shortcut` for platform-aware keys
 * (⌘ on mac, Ctrl elsewhere — hydration-safe), or Kbd children.
 */
export function KbdGroup({ shortcut, className, children, ...props }: KbdGroupProps) {
  const t = useKitMessages();
  const mac = useIsMac();
  return (
    <span
      data-slot="kbd-group"
      className={cn("inline-flex items-center gap-0.5", className)}
      {...props}
    >
      {shortcut ? translatedShortcutKeys(shortcut, mac, t).map((key, i) => <Kbd key={i}>{key}</Kbd>) : children}
    </span>
  );
}
