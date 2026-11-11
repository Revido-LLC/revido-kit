// @vitest-environment jsdom
import { createRef } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Conversation } from "./conversation";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function setScrollMetrics(log: HTMLElement, scrollHeight: number, clientHeight: number, scrollTop: number) {
  Object.defineProperty(log, "scrollHeight", { configurable: true, value: scrollHeight });
  Object.defineProperty(log, "clientHeight", { configurable: true, value: clientHeight });
  Object.defineProperty(log, "scrollTop", { configurable: true, writable: true, value: scrollTop });
}

describe("Conversation", () => {
  it("names the live message log by default and accepts a translated name", () => {
    const { rerender } = render(<Conversation><article>Hello</article></Conversation>);
    const log = screen.getByRole("log", { name: "Conversation" });
    expect(log).toHaveAttribute("aria-live", "polite");
    expect(log).toHaveAttribute("aria-relevant", "additions");
    expect(log).toHaveAttribute("aria-atomic", "false");
    expect(log).toHaveAttribute("tabindex", "0");
    expect(log).toContainElement(screen.getByText("Hello"));
    rerender(<Conversation aria-label="Biseda"><article>Hello</article></Conversation>);
    expect(screen.getByRole("log", { name: "Biseda" })).toBe(log);
    expect(screen.queryByRole("log", { name: "Conversation" })).toBeNull();
  });

  it("marks the log busy only while a reply is being produced", () => {
    const { rerender } = render(<Conversation>Message</Conversation>);
    expect(screen.getByRole("log")).toHaveAttribute("aria-busy", "false");
    rerender(<Conversation isBusy>Message</Conversation>);
    expect(screen.getByRole("log")).toHaveAttribute("aria-busy", "true");
  });

  it("switches between readable and full widths and default and compact spacing", () => {
    const { container, rerender } = render(<Conversation>Message</Conversation>);
    const content = container.querySelector('[data-slot="conversation-content"]');
    expect(content).toHaveClass("max-w-4xl", "gap-6");
    rerender(<Conversation width="full" density="compact">Message</Conversation>);
    expect(content).not.toHaveClass("max-w-4xl", "gap-6");
    expect(content).toHaveClass("gap-4");
  });

  it("offers a translated jump button after scrolling up and returns to the latest message", () => {
    const { rerender } = render(<Conversation>Message</Conversation>);
    const log = screen.getByRole("log");
    expect(screen.queryByRole("button", { name: "Jump to latest" })).toBeNull();
    setScrollMetrics(log, 1000, 200, 0);
    Object.defineProperty(log, "scrollTo", { configurable: true, value: undefined });
    fireEvent.scroll(log);
    expect(screen.getByRole("button", { name: "Jump to latest" })).toBeInTheDocument();
    rerender(<Conversation jumpToLatestLabel="Shko te fundi">Message</Conversation>);
    fireEvent.click(screen.getByRole("button", { name: "Shko te fundi" }));
    expect(log.scrollTop).toBe(1000);
    expect(screen.queryByRole("button", { name: "Shko te fundi" })).toBeNull();
  });

  it("follows new content while pinned to the bottom", () => {
    const { rerender } = render(<Conversation><article>First</article></Conversation>);
    const log = screen.getByRole("log");
    setScrollMetrics(log, 1000, 200, 800);
    fireEvent.scroll(log);
    Object.defineProperty(log, "scrollHeight", { configurable: true, value: 1200 });
    rerender(<Conversation><article>First</article><article>Second</article></Conversation>);
    expect(log.scrollTop).toBe(1200);
  });

  it("leaves the reader in place when new content arrives after scrolling up", () => {
    const { rerender } = render(<Conversation><article>First</article></Conversation>);
    const log = screen.getByRole("log");
    setScrollMetrics(log, 1000, 200, 0);
    fireEvent.scroll(log);
    Object.defineProperty(log, "scrollHeight", { configurable: true, value: 1200 });
    rerender(<Conversation><article>First</article><article>Second</article></Conversation>);
    expect(log.scrollTop).toBe(0);
    expect(screen.getByRole("button", { name: "Jump to latest" })).toBeInTheDocument();
  });

  it("follows resized content only while the reader remains pinned", () => {
    let onResize: ResizeObserverCallback = () => {};
    const disconnect = vi.fn();
    const observe = vi.fn();
    vi.stubGlobal("ResizeObserver", class {
      constructor(callback: ResizeObserverCallback) { onResize = callback; }
      observe = observe;
      disconnect = disconnect;
    });
    const { unmount } = render(<Conversation>Streaming reply</Conversation>);
    const log = screen.getByRole("log");
    setScrollMetrics(log, 1000, 200, 800);
    expect(observe).toHaveBeenCalledTimes(1);
    onResize([], {} as ResizeObserver);
    expect(log.scrollTop).toBe(1000);
    log.scrollTop = 0;
    fireEvent.scroll(log);
    Object.defineProperty(log, "scrollHeight", { configurable: true, value: 1200 });
    onResize([], {} as ResizeObserver);
    expect(log.scrollTop).toBe(0);
    unmount();
    expect(disconnect).toHaveBeenCalledTimes(1);
  });

  it("does not auto-scroll when stickToBottom is false", () => {
    const { rerender } = render(<Conversation stickToBottom={false}>First</Conversation>);
    const log = screen.getByRole("log");
    setScrollMetrics(log, 1000, 200, 0);
    rerender(<Conversation stickToBottom={false}>First and second</Conversation>);
    expect(log.scrollTop).toBe(0);
    fireEvent.scroll(log);
    expect(screen.getByRole("button", { name: "Jump to latest" })).toBeInTheDocument();
  });

  it("forwards the root ref and DOM props and separates log classes", () => {
    const ref = createRef<HTMLDivElement>();
    render(<Conversation ref={ref} className="custom-root" scrollClassName="custom-scroll" data-testid="thread">Message</Conversation>);
    const root = screen.getByTestId("thread");
    expect(ref.current).toBe(root);
    expect(root).toHaveAttribute("data-slot", "conversation");
    expect(root).toHaveClass("custom-root");
    expect(screen.getByRole("log")).toHaveClass("custom-scroll");
    expect(root).not.toHaveClass("custom-scroll");
  });

  it("reports every scroll of the log to onLogScroll", () => {
    const onLogScroll = vi.fn();
    render(<Conversation onLogScroll={onLogScroll}>Message</Conversation>);
    fireEvent.scroll(screen.getByRole("log"));
    expect(onLogScroll).toHaveBeenCalledTimes(1);
  });

  it("hands the scrolling log element to logRef, as an object or a callback", () => {
    const logRef = createRef<HTMLDivElement>();
    const { unmount } = render(<Conversation logRef={logRef}>Message</Conversation>);
    expect(logRef.current).toBe(screen.getByRole("log"));
    unmount();
    const seen: (HTMLDivElement | null)[] = [];
    render(<Conversation logRef={(node) => { seen.push(node); }}>Message</Conversation>);
    expect(seen.at(-1)).toBe(screen.getByRole("log"));
  });
});
