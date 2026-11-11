// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KitProvider } from "../../providers/kit-provider";
import { ChatBubble } from "./chat";
import { ChatThread } from "./chat-thread";

afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.useRealTimers(); });
function bubbles(ids: readonly string[], extra?: ReactNode) {
  return ids.map((id) => <ChatBubble key={id} messageId={id} sender="Jan" direction="in" time="17:57" text={`Message ${id}`}>{extra}</ChatBubble>);
}
function geometry(log: HTMLElement, values: { scrollHeight: number; clientHeight: number; scrollTop: number }) {
  Object.defineProperties(log, {
    scrollHeight: { configurable: true, value: values.scrollHeight },
    clientHeight: { configurable: true, value: values.clientHeight },
    scrollTop: { configurable: true, writable: true, value: values.scrollTop },
  });
}

describe("ChatThread", () => {
  it("names its scroll log and uses a separate polite live region", () => {
    render(<ChatThread messageIds={["a"]}>{bubbles(["a"])}</ChatThread>);
    expect(screen.getByRole("log", { name: "Chat messages" })).toHaveAttribute("aria-live", "off");
    expect(screen.getByRole("status")).toHaveAttribute("aria-live", "polite");
    expect(screen.getByRole("status")).toHaveTextContent("");
  });

  it("announces the first arrival after an initially empty mounted conversation", async () => {
    const { rerender } = render(<ChatThread messageIds={[]} />);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    rerender(<ChatThread messageIds={["a"]}>{bubbles(["a"])}</ChatThread>);
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("1 new message"));
  });

  it("does not announce history loaded into an initially empty conversation", () => {
    vi.useFakeTimers();
    const { rerender } = render(<ChatThread messageIds={[]} loadingOlder />);
    rerender(<ChatThread messageIds={["old"]}>{bubbles(["old"])}</ChatThread>);
    act(() => { vi.advanceTimersByTime(50); });
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    rerender(<ChatThread messageIds={["old", "new"]}>{bubbles(["old", "new"])}</ChatThread>);
    act(() => { vi.advanceTimersByTime(50); });
    expect(screen.getByRole("status")).toHaveTextContent("1 new message");
  });

  it("does not announce the initial history when its data and pending state settle together", async () => {
    vi.useFakeTimers();
    let resolveLoad: (() => void) | undefined;
    const onLoadOlder = vi.fn(() => new Promise<void>((resolve) => { resolveLoad = resolve; }));
    const { rerender } = render(<ChatThread messageIds={[]} hasOlder onLoadOlder={onLoadOlder} />);
    fireEvent.click(screen.getByRole("button", { name: "Load older messages" }));
    await act(async () => {
      rerender(<ChatThread messageIds={["old"]} hasOlder onLoadOlder={onLoadOlder}>{bubbles(["old"])}</ChatThread>);
      resolveLoad?.();
    });
    act(() => { vi.advanceTimersByTime(50); });
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("still announces a first live message after a history request returned empty", async () => {
    vi.useFakeTimers();
    const onLoadOlder = vi.fn().mockResolvedValue(undefined);
    const { rerender } = render(<ChatThread messageIds={[]} hasOlder onLoadOlder={onLoadOlder} />);
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Load older messages" })); });
    rerender(<ChatThread messageIds={["new"]}>{bubbles(["new"])}</ChatThread>);
    act(() => { vi.advanceTimersByTime(50); });
    expect(screen.getByRole("status")).toHaveTextContent("1 new message");
  });

  it("moves focus through messages with arrows and Home/End and stops at boundaries", () => {
    render(<ChatThread messageIds={["a", "b", "c"]}>{bubbles(["a", "b", "c"])}</ChatThread>);
    const [first, second, last] = screen.getAllByRole("article");
    act(() => first!.focus());
    fireEvent.keyDown(first!, { key: "ArrowDown" });
    expect(second).toHaveFocus();
    fireEvent.keyDown(second!, { key: "End" });
    expect(last).toHaveFocus();
    fireEvent.keyDown(last!, { key: "ArrowDown" });
    expect(last).toHaveFocus();
    fireEvent.keyDown(last!, { key: "ArrowUp" });
    expect(second).toHaveFocus();
    fireEvent.keyDown(second!, { key: "Home" });
    expect(first).toHaveFocus();
    fireEvent.keyDown(first!, { key: "ArrowUp" });
    expect(first).toHaveFocus();
  });

  it("does not steal navigation keys from interactive message content", () => {
    render(<ChatThread messageIds={["a", "b"]}>{bubbles(["a", "b"], <><button>Play</button><input aria-label="Transcript note" /><span role="textbox" tabIndex={0} contentEditable suppressContentEditableWarning>Draft</span></>)}</ChatThread>);
    for (const target of [screen.getAllByRole("button", { name: "Play" })[0]!, screen.getAllByRole("textbox", { name: "Transcript note" })[0]!, screen.getAllByRole("textbox", { name: "" })[0]!]) {
      act(() => target.focus());
      fireEvent.keyDown(target, { key: "End" });
      expect(target).toHaveFocus();
    }
  });

  it("loads older history through the consumer callback and exposes loading state", async () => {
    const onLoadOlder = vi.fn();
    const { rerender } = render(<ChatThread messageIds={["a"]} hasOlder onLoadOlder={onLoadOlder}>{bubbles(["a"])}</ChatThread>);
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Load older messages" })); });
    expect(onLoadOlder).toHaveBeenCalledOnce();
    rerender(<ChatThread messageIds={["a"]} hasOlder loadingOlder onLoadOlder={onLoadOlder}>{bubbles(["a"])}</ChatThread>);
    expect(screen.getByRole("button", { name: /Loading older messages/ })).toBeDisabled();
  });

  it("hides the history affordance when no older history exists", () => {
    render(<ChatThread messageIds={[]} onLoadOlder={vi.fn()} />);
    expect(screen.queryByRole("button", { name: "Load older messages" })).toBeNull();
    expect(screen.queryByRole("button", { name: /Jump to latest/ })).toBeNull();
  });

  it("shows retry after a history failure and invokes the loader again", async () => {
    const onLoadOlder = vi.fn().mockRejectedValueOnce(new Error("Offline")).mockResolvedValueOnce(undefined);
    render(<ChatThread messageIds={["a"]} hasOlder onLoadOlder={onLoadOlder}>{bubbles(["a"])}</ChatThread>);
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Load older messages" })); });
    const retry = screen.getByRole("button", { name: "Could not load older messages. Try again." });
    await act(async () => { fireEvent.click(retry); });
    expect(onLoadOlder).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("button", { name: "Load older messages" })).toBeEnabled();
  });

  it("does not request another history page while a load is still pending", async () => {
    let resolveLoad: (() => void) | undefined;
    const onLoadOlder = vi.fn(() => new Promise<void>((resolve) => { resolveLoad = resolve; }));
    render(<ChatThread messageIds={["a"]} hasOlder onLoadOlder={onLoadOlder}>{bubbles(["a"])}</ChatThread>);
    fireEvent.click(screen.getByRole("button", { name: "Load older messages" }));
    const loading = screen.getByRole("button", { name: /Loading older messages/ });
    expect(loading).toBeDisabled();
    fireEvent.click(loading);
    expect(onLoadOlder).toHaveBeenCalledOnce();
    await act(async () => { resolveLoad?.(); });
    expect(screen.getByRole("button", { name: "Load older messages" })).toBeEnabled();
  });

  it("keeps an empty conversation's initial history request pending until it settles", async () => {
    let resolveLoad: (() => void) | undefined;
    const onLoadOlder = vi.fn(() => new Promise<void>((resolve) => { resolveLoad = resolve; }));
    render(<ChatThread messageIds={[]} hasOlder onLoadOlder={onLoadOlder} />);
    fireEvent.click(screen.getByRole("button", { name: "Load older messages" }));
    expect(screen.getByRole("button", { name: /Loading older messages/ })).toBeDisabled();
    await act(async () => { resolveLoad?.(); });
    expect(screen.getByRole("button", { name: "Load older messages" })).toBeEnabled();
    expect(onLoadOlder).toHaveBeenCalledOnce();
  });

  it("re-announces successive equally sized arrival batches", async () => {
    const { rerender } = render(<ChatThread messageIds={["a"]}>{bubbles(["a"])}</ChatThread>);
    rerender(<ChatThread messageIds={["a", "b"]}>{bubbles(["a", "b"])}</ChatThread>);
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("1 new message"));
    rerender(<ChatThread messageIds={["a", "b", "c"]}>{bubbles(["a", "b", "c"])}</ChatThread>);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("1 new message"));
  });

  it("announces the total when several arrival batches land before the live-region delay", () => {
    vi.useFakeTimers();
    const { rerender } = render(<ChatThread messageIds={["a"]}>{bubbles(["a"])}</ChatThread>);
    rerender(<ChatThread messageIds={["a", "b"]}>{bubbles(["a", "b"])}</ChatThread>);
    rerender(<ChatThread messageIds={["a", "b", "c"]}>{bubbles(["a", "b", "c"])}</ChatThread>);
    act(() => { vi.advanceTimersByTime(50); });
    expect(screen.getByRole("status")).toHaveTextContent("2 new messages");
  });

  it("invalidates a previous conversation's pending loader and ignores its stale failure", async () => {
    let rejectA: ((reason: Error) => void) | undefined;
    let resolveB: (() => void) | undefined;
    const loadA = vi.fn(() => new Promise<void>((_resolve, reject) => { rejectA = reject; }));
    const loadB = vi.fn(() => new Promise<void>((resolve) => { resolveB = resolve; }));
    const { rerender } = render(<ChatThread messageIds={["a"]} hasOlder onLoadOlder={loadA}>{bubbles(["a"])}</ChatThread>);
    fireEvent.click(screen.getByRole("button", { name: "Load older messages" }));
    expect(screen.getByRole("button", { name: /Loading older messages/ })).toBeDisabled();
    rerender(<ChatThread messageIds={["b"]} hasOlder onLoadOlder={loadB}>{bubbles(["b"])}</ChatThread>);
    fireEvent.click(screen.getByRole("button", { name: "Load older messages" }));
    expect(loadB).toHaveBeenCalledOnce();
    await act(async () => { rejectA?.(new Error("Conversation A is offline")); });
    expect(screen.queryByRole("button", { name: "Could not load older messages. Try again." })).toBeNull();
    expect(screen.getByRole("button", { name: /Loading older messages/ })).toBeDisabled();
    await act(async () => { resolveB?.(); });
    expect(screen.getByRole("button", { name: "Load older messages" })).toBeEnabled();
  });

  it("stays pinned for appended arrivals when the reader was at the bottom", async () => {
    const { rerender } = render(<ChatThread messageIds={["a"]}>{bubbles(["a"])}</ChatThread>);
    const log = screen.getByRole("log");
    geometry(log, { scrollHeight: 1000, clientHeight: 400, scrollTop: 600 });
    fireEvent.scroll(log);
    Object.defineProperty(log, "scrollHeight", { configurable: true, value: 1200 });
    rerender(<ChatThread messageIds={["a", "b"]}>{bubbles(["a", "b"])}</ChatThread>);
    expect(log.scrollTop).toBeGreaterThanOrEqual(800);
    expect(screen.queryByRole("button", { name: /Jump to latest/ })).toBeNull();
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("1 new message"));
  });

  it("preserves a reader's position and counts arrivals until Jump to latest is pressed", () => {
    const { rerender } = render(<ChatThread messageIds={["a"]}>{bubbles(["a"])}</ChatThread>);
    const log = screen.getByRole("log");
    geometry(log, { scrollHeight: 1000, clientHeight: 400, scrollTop: 120 });
    fireEvent.scroll(log);
    Object.defineProperty(log, "scrollHeight", { configurable: true, value: 1200 });
    rerender(<ChatThread messageIds={["a", "b", "c"]}>{bubbles(["a", "b", "c"])}</ChatThread>);
    expect(log.scrollTop).toBe(120);
    const jump = screen.getByRole("button", { name: /Jump to latest/ });
    expect(jump).toHaveTextContent("2 new messages");
    fireEvent.click(jump);
    expect(log.scrollTop).toBeGreaterThanOrEqual(800);
    expect(screen.queryByRole("button", { name: /Jump to latest/ })).toBeNull();
  });

  it("preserves the visible anchor when older messages are prepended and does not announce history", () => {
    const { rerender } = render(<ChatThread messageIds={["b", "c"]}>{bubbles(["b", "c"])}</ChatThread>);
    const log = screen.getByRole("log");
    geometry(log, { scrollHeight: 1000, clientHeight: 400, scrollTop: 120 });
    fireEvent.scroll(log);
    Object.defineProperty(log, "scrollHeight", { configurable: true, value: 1350 });
    rerender(<ChatThread messageIds={["a", "b", "c"]}>{bubbles(["a", "b", "c"])}</ChatThread>);
    expect(log.scrollTop).toBe(470);
    expect(screen.getByRole("status")).toHaveTextContent("");
    expect(screen.getByRole("button", { name: /Jump to latest/ })).not.toHaveTextContent("1 new message");
  });

  it("clears the accumulated count when the reader scrolls back to the bottom", () => {
    const { rerender } = render(<ChatThread messageIds={["a"]}>{bubbles(["a"])}</ChatThread>);
    const log = screen.getByRole("log");
    geometry(log, { scrollHeight: 1000, clientHeight: 400, scrollTop: 0 });
    fireEvent.scroll(log);
    rerender(<ChatThread messageIds={["a", "b"]}>{bubbles(["a", "b"])}</ChatThread>);
    expect(screen.getByRole("button", { name: /Jump to latest/ })).toHaveTextContent("1 new message");
    log.scrollTop = 600;
    fireEvent.scroll(log);
    expect(screen.queryByRole("button", { name: /Jump to latest/ })).toBeNull();
  });

  it("resets unread state, announcements and scroll position when changing conversations", async () => {
    const { rerender } = render(<ChatThread messageIds={["a"]}>{bubbles(["a"])}</ChatThread>);
    const log = screen.getByRole("log");
    geometry(log, { scrollHeight: 1000, clientHeight: 400, scrollTop: 50 });
    fireEvent.scroll(log);
    rerender(<ChatThread messageIds={["a", "b"]}>{bubbles(["a", "b"])}</ChatThread>);
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("1 new message"));
    rerender(<ChatThread messageIds={["new-chat-a", "new-chat-b"]}>{bubbles(["new-chat-a", "new-chat-b"])}</ChatThread>);
    expect(log.scrollTop).toBe(600);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    expect(screen.queryByRole("button", { name: /Jump to latest/ })).toBeNull();
    expect(screen.getAllByRole("article").map((node) => node.tabIndex)).toEqual([0, -1]);
  });

  it("preserves the measured visible anchor when history and arrivals change together", () => {
    const { rerender } = render(<ChatThread messageIds={["b", "c"]}>{bubbles(["b", "c"])}</ChatThread>);
    const log = screen.getByRole("log");
    const anchor = screen.getAllByRole("article")[0]!;
    let anchorTop = 30;
    vi.spyOn(log, "getBoundingClientRect").mockImplementation(() => ({ top: 0, bottom: 400 } as DOMRect));
    vi.spyOn(anchor, "getBoundingClientRect").mockImplementation(() => ({ top: anchorTop, bottom: anchorTop + 70 } as DOMRect));
    geometry(log, { scrollHeight: 1000, clientHeight: 400, scrollTop: 120 });
    fireEvent.scroll(log);
    anchorTop = 130;
    Object.defineProperty(log, "scrollHeight", { configurable: true, value: 1500 });
    rerender(<ChatThread messageIds={["a", "b", "c", "d"]}>{bubbles(["a", "b", "c", "d"])}</ChatThread>);
    // Only 100px was inserted above the anchor; the other 400px arrived below it.
    expect(log.scrollTop).toBe(220);
    expect(screen.getByRole("button", { name: /Jump to latest/ })).toHaveTextContent("1 new message");
  });

  it("follows late media resizing when pinned and restores the anchor when reading history", () => {
    let onResize: (() => void) | undefined;
    const disconnect = vi.fn();
    vi.stubGlobal("ResizeObserver", class {
      constructor(callback: () => void) { onResize = callback; }
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = disconnect;
    });
    const { unmount } = render(<ChatThread messageIds={["a", "b"]}>{bubbles(["a", "b"])}</ChatThread>);
    const log = screen.getByRole("log");
    geometry(log, { scrollHeight: 1000, clientHeight: 400, scrollTop: 600 });
    fireEvent.scroll(log);
    Object.defineProperty(log, "scrollHeight", { configurable: true, value: 1300 });
    act(() => { onResize?.(); });
    expect(log.scrollTop).toBe(900);

    const anchor = screen.getAllByRole("article")[0]!;
    let anchorTop = 20;
    vi.spyOn(log, "getBoundingClientRect").mockImplementation(() => ({ top: 0, bottom: 400 } as DOMRect));
    vi.spyOn(anchor, "getBoundingClientRect").mockImplementation(() => ({ top: anchorTop, bottom: anchorTop + 70 } as DOMRect));
    log.scrollTop = 120;
    fireEvent.scroll(log);
    anchorTop = 100;
    Object.defineProperty(log, "scrollHeight", { configurable: true, value: 1500 });
    act(() => { onResize?.(); });
    expect(log.scrollTop).toBe(200);
    unmount();
    expect(disconnect).toHaveBeenCalled();
  });

  it("localizes loading, jump and announcement labels while retaining explicit log names", async () => {
    const renderThread = (ids: string[]) => <KitProvider motion={false} locale="nl-NL" messages={{
      "Chat messages": "Chatberichten", "Load older messages": "Oudere berichten laden", "Jump to latest": "Naar nieuwste",
      "1 new message": "1 nieuw bericht", "{count} new messages": "{count} nieuwe berichten",
    }}><ChatThread messageIds={ids} hasOlder onLoadOlder={vi.fn()} aria-label="Supportgesprek">{bubbles(ids)}</ChatThread></KitProvider>;
    const { rerender } = render(renderThread(["a"]));
    const log = screen.getByRole("log", { name: "Supportgesprek" });
    expect(screen.getByRole("button", { name: "Oudere berichten laden" })).toBeVisible();
    geometry(log, { scrollHeight: 1000, clientHeight: 400, scrollTop: 50 });
    fireEvent.scroll(log);
    rerender(renderThread(["a", "b"]));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("1 nieuw bericht"));
    expect(screen.getByRole("button", { name: /Naar nieuwste/ })).toHaveTextContent("1 nieuw bericht");
  });

  it("restores the visible anchor after shrinking media makes the browser clamp scrollTop", () => {
    let onResize: (() => void) | undefined;
    vi.stubGlobal("ResizeObserver", class {
      constructor(callback: () => void) { onResize = callback; }
      observe = vi.fn();
      disconnect = vi.fn();
    });
    render(<ChatThread messageIds={["a", "b"]}>{bubbles(["a", "b"])}</ChatThread>);
    const log = screen.getByRole("log");
    const anchor = screen.getAllByRole("article")[0]!;
    let anchorTop = 50;
    vi.spyOn(log, "getBoundingClientRect").mockImplementation(() => ({ top: 0, bottom: 400 } as DOMRect));
    vi.spyOn(anchor, "getBoundingClientRect").mockImplementation(() => ({ top: anchorTop, bottom: anchorTop + 100 } as DOMRect));
    geometry(log, { scrollHeight: 1100, clientHeight: 400, scrollTop: 600 });
    fireEvent.scroll(log);
    // Browser clamping happens before ResizeObserver delivers the layout change.
    geometry(log, { scrollHeight: 600, clientHeight: 400, scrollTop: 200 });
    anchorTop = -50;
    act(() => { onResize?.(); });
    expect(log.scrollTop).toBe(100);
  });
});
