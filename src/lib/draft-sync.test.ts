// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createDraftSync, isRetryableDraftError } from "./draft-sync";

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}
const tick = () => vi.advanceTimersByTimeAsync(0);
const failure = (status: number) => Object.assign(new Error(`HTTP ${status}`), { status });
const controllers: { stop(): void }[] = [];
function setup(overrides: Partial<Parameters<typeof createDraftSync<string, number>>[0]> = {}) {
  const load = vi.fn().mockResolvedValue({ value: "remote", version: 1 });
  const save = vi.fn().mockResolvedValue({ version: 2 });
  const controller = createDraftSync<string, number>({ key: "draft", load, save, ...overrides });
  controllers.push(controller);
  controller.start();
  return { controller, load, save };
}

beforeEach(() => { vi.useFakeTimers(); Object.defineProperty(navigator, "onLine", { configurable: true, value: true }); });
afterEach(() => { controllers.splice(0).forEach(controller => controller.stop()); vi.useRealTimers(); });

describe("createDraftSync", () => {
  it("fences writes until load succeeds and exposes late local edits to app reconciliation", async () => {
    const remote = deferred<{ value: string; version: number }>();
    const onLoad = vi.fn();
    const { controller, save } = setup({ load: () => remote.promise, onLoad });
    controller.update("typed immediately");
    await vi.advanceTimersByTimeAsync(5000);
    expect(save).not.toHaveBeenCalled();
    remote.resolve({ value: "remote", version: 4 });
    await tick();
    expect(onLoad).toHaveBeenCalledWith("remote", { dirty: true, currentValue: "typed immediately" });
    await vi.advanceTimersByTimeAsync(500);
    expect(save).toHaveBeenCalledWith("typed immediately", expect.objectContaining({ version: 4 }));
    expect(controller.getSnapshot()).toMatchObject({ status: "saved", version: 2, hasPendingChanges: false });
  });

  it("coalesces edits behind one save and carries its returned version into the next", async () => {
    const first = deferred<{ version: number }>();
    const save = vi.fn().mockReturnValueOnce(first.promise).mockResolvedValue({ version: 3 });
    const { controller } = setup({ save });
    await tick();
    controller.update("one");
    await vi.advanceTimersByTimeAsync(500);
    controller.update("two"); controller.update("latest");
    await vi.advanceTimersByTimeAsync(1000);
    expect(save).toHaveBeenCalledTimes(1);
    first.resolve({ version: 2 });
    await tick();
    await vi.advanceTimersByTimeAsync(500);
    expect(save).toHaveBeenCalledTimes(2);
    expect(save).toHaveBeenLastCalledWith("latest", expect.objectContaining({ version: 2 }));
  });

  it.each([new TypeError("network"), failure(429), failure(503)])("retries transient saves with exponential backoff without typing shortening it: %s", async error => {
    const save = vi.fn().mockRejectedValueOnce(error).mockRejectedValueOnce(error).mockResolvedValue({ version: 2 });
    const { controller } = setup({ save });
    await tick(); controller.update("one");
    await vi.advanceTimersByTimeAsync(500);
    expect(controller.getSnapshot().status).toBe("error");
    controller.update("latest");
    await vi.advanceTimersByTimeAsync(999); expect(save).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1); expect(save).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(1999); expect(save).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(1); expect(save).toHaveBeenCalledTimes(3);
    expect(save).toHaveBeenLastCalledWith("latest", expect.anything());
    expect(controller.getSnapshot().status).toBe("saved");
  });

  it("keeps edits while initial load fails and retries the load before writing", async () => {
    const load = vi.fn().mockRejectedValueOnce(failure(503)).mockResolvedValue({ value: "remote", version: 7 });
    const { controller, save } = setup({ load });
    await tick(); controller.update("local");
    await vi.advanceTimersByTimeAsync(999); expect(save).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(501);
    expect(load).toHaveBeenCalledTimes(2);
    expect(save).toHaveBeenCalledWith("local", expect.objectContaining({ version: 7 }));
  });

  it("pauses offline, retains typing and resumes on reconnect", async () => {
    const { controller, save } = setup(); await tick();
    Object.defineProperty(navigator, "onLine", { configurable: true, value: false });
    window.dispatchEvent(new Event("offline"));
    controller.update("offline typing");
    await vi.advanceTimersByTimeAsync(5000);
    expect(save).not.toHaveBeenCalled(); expect(controller.getSnapshot().status).toBe("offline");
    await expect(controller.flush()).rejects.toThrow("offline");
    Object.defineProperty(navigator, "onLine", { configurable: true, value: true });
    window.dispatchEvent(new Event("online")); await tick();
    expect(save).toHaveBeenCalledWith("offline typing", expect.anything());
  });

  it("starts offline without attempting load and reconnects", async () => {
    Object.defineProperty(navigator, "onLine", { configurable: true, value: false });
    const { controller, load } = setup(); controller.update("local"); await tick();
    expect(load).not.toHaveBeenCalled();
    Object.defineProperty(navigator, "onLine", { configurable: true, value: true });
    window.dispatchEvent(new Event("online")); await tick();
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("requires explicit retry for permanent errors, keeping the latest queued value", async () => {
    const save = vi.fn().mockRejectedValueOnce(failure(403)).mockResolvedValue({ version: 3 });
    const { controller } = setup({ save }); await tick(); controller.update("one");
    await vi.advanceTimersByTimeAsync(500); controller.update("latest");
    await vi.advanceTimersByTimeAsync(60_000); expect(save).toHaveBeenCalledTimes(1);
    controller.retry(); await tick();
    expect(save).toHaveBeenLastCalledWith("latest", expect.anything());
  });

  it("hands 409 to the app and supports asynchronous metadata-only recovery", async () => {
    const conflict = failure(409);
    const save = vi.fn().mockRejectedValueOnce(conflict).mockResolvedValue({ version: 9 });
    const { controller } = setup({ save, onConflict: async () => { await Promise.resolve(); controller.setVersion(8); controller.retry(); } });
    await tick(); controller.update("local"); await vi.advanceTimersByTimeAsync(500); await tick();
    expect(save).toHaveBeenCalledTimes(2);
    expect(save).toHaveBeenLastCalledWith("local", expect.objectContaining({ version: 8 }));
    expect(controller.getSnapshot().status).toBe("saved");
  });

  it("allows onLoad to pause divergent local content without losing it", async () => {
    const { controller, save } = setup({ onLoad: () => controller.pause(failure(409)) });
    controller.update("local"); await tick(); await vi.advanceTimersByTimeAsync(5000);
    expect(save).not.toHaveBeenCalled(); expect(controller.getSnapshot()).toMatchObject({ status: "conflict", hasPendingChanges: true });
    controller.setVersion(5); controller.update("merged"); controller.retry(); await tick();
    expect(save).toHaveBeenLastCalledWith("merged", expect.objectContaining({ version: 5 }));
  });

  it("flush waits for in-flight save and persists the latest edit before resolving", async () => {
    const first = deferred<{ version: number }>();
    const save = vi.fn().mockReturnValueOnce(first.promise).mockResolvedValue({ version: 3 });
    const { controller } = setup({ save }); await tick(); controller.update("first");
    await vi.advanceTimersByTimeAsync(500); controller.update("second");
    const done = vi.fn(); const flushed = controller.flush().then(done); await tick(); expect(done).not.toHaveBeenCalled();
    first.resolve({ version: 2 }); await flushed;
    expect(save).toHaveBeenCalledTimes(2); expect(done).toHaveBeenCalledTimes(1);
  });

  it("flush rejects save failure while retaining the queued draft for retry", async () => {
    const error = failure(503); const { controller } = setup({ save: vi.fn().mockRejectedValue(error) });
    await tick(); controller.update("local"); await expect(controller.flush()).rejects.toBe(error);
    expect(controller.getSnapshot().hasPendingChanges).toBe(true);
  });

  it("ignores completion after stop and aborts the transport", async () => {
    const remote = deferred<{ value: string; version: number }>();
    let signal: AbortSignal | undefined; const onLoad = vi.fn();
    const { controller } = setup({ load: context => { signal = context.signal; return remote.promise; }, onLoad });
    await tick(); controller.stop(); expect(signal?.aborted).toBe(true);
    remote.resolve({ value: "stale", version: 1 }); await tick(); expect(onLoad).not.toHaveBeenCalled();
  });

  it("discard cancels queued work and ignores in-flight completion", async () => {
    const result = deferred<{ version: number }>(); const save = vi.fn().mockReturnValue(result.promise);
    const { controller } = setup({ save }); await tick(); controller.update("sent"); await vi.advanceTimersByTimeAsync(500);
    controller.discard(); expect(controller.getSnapshot()).toMatchObject({ status: "saved", hasPendingChanges: false });
    result.resolve({ version: 99 }); await tick(); expect(controller.getSnapshot().version).toBe(1);
  });

  it("retains load-callback failures and retries reconciliation before saving", async () => {
    const onLoad = vi.fn().mockImplementationOnce(() => { throw new Error("merge failed"); });
    const { controller, save } = setup({ onLoad }); controller.update("local"); await tick();
    expect(controller.getSnapshot()).toMatchObject({ status: "error", hasPendingChanges: true });
    await expect(controller.flush()).rejects.toThrow("merge failed"); expect(save).not.toHaveBeenCalled();
    controller.retry(); await tick(); await controller.flush();
    expect(onLoad).toHaveBeenCalledTimes(2); expect(save).toHaveBeenCalledWith("local", expect.anything());
  });

  it("keeps a conflict paused when app recovery rejects, supplying the newest edit", async () => {
    const result = deferred<{ version: number }>();
    const onConflict = vi.fn().mockRejectedValue(new TypeError("recovery failed"));
    const { controller } = setup({ save: () => result.promise, onConflict });
    await tick(); controller.update("first"); await vi.advanceTimersByTimeAsync(500); controller.update("latest");
    result.reject(failure(409)); await tick();
    expect(onConflict).toHaveBeenCalledWith(expect.objectContaining({ status: 409 }), { value: "latest", version: 1 });
    expect(controller.getSnapshot()).toMatchObject({ status: "conflict", hasPendingChanges: true });
    await vi.advanceTimersByTimeAsync(60_000); expect(onConflict).toHaveBeenCalledTimes(1);
  });

  it("does not invoke a deferred conflict callback after the owner stops it", async () => {
    const onConflict = vi.fn(); const { controller } = setup({ save: vi.fn().mockRejectedValue(failure(409)), onConflict });
    await tick();
    controller.subscribe(() => { if (controller.getSnapshot().status === "conflict") controller.stop(); });
    controller.update("local"); await vi.advanceTimersByTimeAsync(500); expect(onConflict).not.toHaveBeenCalled();
  });

  it("retains an in-flight draft when its network failure arrives offline", async () => {
    const result = deferred<{ version: number }>();
    const save = vi.fn().mockReturnValueOnce(result.promise).mockResolvedValue({ version: 2 });
    const { controller } = setup({ save }); await tick(); controller.update("first"); await vi.advanceTimersByTimeAsync(500);
    Object.defineProperty(navigator, "onLine", { configurable: true, value: false }); window.dispatchEvent(new Event("offline"));
    controller.update("latest offline"); result.reject(new TypeError("network")); await tick();
    expect(controller.getSnapshot()).toMatchObject({ status: "offline", hasPendingChanges: true });
    await vi.advanceTimersByTimeAsync(60_000); expect(save).toHaveBeenCalledTimes(1);
    Object.defineProperty(navigator, "onLine", { configurable: true, value: true }); window.dispatchEvent(new Event("online")); await tick();
    expect(save).toHaveBeenLastCalledWith("latest offline", expect.objectContaining({ version: 1 }));
  });

  it("preserves an app-detected conflict across offline/reconnect without silently saving", async () => {
    const { controller, save } = setup(); await tick(); controller.update("local"); controller.pause();
    Object.defineProperty(navigator, "onLine", { configurable: true, value: false }); window.dispatchEvent(new Event("offline"));
    Object.defineProperty(navigator, "onLine", { configurable: true, value: true }); window.dispatchEvent(new Event("online")); await tick();
    expect(controller.getSnapshot().status).toBe("conflict"); expect(save).not.toHaveBeenCalled();
  });

  it("caps exponential retry delay and resets it after a successful save", async () => {
    const save = vi.fn().mockRejectedValueOnce(failure(503)).mockRejectedValueOnce(failure(503)).mockRejectedValueOnce(failure(503)).mockResolvedValueOnce({ version: 2 }).mockRejectedValueOnce(failure(503)).mockResolvedValue({ version: 3 });
    const { controller } = setup({ save, retryBaseMs: 100, retryMaxMs: 150 }); await tick(); controller.update("first");
    await vi.advanceTimersByTimeAsync(500); expect(save).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(100); expect(save).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(150); expect(save).toHaveBeenCalledTimes(3);
    await vi.advanceTimersByTimeAsync(150); expect(save).toHaveBeenCalledTimes(4);
    controller.update("second"); await vi.advanceTimersByTimeAsync(500); expect(save).toHaveBeenCalledTimes(5);
    await vi.advanceTimersByTimeAsync(100); expect(save).toHaveBeenCalledTimes(6);
  });

  it("clears an app pause without pending edits when explicitly retried", async () => {
    const { controller } = setup(); await tick(); controller.pause(); controller.retry(); await tick();
    expect(controller.getSnapshot().status).toBe("saved");
  });

  it("keeps one flight when a subscriber flushes synchronously on saving", async () => {
    const { controller, save } = setup(); await tick(); let flushed: Promise<void> | undefined;
    controller.subscribe(() => { if (controller.getSnapshot().status === "saving" && !flushed) { flushed = Promise.resolve(); flushed = controller.flush(); } });
    controller.update("local"); await flushed;
    expect(save).toHaveBeenCalledTimes(1); expect(controller.getSnapshot().status).toBe("saved");
  });
});

describe("isRetryableDraftError", () => {
  it("does not retry conflicts or validation failures", () => {
    expect(isRetryableDraftError(failure(409))).toBe(false);
    expect(isRetryableDraftError(failure(422))).toBe(false);
    expect(isRetryableDraftError(new Error("validation"))).toBe(false);
  });
});
