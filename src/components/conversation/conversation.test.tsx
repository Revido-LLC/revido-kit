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
  it("aligns the footer with the readable column and anchors Jump to latest above it", () => {
    const { container } = render(<Conversation footer={<button>Composer</button>}>Old reply</Conversation>);
    const footer = container.querySelector('[data-slot="conversation-footer"]')!;
    expect(footer.querySelector('[class*="max-w-(--conversation-width)"]')).toBeInTheDocument();
    const log = screen.getByRole("log");
    setScrollMetrics(log, 1000, 200, 0);
    fireEvent.scroll(log);
    expect(footer).toContainElement(screen.getByRole("button", { name: "Jump to latest" }));
    expect(footer).toHaveClass("bg-background");
  });
  it("places an outline beside the log only when at least two questions exist", () => {
    const outline = [{ targetId: "first", label: "First" }, { targetId: "second", label: "Second" }];
    const { rerender } = render(<Conversation><article id="first">First</article><article id="second">Second</article></Conversation>);
    expect(screen.queryByRole("navigation", { name: "Your messages" })).toBeNull();
    rerender(<Conversation outline={outline}><article id="first">First</article><article id="second">Second</article></Conversation>);
    const nav = screen.getByRole("navigation", { name: "Your messages" });
    expect(screen.getByRole("log")).not.toContainElement(nav);
    expect(screen.getByRole("log").parentElement).toContainElement(nav);
    expect(nav).toHaveClass("absolute", "end-3", "top-3", "z-raised", "hidden", "@[42rem]/conversation:flex");
    rerender(<Conversation outline={outline.slice(0, 1)}>First</Conversation>);
    expect(screen.queryByRole("navigation", { name: "Your messages" })).toBeNull();
  });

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
    expect(content).toHaveClass("max-w-(--conversation-width)", "gap-10");
    rerender(<Conversation width="wide" footer="Composer">Message</Conversation>);
    // 784px wide: 32px beside the text, 24px beside the composer.
    expect(content).toHaveClass("max-w-[calc(49rem-4rem)]");
    expect(screen.getByText("Composer")).toHaveClass("max-w-[calc(49rem-3rem)]");
    rerender(<Conversation width="full" density="compact">Message</Conversation>);
    expect(content).not.toHaveClass("max-w-(--conversation-width)", "gap-10");
    expect(content).toHaveClass("gap-9");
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

  it("follows new content after each render where ResizeObserver is unavailable", () => {
    vi.stubGlobal("ResizeObserver", undefined);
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

  it("does not touch the scroll position on a re-render that changes no size", () => {
    vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
    const { rerender } = render(<Conversation><article>First</article></Conversation>);
    const log = screen.getByRole("log");
    let writes = 0;
    let top = 800;
    Object.defineProperty(log, "scrollHeight", { configurable: true, value: 1000 });
    Object.defineProperty(log, "clientHeight", { configurable: true, value: 200 });
    Object.defineProperty(log, "scrollTop", { configurable: true, get: () => top, set: (value: number) => { writes += 1; top = value; } });
    for (let tick = 0; tick < 20; tick++) rerender(<Conversation data-tick={tick}><article>First</article></Conversation>);
    expect(writes).toBe(0);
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
