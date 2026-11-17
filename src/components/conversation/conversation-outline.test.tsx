// @vitest-environment jsdom
import { createRef } from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ConversationOutline, type ConversationOutlineItem } from "./conversation-outline";

const items: ConversationOutlineItem[] = [
  { targetId: "question-one", label: "First question" },
  { targetId: "question-two", label: "Second question" },
  { targetId: "question-three", label: "Third question" },
];

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function renderOutline(outlineItems: readonly ConversationOutlineItem[] = items) {
  const scrollContainer = createRef<HTMLDivElement>();
  const view = render(<>
    <div ref={scrollContainer}>{items.map((item) => <article id={item.targetId} key={item.targetId}>{item.label}</article>)}</div>
    <ConversationOutline items={outlineItems} scrollContainer={scrollContainer} />
  </>);
  return { ...view, scrollContainer };
}

describe("ConversationOutline", () => {
  it("renders nothing for fewer than two items and names three line buttons", () => {
    const { rerender, scrollContainer } = renderOutline([]);
    expect(screen.queryByRole("navigation", { name: "Your messages" })).toBeNull();
    rerender(<ConversationOutline items={items.slice(0, 1)} scrollContainer={scrollContainer} />);
    expect(screen.queryByRole("navigation", { name: "Your messages" })).toBeNull();
    rerender(<ConversationOutline items={items} scrollContainer={scrollContainer} />);
    const nav = screen.getByRole("navigation", { name: "Your messages" });
    expect(nav).toHaveAttribute("data-slot", "conversation-outline");
    expect(screen.getAllByRole("button").map((button) => button.getAttribute("aria-label"))).toEqual(items.map((item) => item.label));
    expect(screen.getByRole("button", { name: "First question" })).toHaveAttribute("aria-current", "location");
  });

  it("opens on hover or focus, and closes after pointer leave or Escape", () => {
    vi.useFakeTimers();
    renderOutline();
    const nav = screen.getByRole("navigation", { name: "Your messages" });
    const first = screen.getByRole("button", { name: "First question" });
    fireEvent.pointerEnter(nav);
    const panel = nav.querySelector('[data-slot="conversation-outline-panel"]')!;
    expect(panel).toHaveTextContent("First question");
    expect(panel).toHaveTextContent("Second question");
    expect(panel).toHaveTextContent("Third question");
    expect(panel.querySelectorAll('button[tabindex="-1"]')).toHaveLength(3);
    fireEvent.pointerLeave(nav);
    act(() => vi.advanceTimersByTime(149));
    expect(nav.querySelector('[data-slot="conversation-outline-panel"]')).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1));
    expect(nav.querySelector('[data-slot="conversation-outline-panel"]')).toBeNull();
    fireEvent.focus(first);
    expect(nav.querySelector('[data-slot="conversation-outline-panel"]')).toBeInTheDocument();
    fireEvent.keyDown(nav, { key: "Escape" });
    expect(nav.querySelector('[data-slot="conversation-outline-panel"]')).toBeNull();
    expect(first).toHaveFocus();
  });

  it("highlights the row for the hovered line", () => {
    renderOutline();
    const nav = screen.getByRole("navigation", { name: "Your messages" });
    fireEvent.pointerEnter(nav);
    fireEvent.pointerEnter(screen.getByRole("button", { name: "Second question" }));
    const panel = nav.querySelector('[data-slot="conversation-outline-panel"]')!;
    expect(panel.querySelectorAll("button")[1]).toHaveClass("bg-background-selected");
  });

  it("scrolls within the container, focuses the target, and closes the panel", () => {
    const { scrollContainer } = renderOutline();
    const container = scrollContainer.current!;
    const target = document.getElementById("question-two")!;
    const scrollTo = vi.fn();
    Object.defineProperty(container, "scrollTo", { configurable: true, value: scrollTo });
    Object.defineProperty(target, "offsetTop", { configurable: true, value: 164 });
    fireEvent.pointerEnter(screen.getByRole("navigation", { name: "Your messages" }));
    fireEvent.click(screen.getByRole("button", { name: "Second question" }));
    expect(scrollTo).toHaveBeenCalledWith({ top: 152, behavior: "smooth" });
    expect(target).toHaveAttribute("tabindex", "-1");
    expect(target).toHaveFocus();
    expect(screen.getByRole("navigation").querySelector('[data-slot="conversation-outline-panel"]')).toBeNull();
  });

  it("uses auto scrolling when reduced motion is preferred", () => {
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: true }));
    const { scrollContainer } = renderOutline();
    const scrollTo = vi.fn();
    Object.defineProperty(scrollContainer.current, "scrollTo", { configurable: true, value: scrollTo });
    fireEvent.click(screen.getByRole("button", { name: "First question" }));
    expect(scrollTo).toHaveBeenCalledWith({ top: -12, behavior: "auto" });
  });

  it("activates a focused line with Enter", () => {
    const { scrollContainer } = renderOutline();
    const scrollTo = vi.fn();
    Object.defineProperty(scrollContainer.current, "scrollTo", { configurable: true, value: scrollTo });
    const line = screen.getByRole("button", { name: "Second question" });
    line.focus();
    fireEvent.keyDown(line, { key: "Enter" });
    fireEvent.keyUp(line, { key: "Enter" });
    expect(scrollTo).toHaveBeenCalledTimes(1);
    expect(document.getElementById("question-two")).toHaveFocus();
  });

  it("lets a pointer click a panel row without adding another tab stop", () => {
    const { scrollContainer } = renderOutline();
    const scrollTo = vi.fn();
    Object.defineProperty(scrollContainer.current, "scrollTo", { configurable: true, value: scrollTo });
    fireEvent.pointerEnter(screen.getByRole("navigation", { name: "Your messages" }));
    const panel = document.querySelector('[data-slot="conversation-outline-panel"]')!;
    const row = panel.querySelectorAll("button")[2]!;
    expect(row).toHaveAttribute("tabindex", "-1");
    fireEvent.click(row);
    expect(scrollTo).toHaveBeenCalledTimes(1);
    expect(document.getElementById("question-three")).toHaveFocus();
    expect(document.querySelector('[data-slot="conversation-outline-panel"]')).toBeNull();
  });

  // Lays out the log: a 300px-tall view at top 0, the three questions at the
  // given tops, scrolled `scrollTop` of `scrollHeight`.
  function layout(container: HTMLElement, tops: number[], scroll: { scrollTop: number; scrollHeight: number }) {
    Object.defineProperty(container, "clientHeight", { configurable: true, value: 300 });
    Object.defineProperty(container, "scrollHeight", { configurable: true, value: scroll.scrollHeight });
    Object.defineProperty(container, "scrollTop", { configurable: true, writable: true, value: scroll.scrollTop });
    Object.defineProperty(container, "getBoundingClientRect", { configurable: true, value: () => ({ top: 0, bottom: 300 }) });
    for (const [index, item] of items.entries()) {
      Object.defineProperty(document.getElementById(item.targetId), "getBoundingClientRect", { configurable: true, value: () => ({ top: tops[index] }) });
    }
  }
  // Frames run when the test flushes them, as a browser would after the event.
  let frames: FrameRequestCallback[] = [];
  function stubFrames() {
    frames = [];
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => frames.push(callback));
    vi.stubGlobal("cancelAnimationFrame", () => {});
  }
  const scroll = (container: HTMLElement) => act(() => {
    container.dispatchEvent(new Event("scroll"));
    const queued = frames; frames = [];
    queued.forEach((callback) => callback(0));
  });

  it("follows the last question whose top passed the upper third as the log scrolls", () => {
    stubFrames();
    const { scrollContainer } = renderOutline();
    const container = scrollContainer.current!;
    layout(container, [-400, 50, 200], { scrollTop: 600, scrollHeight: 2000 });
    scroll(container);
    expect(screen.getByRole("button", { name: "Second question" })).toHaveAttribute("aria-current", "location");
    expect(screen.getByRole("button", { name: "Second question" }).firstElementChild).toHaveClass("bg-primary");
    layout(container, [-800, -350, 40], { scrollTop: 1000, scrollHeight: 2000 });
    scroll(container);
    expect(screen.getByRole("button", { name: "Third question" })).toHaveAttribute("aria-current", "location");
  });

  it("marks the last visible question current at the bottom, even below the upper third", () => {
    stubFrames();
    const { scrollContainer } = renderOutline();
    const container = scrollContainer.current!;
    // Scrolled to the end: the final short exchange sits low in the view.
    layout(container, [-900, -200, 220], { scrollTop: 1700, scrollHeight: 2000 });
    scroll(container);
    expect(screen.getByRole("button", { name: "Third question" })).toHaveAttribute("aria-current", "location");
  });

  it("finds questions rendered after mount, and stops listening on unmount", () => {
    stubFrames();
    const scrollContainer = createRef<HTMLDivElement>();
    const fixture = (rendered: readonly ConversationOutlineItem[]) => <>
      <div ref={scrollContainer}>{rendered.map((item) => <article id={item.targetId} key={item.targetId}>{item.label}</article>)}</div>
      <ConversationOutline items={items} scrollContainer={scrollContainer} />
    </>;
    const { rerender, unmount } = render(fixture([]));
    expect(screen.getByRole("button", { name: "First question" })).toHaveAttribute("aria-current", "location");
    rerender(fixture(items));
    const container = scrollContainer.current!;
    layout(container, [-500, -100, 60], { scrollTop: 800, scrollHeight: 2000 });
    scroll(container);
    expect(screen.getByRole("button", { name: "Third question" })).toHaveAttribute("aria-current", "location");
    const remove = vi.spyOn(container, "removeEventListener");
    unmount();
    expect(remove).toHaveBeenCalledWith("scroll", expect.any(Function));
  });
});
