"use client";

import { useKitMessages } from "../providers/kit-messages";
import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";
import type { MediaSrcResolver } from "./types";

type Kind = "image" | "video";
type Snapshot = { src: string | null; loading: boolean };
type Entry = {
  snapshot: Snapshot;
  listeners: Set<() => void>;
  controller?: AbortController;
  timer?: ReturnType<typeof setTimeout>;
  expires: number;
  resolved: boolean;
  retried: boolean;
};

// Display URLs may carry signatures; canonical media validation still refuses
// those credentials. Keep this DOM-only check independent of codec guards.
function isSafeDisplaySrc(value: unknown): value is string {
  if (typeof value !== "string" || !value || /[\u0000-\u0020\u007f\\]/.test(value) || value.startsWith("//")) return false;
  if (!/^[a-z][a-z\d+.-]*:/i.test(value)) return true;
  try {
    const url = new URL(value);
    return /^https?:\/\/[^/?#@]+([/?#]|$)/i.test(value) && Boolean(url.hostname) && !url.username && !url.password;
  } catch { return false; }
}

// JWT expiry is a scheduling hint, never authorization. Unknown signatures
// refresh conservatively; only the consumer's resolver can grant access.
function expiresAt(src: string): number {
  try {
    const token = new URL(src, "https://media.invalid").searchParams.get("token");
    const payload = token?.split(".")[1];
    if (payload && typeof atob !== "undefined") {
      const { exp } = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
      if (typeof exp === "number" && Number.isFinite(exp)) return exp * 1000 - 30_000;
    }
  } catch { /* Opaque URLs use the conservative refresh interval. */ }
  return Date.now() + 240_000;
}

/** Session-only display cache. Its contents never enter the editor schema. */
export class MediaSession {
  private entries = new Map<string, Entry>();
  constructor(private resolve?: MediaSrcResolver) {}

  private entry(src: string, kind: Kind): Entry {
    const key = `${kind}:${src}`;
    let entry = this.entries.get(key);
    if (!entry) {
      entry = { snapshot: { src: this.resolve ? null : src, loading: Boolean(this.resolve) }, listeners: new Set(), expires: Infinity, resolved: false, retried: false };
      this.entries.set(key, entry);
    }
    return entry;
  }

  snapshot(src: string, kind: Kind) { return this.entry(src, kind).snapshot; }
  private publish(entry: Entry, snapshot: Snapshot) {
    entry.snapshot = snapshot;
    entry.listeners.forEach((notify) => notify());
  }

  seed(src: string, kind: Kind, displaySrc?: string) {
    if (!displaySrc || !isSafeDisplaySrc(displaySrc)) return;
    const entry = this.entry(src, kind);
    entry.expires = expiresAt(displaySrc);
    this.publish(entry, { src: displaySrc, loading: false });
  }

  subscribe(src: string, kind: Kind, notify: () => void) {
    const entry = this.entry(src, kind);
    entry.listeners.add(notify);
    if (!entry.resolved || entry.expires <= Date.now()) this.load(src, kind, entry);
    else this.schedule(src, kind, entry);
    return () => {
      entry.listeners.delete(notify);
      if (!entry.listeners.size) {
        clearTimeout(entry.timer);
        entry.controller?.abort();
        entry.controller = undefined;
      }
    };
  }

  private schedule(src: string, kind: Kind, entry: Entry) {
    clearTimeout(entry.timer);
    if (!this.resolve || !entry.snapshot.src || !Number.isFinite(entry.expires) || !entry.listeners.size) return;
    entry.timer = setTimeout(() => {
      entry.retried = false;
      this.load(src, kind, entry);
    }, Math.max(1000, entry.expires - Date.now()));
  }

  private load(src: string, kind: Kind, entry: Entry) {
    if (!this.resolve || entry.controller) return;
    clearTimeout(entry.timer);
    const controller = new AbortController();
    entry.controller = controller;
    const preview = entry.expires > Date.now() ? entry.snapshot.src : null;
    this.publish(entry, { src: preview, loading: true });
    // Invoke immediately so synchronous resolvers and AbortSignal have the
    // same lifecycle as asynchronous storage lookups.
    let result: ReturnType<MediaSrcResolver>;
    try { result = this.resolve(src, { kind, signal: controller.signal }); }
    catch { result = null; }
    void Promise.resolve(result).catch(() => null).then((url) => {
      if (controller.signal.aborted || entry.controller !== controller) return;
      entry.controller = undefined;
      entry.resolved = true;
      const displaySrc = isSafeDisplaySrc(url) ? url : null;
      entry.expires = displaySrc && displaySrc !== src ? expiresAt(displaySrc) : Infinity;
      this.publish(entry, { src: displaySrc, loading: false });
      this.schedule(src, kind, entry);
    });
  }

  retry(src: string, kind: Kind) {
    const entry = this.entry(src, kind);
    entry.controller?.abort();
    entry.controller = undefined;
    clearTimeout(entry.timer);
    entry.expires = 0;
    this.publish(entry, { src: null, loading: Boolean(this.resolve && !entry.retried) });
    if (entry.retried || !this.resolve) return;
    entry.retried = true;
    this.load(src, kind, entry);
  }
}

const MediaContext = createContext<MediaSession | null>(null);
/** Pass the session through React portals used by TipTap's node views. */
export const MediaSessionProvider = MediaContext.Provider;

/** Inherit the app's session unless a surface explicitly overrides its resolver. */
export function useMediaSession(resolve?: MediaSrcResolver): MediaSession {
  const inherited = useContext(MediaContext);
  return useMemo(() => resolve || !inherited ? new MediaSession(resolve) : inherited, [resolve, inherited]);
}

/** Observe display state without ever writing a resolved source to the document. */
export function useMediaSrc(src: string, kind: Kind) {
  const session = useMediaSession();
  const subscribe = useCallback((notify: () => void) => session.subscribe(src, kind, notify), [session, src, kind]);
  const snapshot = useCallback(() => session.snapshot(src, kind), [session, src, kind]);
  const state = useSyncExternalStore(subscribe, snapshot, snapshot);
  return { ...state, onError: () => session.retry(src, kind) };
}

/** Neutral media state avoids asking the browser to load an unavailable URL. */
export function MediaPlaceholder({ kind, loading }: { kind: Kind; loading: boolean }) {
  const t = useKitMessages();
  return <span role="status" data-slot="editor-media-placeholder" className="inline-flex min-h-(--size-step-16) w-full items-center justify-center rounded-card bg-muted px-4 py-3 text-body text-foreground-tertiary">{loading ? (kind === "image" ? t("Loading image…") : t("Loading video…")) : (kind === "image" ? t("Image unavailable") : t("Video unavailable"))}</span>;
}
