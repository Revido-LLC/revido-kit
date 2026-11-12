// @vitest-environment jsdom
import { StrictMode } from "react";
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useDraftSync } from "./use-draft-sync";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());
const tick = () => act(async () => { await vi.advanceTimersByTimeAsync(0); });

describe("useDraftSync", () => {
  it("survives StrictMode effect replay without duplicate transport calls", async () => {
    const load = vi.fn().mockResolvedValue({ value: "remote", version: 1 });
    const save = vi.fn().mockResolvedValue({ version: 2 });
    const { result, unmount } = renderHook(() => useDraftSync({ key: "one", load, save }), { wrapper: StrictMode });
    await tick(); expect(load).toHaveBeenCalledTimes(1);
    act(() => result.current.update("local"));
    await act(async () => { await result.current.flush(); });
    expect(save).toHaveBeenCalledTimes(1);
    expect(result.current.status).toBe("saved"); unmount();
  });

  it("keeps callbacks and ignored late completion bound to their original key", async () => {
    let finish!: (value: { value: string; version: number }) => void;
    const first = vi.fn(() => new Promise<{ value: string; version: number }>(resolve => { finish = resolve; }));
    const second = vi.fn().mockResolvedValue({ value: "two", version: 2 });
    const saveFirst = vi.fn().mockResolvedValue({ version: 3 });
    const saveSecond = vi.fn().mockResolvedValue({ version: 4 });
    const onLoadFirst = vi.fn(); const onLoadSecond = vi.fn();
    const { result, rerender, unmount } = renderHook(({ id }) => useDraftSync({ key: id, load: id === "one" ? first : second, save: id === "one" ? saveFirst : saveSecond, onLoad: id === "one" ? onLoadFirst : onLoadSecond }), { initialProps: { id: "one" } });
    await tick(); act(() => result.current.update("old local"));
    rerender({ id: "two" }); await tick();
    await act(async () => { finish({ value: "stale", version: 99 }); await Promise.resolve(); });
    expect(onLoadFirst).not.toHaveBeenCalled(); expect(onLoadSecond).toHaveBeenCalledWith("two", expect.anything());
    expect(result.current.version).toBe(2); expect(saveFirst).not.toHaveBeenCalled();
    act(() => result.current.update("new local"));
    await act(async () => { await result.current.flush(); });
    expect(saveSecond).toHaveBeenCalledWith("new local", expect.objectContaining({ key: "two", version: 2 })); unmount();
  });

  it("uses changed callbacks for the same key without reloading or losing pending edits", async () => {
    const load = vi.fn().mockResolvedValue(null); const first = vi.fn().mockResolvedValue(undefined); const second = vi.fn().mockResolvedValue(undefined);
    const { result, rerender, unmount } = renderHook(({ save }) => useDraftSync({ key: "one", load, save }), { initialProps: { save: first } });
    await tick(); act(() => result.current.update("local")); rerender({ save: second });
    await act(async () => { await result.current.flush(); });
    expect(load).toHaveBeenCalledTimes(1); expect(first).not.toHaveBeenCalled(); expect(second).toHaveBeenCalledTimes(1); unmount();
  });
});
