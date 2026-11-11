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

  it("marks the second target current when the observer reports it in view and disconnects", () => {
    let notify!: IntersectionObserverCallback;
    const observe = vi.fn();
    const disconnect = vi.fn();
    const options: IntersectionObserverInit[] = [];
    vi.stubGlobal("IntersectionObserver", class {
      constructor(callback: IntersectionObserverCallback, init: IntersectionObserverInit) { notify = callback; options.push(init); }
      observe = observe;
      disconnect = disconnect;
    });
    const { scrollContainer, unmount } = renderOutline();
    expect(options[0]).toMatchObject({ root: scrollContainer.current, rootMargin: "0px 0px -66% 0px" });
    expect(observe).toHaveBeenCalledTimes(3);
    act(() => notify([{ target: document.getElementById("question-two"), isIntersecting: true } as unknown as IntersectionObserverEntry], {} as IntersectionObserver));
    const second = screen.getByRole("button", { name: "Second question" });
    expect(second).toHaveAttribute("aria-current", "location");
    expect(second.firstElementChild).toHaveClass("bg-primary");
    unmount();
    expect(disconnect).toHaveBeenCalledTimes(1);
  });

  it("re-observes changed targets and falls back to the first item", () => {
    let notify!: IntersectionObserverCallback;
    const observe = vi.fn();
    const disconnect = vi.fn();
    vi.stubGlobal("IntersectionObserver", class {
      constructor(callback: IntersectionObserverCallback) { notify = callback; }
      observe = observe;
      disconnect = disconnect;
    });
    const scrollContainer = createRef<HTMLDivElement>();
    const fixture = (outlineItems: readonly ConversationOutlineItem[]) => <>
      <div ref={scrollContainer}>{items.map((item) => <article id={item.targetId} key={item.targetId}>{item.label}</article>)}</div>
      <ConversationOutline items={outlineItems} scrollContainer={scrollContainer} />
    </>;
    const { rerender } = render(fixture(items));
    act(() => notify([{ target: document.getElementById("question-three"), isIntersecting: true } as unknown as IntersectionObserverEntry], {} as IntersectionObserver));
    expect(screen.getByRole("button", { name: "Third question" })).toHaveAttribute("aria-current", "location");
    rerender(fixture(items.slice(0, 2)));
    expect(disconnect).toHaveBeenCalledTimes(1);
    expect(observe).toHaveBeenCalledTimes(5);
    expect(screen.getByRole("button", { name: "First question" })).toHaveAttribute("aria-current", "location");
  });

  it("keeps the last top crossing current when an earlier tall target intersects from above", () => {
    let notify!: IntersectionObserverCallback;
    vi.stubGlobal("IntersectionObserver", class {
      constructor(callback: IntersectionObserverCallback) { notify = callback; }
      observe() {}
      disconnect() {}
    });
    const { scrollContainer } = renderOutline();
    Object.defineProperty(scrollContainer.current, "clientHeight", { configurable: true, value: 300 });
    Object.defineProperty(scrollContainer.current, "getBoundingClientRect", { configurable: true, value: () => ({ top: 0 }) });
    for (const [index, item] of items.entries()) {
      Object.defineProperty(document.getElementById(item.targetId), "getBoundingClientRect", { configurable: true, value: () => ({ top: [-100, 50, 200][index] }) });
    }
    act(() => notify([{ target: document.getElementById("question-two"), isIntersecting: true } as unknown as IntersectionObserverEntry], {} as IntersectionObserver));
    act(() => notify([{ target: document.getElementById("question-one"), isIntersecting: true } as unknown as IntersectionObserverEntry], {} as IntersectionObserver));
    expect(screen.getByRole("button", { name: "Second question" })).toHaveAttribute("aria-current", "location");
  });
});
