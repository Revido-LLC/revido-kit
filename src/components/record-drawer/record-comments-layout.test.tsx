// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RecordCommentStream } from "./record-comments-layout";

afterEach(() => { cleanup(); vi.restoreAllMocks(); });
const press = (el: HTMLElement) => { fireEvent.pointerDown(el, { pointerType: "mouse", button: 0, pointerId: 1 }); fireEvent.pointerUp(el, { pointerType: "mouse", button: 0, pointerId: 1 }); fireEvent.click(el); };
const make = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `c${i}`, kind: "comment" as const, createdAt: `2026-10-${String((i % 28) + 1).padStart(2, "0")}`, render: () => <p>Comment {i}</p> }));

describe("RecordCommentStream", () => {
  it("shows the first + latest 3 and collapses the middle", () => {
    render(<RecordCommentStream items={make(28)} composer={<div />} />);
    expect(screen.getByText("Comment 0")).toBeInTheDocument();
    expect(screen.getByText("Comment 27")).toBeInTheDocument();
    expect(screen.queryByText("Comment 10")).toBeNull();
    press(screen.getByRole("button", { name: "Show 24 earlier comments" }));
    expect(screen.getByText("Comment 10")).toBeInTheDocument();
  });

  it("collapses long threads to the 2 latest replies and expands in place", () => {
    const thread = { ...make(1)[0]!, replies: make(10).map((r, i) => ({ ...r, id: `r${r.id}`, render: () => <p>Reply {i}</p> })) };
    render(<RecordCommentStream items={[thread]} composer={<div />} />);
    expect(screen.getByText("Reply 9")).toBeInTheDocument();
    expect(screen.queryByText("Reply 2")).toBeNull();
    press(screen.getByRole("button", { name: "8 more replies" }));
    expect(screen.getByText("Reply 2")).toBeInTheDocument();
  });

  it("marks the first unread and offers jump to latest when the last item leaves view", () => {
    let observe!: IntersectionObserverCallback;
    vi.stubGlobal("IntersectionObserver", class { constructor(callback: IntersectionObserverCallback) { observe = callback; } observe() {} disconnect() {} });
    const items = make(6).map((c, i) => ({ ...c, unread: i >= 4 }));
    render(<RecordCommentStream items={items} composer={<div />} pinned={{ first: false, latest: 6 }} />);
    expect(screen.getAllByRole("separator", { name: "New" })).toHaveLength(1);
    // The observer watches the end sentinel inside the stream's scroll viewport.
    fireEvent.scroll(screen.getByRole("region", { name: "Comment stream" }));
    act(() => observe([{ isIntersecting: false } as IntersectionObserverEntry], {} as IntersectionObserver));
    expect(screen.getByRole("button", { name: "Jump to latest" })).toBeInTheDocument();
    vi.unstubAllGlobals();
  });

  it("virtualizes very long streams", () => {
    // jsdom has no viewport; give React Aria a realistic scroll window.
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockImplementation(function (this: HTMLElement) { return this.dataset.slot === "list-row" ? 96 : 384; });
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(600);
    vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockReturnValue(96);
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(600);
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) { return new DOMRect(0, 0, 600, this.dataset.slot === "list-row" ? 96 : 384); });
    render(<RecordCommentStream items={make(500)} composer={<div />} pinned={{ first: false, latest: 500 }} />);
    expect(screen.getAllByText(/^Comment \d+$/).length).toBeLessThan(120);
  });

  it("jumps inside the virtual history viewport when the latest comment is not mounted", () => {
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(384);
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(600);
    vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockImplementation(function (this: HTMLElement) { return this.dataset.slot === "list-view" ? 48000 : 96; });
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(600);
    render(<RecordCommentStream items={make(500)} composer={<div />} pinned={{ first: false, latest: 500 }} />);
    const history = screen.getByRole("grid", { name: "Comments" });
    expect(screen.queryByText("Comment 499")).toBeNull();
    press(screen.getByRole("button", { name: "Jump to latest" }));
    expect(history.scrollTop).toBe(48000);
  });

  it("filters events without losing the comment composer or its draft", () => {
    const onFilterChange = vi.fn();
    render(<RecordCommentStream items={[...make(2), { id: "e", kind: "event", createdAt: "2026-10-03", render: () => <p>Ada changed the status</p> }]} composer={<input aria-label="Comment" defaultValue="Keep my draft" />} onFilterChange={onFilterChange} />);
    expect(screen.queryByText("Ada changed the status")).toBeNull();
    press(screen.getByRole("radio", { name: "All activity" }));
    expect(onFilterChange).toHaveBeenCalledWith("all");
    expect(screen.getByText("Ada changed the status")).toBeInTheDocument();
    expect(screen.getByLabelText("Comment")).toHaveValue("Keep my draft");
  });

  it("preserves the New marker when unread comments are in the collapsed middle", () => {
    render(<RecordCommentStream items={make(28).map((c, i) => ({ ...c, unread: i >= 10 }))} composer={<div />} />);
    expect(screen.getByRole("separator", { name: "New" })).toBeInTheDocument();
    press(screen.getByRole("button", { name: "Show 24 earlier comments" }));
    expect(screen.getAllByRole("separator", { name: "New" })).toHaveLength(1);
    expect(screen.getByRole("separator", { name: "New" }).nextElementSibling).toHaveTextContent("Comment 10");
  });
});
