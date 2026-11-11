/** Transport state only; the application always owns the editable value. */
export type DraftSyncStatus = "loading" | "saved" | "saving" | "offline" | "error" | "conflict";

export interface DraftSnapshot<T, Version = unknown> { value: T; version?: Version }
export interface DraftSyncContext<Version = unknown> { key: string; signal: AbortSignal; version: Version | undefined }
export interface DraftSyncOptions<T, Version = unknown> {
  key: string;
  load: (context: Omit<DraftSyncContext<Version>, "version">) => Promise<DraftSnapshot<T, Version> | null>;
  save: (value: T, context: DraftSyncContext<Version>) => Promise<{ version?: Version } | void>;
  /** Always runs after load, even if local edits arrived. Merge in the app, then call update. */
  onLoad?: (value: T | null, context: { dirty: boolean; currentValue: T | undefined }) => void;
  /** A 409 pauses transport. Adopt the app's merged version with setVersion, then retry. */
  onConflict?: (error: unknown, context: { value: T; version: Version | undefined }) => void | Promise<void>;
  debounceMs?: number;
  retryBaseMs?: number;
  retryMaxMs?: number;
  /** Override classification for a transport that does not expose HTTP status or TypeError. */
  shouldRetry?: (error: unknown) => boolean;
}

export interface DraftSyncState<Version = unknown> {
  status: DraftSyncStatus;
  error: unknown;
  version: Version | undefined;
  hasPendingChanges: boolean;
}

function httpStatus(error: unknown): number | undefined {
  if (typeof error !== "object" || error === null) return undefined;
  const value = error as { status?: unknown; statusCode?: unknown };
  const status = value.status ?? value.statusCode;
  return typeof status === "number" ? status : undefined;
}

/** Network fetch failures, rate limits and server failures are transient; 409 is app-owned. */
export function isRetryableDraftError(error: unknown): boolean {
  const status = httpStatus(error);
  return status === 429 || (status !== undefined && status >= 500 && status <= 599) || (status === undefined && error instanceof TypeError);
}

/**
 * Framework-independent draft transport. Call start/stop for its lifetime.
 * Initial load fences all writes until the server base is known. A failed load
 * never locks the editor: update retains the newest local value while retrying.
 * At most one operation runs, with intermediate edits coalesced into the latest.
 */
export function createDraftSync<T, Version = unknown>(configuration: DraftSyncOptions<T, Version>) {
  let options = configuration;
  let state: DraftSyncState<Version> = { status: "loading", error: undefined, version: undefined, hasPendingChanges: false };
  const listeners = new Set<() => void>();
  let active = false;
  let loaded = false;
  let paused = false;
  let pausedStatus: "error" | "conflict" = "error";
  let online = true;
  let pending: { value: T; revision: number } | undefined;
  let revision = 0;
  let attempt = 0;
  let generation = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let flight: Promise<void> | undefined;
  let abort: AbortController | undefined;
  const ms = (value: number | undefined, fallback: number) => Number.isFinite(value) ? Math.max(0, value!) : fallback;

  function publish(patch: Partial<DraftSyncState<Version>>) {
    state = { ...state, ...patch, hasPendingChanges: pending !== undefined };
    listeners.forEach(listener => listener());
  }
  function clearTimer() { if (timer !== undefined) clearTimeout(timer); timer = undefined; }
  function schedule(delay: number) {
    clearTimer();
    if (!active || paused || !online) return;
    timer = setTimeout(() => { timer = undefined; void run().catch(() => {}); }, delay);
  }
  function failure(error: unknown, value?: T) {
    if (!online) { publish({ status: "offline", error }); return; }
    if (httpStatus(error) === 409) {
      paused = true;
      pausedStatus = "conflict";
      publish({ status: "conflict", error });
      if (value !== undefined) {
        const failedGeneration = generation;
        // Recovery may be async. The app explicitly calls retry after adopting its base.
        void Promise.resolve().then(() => {
          if (active && failedGeneration === generation) return options.onConflict?.(error, { value, version: state.version });
        }).catch(() => {});
      }
      return;
    }
    publish({ status: "error", error });
    if ((options.shouldRetry ?? isRetryableDraftError)(error)) {
      const delay = Math.min(ms(options.retryMaxMs, 30_000), ms(options.retryBaseMs, 1_000) * 2 ** Math.min(attempt++, 30));
      schedule(delay);
    } else { paused = true; pausedStatus = "error"; }
  }
  function run(): Promise<void> {
    if (flight) return flight;
    if (!active) return Promise.reject(new Error("Draft sync is stopped"));
    if (!online) return Promise.reject(new Error("Draft sync is offline"));
    if (paused) return Promise.reject(state.error ?? new Error("Draft sync is paused"));
    if (loaded && !pending) return Promise.resolve();
    const operation = ++generation;
    const controller = new AbortController();
    abort = controller;
    const saving = loaded;
    const sent = pending;
    // Deferring starts ensures flight is assigned even for a synchronous transport throw.
    const task = Promise.resolve().then(async () => {
      if (!active || operation !== generation) return;
      if (!saving) {
        const result = await options.load({ key: options.key, signal: controller.signal });
        if (!active || operation !== generation) return;
        loaded = true;
        publish({ version: result?.version });
        try { options.onLoad?.(result?.value ?? null, { dirty: pending !== undefined, currentValue: pending?.value }); }
        catch (error) { loaded = false; throw error; }
      } else {
        const result = await options.save(sent!.value, { key: options.key, signal: controller.signal, version: state.version });
        if (!active || operation !== generation) return;
        if (pending?.revision === sent!.revision) pending = undefined;
        publish({ version: result && "version" in result ? result.version : state.version });
      }
      if (!active || operation !== generation) return;
      attempt = 0;
      if (!paused) publish({ status: online ? (pending ? "saving" : "saved") : "offline", error: undefined });
    }).catch(error => {
      if (!active || operation !== generation) return;
      failure(error, pending?.value ?? sent?.value);
      throw error;
    }).finally(() => {
      if (operation !== generation) return;
      flight = undefined;
      abort = undefined;
      if (!paused && online && pending && state.error === undefined) schedule(ms(options.debounceMs, 500));
    });
    flight = task;
    publish({ status: saving ? "saving" : "loading", error: undefined });
    return task;
  }
  function connectionChanged() {
    online = typeof navigator === "undefined" || navigator.onLine !== false;
    clearTimer();
    if (!online) publish({ status: "offline" });
    else if (paused) publish({ status: pausedStatus });
    else { publish({ status: !loaded ? "loading" : pending ? "saving" : "saved", error: undefined }); schedule(0); }
  }

  const controller = {
    /** Refresh callbacks/options for this key without resetting its pending transport. */
    configure(next: DraftSyncOptions<T, Version>) {
      if (next.key !== options.key) throw new Error("Draft sync configuration must retain its key");
      options = next;
    },
    getSnapshot: () => state,
    subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
    start() {
      if (active) return;
      active = true;
      online = typeof navigator === "undefined" || navigator.onLine !== false;
      if (typeof window !== "undefined") { window.addEventListener("online", connectionChanged); window.addEventListener("offline", connectionChanged); }
      if (online) void run().catch(() => {});
      else publish({ status: "offline" });
    },
    stop() {
      active = false;
      clearTimer();
      generation++;
      abort?.abort();
      abort = undefined;
      flight = undefined;
      if (typeof window !== "undefined") { window.removeEventListener("online", connectionChanged); window.removeEventListener("offline", connectionChanged); }
    },
    update(value: T) {
      pending = { value, revision: ++revision };
      publish({ status: !online ? "offline" : paused ? state.status : loaded ? "saving" : "loading" });
      // New typing must not shorten a failed operation's backoff.
      if (!flight && state.error === undefined) schedule(ms(options.debounceMs, 500));
    },
    /** Adopt a conflict resolution's base without touching queued or in-flight edits. */
    setVersion(version: Version | undefined) { publish({ version }); },
    /** Pause transport for app-detected divergence; optimistic editing continues. */
    pause(error?: unknown) { paused = true; pausedStatus = "conflict"; clearTimer(); publish({ status: "conflict", error }); },
    /** Drop pending work after the app confirms a clear/send, retaining the loaded base. */
    discard() {
      pending = undefined;
      clearTimer();
      if (loaded) { generation++; abort?.abort(); abort = undefined; flight = undefined; }
      paused = false;
      publish({ status: !online ? "offline" : loaded ? "saved" : "loading", error: undefined });
    },
    retry() {
      paused = false;
      attempt = 0;
      clearTimer();
      publish({ status: !online ? "offline" : !loaded ? "loading" : pending ? "saving" : "saved", error: undefined });
      if (flight) schedule(0); else void run().catch(() => {});
    },
    /** Resolve only once the latest queued value is persisted; reject on a failed operation. */
    async flush(): Promise<void> {
      clearTimer();
      do { await run(); clearTimer(); } while (active && (pending !== undefined || !loaded));
      if (!active) throw new Error("Draft sync is stopped");
      if (paused) throw state.error ?? new Error("Draft sync is paused");
    },
  };
  return controller;
}

export type DraftSyncController<T, Version = unknown> = ReturnType<typeof createDraftSync<T, Version>>;
