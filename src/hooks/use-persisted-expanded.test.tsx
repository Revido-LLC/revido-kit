// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { usePersistedExpanded } from "./use-persisted-expanded";

afterEach(() => { cleanup(); localStorage.clear(); vi.restoreAllMocks(); });

const setup = (options: Partial<Parameters<typeof usePersistedExpanded>[0]> = {}) =>
  renderHook(() => usePersistedExpanded({ storageKey: "kit:test:a", defaultExpanded: false, isExpanded: undefined, onExpandedChange: undefined, ...options }));

describe("usePersistedExpanded", () => {
  it("remembers the choice for the next visit", () => {
    const onExpandedChange = vi.fn();
    const first = setup({ onExpandedChange });
    expect(first.result.current[0]).toBe(false);
    act(() => first.result.current[1](true));
    expect(first.result.current[0]).toBe(true);
    expect(onExpandedChange).toHaveBeenCalledExactlyOnceWith(true);
    expect(localStorage.getItem("kit:test:a")).toBe("true");
    expect(setup().result.current[0]).toBe(true);
  });

  it("prefers the stored choice to the default, and stores nothing without a key", () => {
    localStorage.setItem("kit:test:a", "false");
    expect(setup({ defaultExpanded: true }).result.current[0]).toBe(false);
    const loose = setup({ storageKey: undefined, defaultExpanded: true });
    act(() => loose.result.current[1](false));
    expect(loose.result.current[0]).toBe(false);
    expect(localStorage).toHaveLength(1);
  });

  it("leaves a controlled state to the app", () => {
    const { result } = setup({ isExpanded: false });
    act(() => result.current[1](true));
    expect(result.current[0]).toBe(false);
  });

  it("still works where storage is denied", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("denied"); });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("denied"); });
    const { result } = setup();
    act(() => result.current[1](true));
    expect(result.current[0]).toBe(true);
  });
});
