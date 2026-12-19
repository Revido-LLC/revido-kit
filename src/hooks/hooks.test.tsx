// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useControllableState } from "./use-controllable-state";
import { useDebouncedState } from "./use-debounced-state";
import { useDisclosure } from "./use-disclosure";

afterEach(cleanup);

describe("useControllableState", () => {
  it("manages its own state when uncontrolled", () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useControllableState({ defaultValue: 1, onChange }));

    expect(result.current[0]).toBe(1);
    act(() => result.current[1](2));
    expect(result.current[0]).toBe(2);
    expect(onChange).toHaveBeenLastCalledWith(2);

    act(() => result.current[1]((prev) => prev + 1));
    expect(result.current[0]).toBe(3);
    expect(onChange).toHaveBeenLastCalledWith(3);
  });

  it("defers to the value prop when controlled", () => {
    const onChange = vi.fn();
    const { result, rerender } = renderHook(
      ({ value }: { value: number }) => useControllableState({ value, defaultValue: 0, onChange }),
      { initialProps: { value: 5 } },
    );

    expect(result.current[0]).toBe(5);
    act(() => result.current[1](6));
    expect(result.current[0]).toBe(5);
    expect(onChange).toHaveBeenCalledWith(6);

    act(() => result.current[1]((prev) => prev + 1));
    expect(onChange).toHaveBeenLastCalledWith(6);

    rerender({ value: 7 });
    expect(result.current[0]).toBe(7);
  });

  it("uses the latest onChange without stale closures", () => {
    const first = vi.fn();
    const second = vi.fn();
    const { result, rerender } = renderHook(
      ({ onChange }: { onChange: (value: number) => void }) =>
        useControllableState({ defaultValue: 0, onChange }),
      { initialProps: { onChange: first } },
    );

    rerender({ onChange: second });
    act(() => result.current[1](1));
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith(1);
  });
});

describe("useDisclosure", () => {
  it("opens, closes and toggles uncontrolled state", () => {
    const { result } = renderHook(() => useDisclosure());
    expect(result.current.isOpen).toBe(false);

    act(() => result.current.onOpen());
    expect(result.current.isOpen).toBe(true);

    act(() => result.current.onToggle());
    expect(result.current.isOpen).toBe(false);

    act(() => result.current.onClose());
    expect(result.current.isOpen).toBe(false);

    act(() => result.current.setOpen(true));
    expect(result.current.isOpen).toBe(true);
  });

  it("honors defaultOpen", () => {
    const { result } = renderHook(() => useDisclosure({ defaultOpen: true }));
    expect(result.current.isOpen).toBe(true);
  });

  it("reports changes and follows the controlled isOpen prop", () => {
    const onOpenChange = vi.fn();
    const { result, rerender } = renderHook(
      ({ isOpen }: { isOpen: boolean }) => useDisclosure({ isOpen, onOpenChange }),
      { initialProps: { isOpen: false } },
    );

    act(() => result.current.onToggle());
    expect(result.current.isOpen).toBe(false);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);

    rerender({ isOpen: true });
    expect(result.current.isOpen).toBe(true);
    act(() => result.current.onToggle());
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });
});

describe("useDebouncedState", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("applies only the last value after the delay", () => {
    const { result } = renderHook(() => useDebouncedState("a", 100));
    act(() => result.current[1]("b"));
    act(() => result.current[1]("c"));
    expect(result.current[0]).toBe("a");

    act(() => vi.advanceTimersByTime(99));
    expect(result.current[0]).toBe("a");
    act(() => vi.advanceTimersByTime(1));
    expect(result.current[0]).toBe("c");
  });

  it("fires the leading edge again after the cooldown even without a second call", () => {
    const { result } = renderHook(() => useDebouncedState(0, 100, { leading: true }));
    act(() => result.current[1](1));
    expect(result.current[0]).toBe(1);

    // No second call arrives: the cooldown must still reset the leading edge.
    act(() => vi.advanceTimersByTime(100));
    act(() => result.current[1](2));
    expect(result.current[0]).toBe(2);
  });

  it("trails calls made inside the leading window", () => {
    const { result } = renderHook(() => useDebouncedState(0, 100, { leading: true }));
    act(() => result.current[1](1));
    expect(result.current[0]).toBe(1);

    act(() => result.current[1](2));
    expect(result.current[0]).toBe(1);
    act(() => vi.advanceTimersByTime(100));
    expect(result.current[0]).toBe(2);
  });

  it("cancel drops the pending value and flush applies it immediately", () => {
    const { result } = renderHook(() => useDebouncedState(0, 100));

    act(() => result.current[1](1));
    act(() => result.current[2].cancel());
    act(() => vi.advanceTimersByTime(200));
    expect(result.current[0]).toBe(0);

    act(() => result.current[1](2));
    act(() => result.current[2].flush());
    expect(result.current[0]).toBe(2);
    act(() => vi.advanceTimersByTime(200));
    expect(result.current[0]).toBe(2);
  });

  it("resets the leading cooldown on cancel", () => {
    const { result } = renderHook(() => useDebouncedState(0, 100, { leading: true }));
    act(() => result.current[1](1));
    act(() => result.current[2].cancel());
    act(() => result.current[1](2));
    expect(result.current[0]).toBe(2);
  });

  it("clears its timers on unmount", () => {
    const { result, unmount } = renderHook(() => useDebouncedState(0, 100, { leading: true }));
    act(() => result.current[1](1)); // leading call leaves a cooldown timer
    act(() => result.current[1](2)); // and a trailing timer
    expect(vi.getTimerCount()).toBeGreaterThan(0);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
