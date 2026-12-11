// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useClipboard } from "./use-clipboard";

describe("useClipboard", () => {
  const originalClipboard = navigator.clipboard;
  const originalExecCommand = document.execCommand;
  const originalIsSecureContext = window.isSecureContext;

  beforeEach(() => {
    vi.useFakeTimers();
    Object.defineProperty(window, "isSecureContext", { configurable: true, value: true });
  });

  afterEach(() => {
    vi.useRealTimers();
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: originalClipboard });
    Object.defineProperty(document, "execCommand", { configurable: true, value: originalExecCommand });
    Object.defineProperty(window, "isSecureContext", { configurable: true, value: originalIsSecureContext });
  });

  it("copies via navigator.clipboard and resets copied state after timeoutMs", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });

    const { result } = renderHook(() => useClipboard({ timeoutMs: 1500 }));
    expect(result.current.copied).toBe(false);

    let ok = false;
    await act(async () => {
      ok = await result.current.copy("https://hooks.revido.co/abc", "webhook");
    });

    expect(ok).toBe(true);
    expect(writeText).toHaveBeenCalledWith("https://hooks.revido.co/abc");
    expect(result.current.copied).toBe("webhook");

    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(result.current.copied).toBe(false);
  });

  it("falls back to execCommand when navigator.clipboard.writeText rejects", async () => {
    const writeText = vi.fn().mockRejectedValue(new Error("denied"));
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    const execCommand = vi.fn().mockReturnValueOnce(true).mockReturnValueOnce(false);
    Object.defineProperty(document, "execCommand", { configurable: true, value: execCommand });

    const { result } = renderHook(() => useClipboard());

    let first = false;
    await act(async () => {
      first = await result.current.copy("secret-1");
    });
    expect(first).toBe(true);
    expect(execCommand).toHaveBeenCalledWith("copy");
    expect(result.current.copied).toBe(true);

    let second = true;
    await act(async () => {
      second = await result.current.copy("secret-2");
    });
    expect(second).toBe(false);
  });

  it("clears its reset timer on unmount", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    const clearTimeoutSpy = vi.spyOn(globalThis, "clearTimeout");

    const { result, unmount } = renderHook(() => useClipboard({ timeoutMs: 2000 }));
    await act(async () => {
      await result.current.copy("token-1");
    });
    unmount();

    expect(clearTimeoutSpy).toHaveBeenCalled();
    clearTimeoutSpy.mockRestore();
  });
});
