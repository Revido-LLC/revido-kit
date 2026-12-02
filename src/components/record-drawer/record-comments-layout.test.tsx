// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KitProvider } from "../../providers/kit-provider";
import { RecordCommentStream, type StreamItem } from "./record-comments-layout";

afterEach(() => { cleanup(); vi.restoreAllMocks(); });
const press = (el: HTMLElement) => { fireEvent.pointerDown(el, { pointerType: "mouse", button: 0, pointerId: 1 }); fireEvent.pointerUp(el, { pointerType: "mouse", button: 0, pointerId: 1 }); fireEvent.click(el); };
const make = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `c${i}`, kind: "comment" as const, createdAt: `2026-10-${String((i % 28) + 1).padStart(2, "0")}`, render: () => <p>Comment {i}</p> }));

describe("RecordCommentStream", () => {
  it("shows all chronological history unless first/latest pinning is explicitly requested", () => {
    render(<RecordCommentStream items={make(8)} composer={<input aria-label="Comment" />} />);
    expect(screen.getByText("Comment 3")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /earlier update/ })).toBeNull();
  });
  it("defaults to a merged chronological stream with the composer after its newest entry", () => {
    const items: StreamItem[] = [
      make(2)[0]!,
      { id: "event", kind: "event", category: "status", createdAt: "2026-10-01T12:00:00Z", render: () => "Ada moved status To Do → Final Review" },
      make(2)[1]!,
    ];
    const { container } = render(<RecordCommentStream items={items} composer={<input aria-label="Comment" />} />);
    const history = screen.getByRole("region", { name: "Comment stream" });
    const composer = screen.getByLabelText("Comment");
    expect(history).toContainElement(screen.getByText("Comment 1"));
    expect(screen.getByText("Ada moved status To Do → Final Review")).toBeInTheDocument();
    expect(Array.from(container.querySelectorAll('[data-slot="record-stream-item"]')).map((item) => item.getAttribute("data-id"))).toEqual(["c0", "event", "c1"]);
    expect(history.compareDocumentPosition(composer) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(container.querySelector('[data-slot="record-comment-stream"]')?.lastElementChild).toHaveAttribute("data-slot", "record-composer");
    expect(screen.queryByRole("radiogroup", { name: "Activity filter" })).toBeNull();
    expect(screen.queryByText("All activity")).toBeNull();
  });

  it("renders only the composer and filter for an empty comment history", () => {
    const { container } = render(<RecordCommentStream items={[]} composer={<input aria-label="Comment" />} />);
    expect(screen.getByLabelText("Comment")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Activity filter" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Comment stream" }).textContent).toBe("");
    expect(container.querySelector('[data-slot="record-stream-item"]')).toBeNull();
    expect(container.querySelector('[data-slot="empty-state"]')).toBeNull();
  });

  it("shows the first + latest 3 and collapses the middle", () => {
    render(<RecordCommentStream items={make(28)} composer={<div />} pinned={{ latest: 3 }} />);
    expect(screen.getByText("Comment 0")).toBeInTheDocument();
    expect(screen.getByText("Comment 27")).toBeInTheDocument();
    expect(screen.queryByText("Comment 10")).toBeNull();
    press(screen.getByRole("button", { name: "Show 24 earlier updates" }));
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

  it("refreshes virtualized rows when timeZone or timeFormat change and the items do not", () => {
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockImplementation(function (this: HTMLElement) { return this.dataset.slot === "list-row" ? 96 : 384; });
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(600);
    vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockReturnValue(96);
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(600);
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) { return new DOMRect(0, 0, 600, this.dataset.slot === "list-row" ? 96 : 384); });
    // 22:30 UTC on Oct 24 is 00:30 on Oct 25 in Amsterdam (CEST, UTC+2).
    const items: StreamItem[] = [
      { id: "e1", kind: "event", createdAt: "2026-10-24T22:30:00Z", render: () => "First import" },
      { id: "e2", kind: "event", createdAt: "2026-10-24T23:30:00Z", render: () => "Second import" },
    ];
    const stream = (props: { timeZone: string; timeFormat?: "time" }) => <KitProvider locale="en-US"><RecordCommentStream items={items} composer={null} virtualizeAfter={1} {...props} /></KitProvider>;
    const { container, rerender } = render(stream({ timeZone: "Europe/Amsterdam", timeFormat: "time" }));
    expect(container.querySelector('[data-slot="list-view"]')).not.toBeNull();
    const firstTime = () => container.querySelector('[data-id="e1"] time')!;
    expect(firstTime()).toHaveTextContent(/^12:30\sAM$/);
    rerender(stream({ timeZone: "UTC", timeFormat: "time" }));
    expect(firstTime()).toHaveTextContent(/^10:30\sPM$/);
    rerender(stream({ timeZone: "UTC" }));
    expect(firstTime().textContent).not.toMatch(/^10:30\sPM$/);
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

  it("filters to comments without losing the comment composer or its draft", async () => {
    const onFilterChange = vi.fn();
    render(<RecordCommentStream items={[...make(2), { id: "e", kind: "event", createdAt: "2026-10-03", render: () => <p>Ada changed the status</p> }]} composer={<input aria-label="Comment" defaultValue="Keep my draft" />} onFilterChange={onFilterChange} />);
    expect(screen.getByText("Ada changed the status")).toBeInTheDocument();
    const composer = screen.getByLabelText("Comment");
    press(screen.getByRole("button", { name: "Activity filter" }));
    expect(await screen.findByRole("menuitemradio", { name: "All" })).toHaveAttribute("aria-checked", "true");
    press(screen.getByRole("menuitemradio", { name: "Comments" }));
    expect(onFilterChange).toHaveBeenCalledWith("comments");
    expect(screen.queryByText("Ada changed the status")).toBeNull();
    expect(screen.getByText("Comment 1")).toBeInTheDocument();
    expect(screen.getByLabelText("Comment")).toBe(composer);
    expect(screen.getByLabelText("Comment")).toHaveValue("Keep my draft");
  });

  it.each(["status", "fields"] as const)("offers the %s event filter in its small menu", async (filter) => {
    const onFilterChange = vi.fn();
    const items: StreamItem[] = [
      ...make(1),
      { id: "status", kind: "event", category: "status", createdAt: "2026-10-02", render: () => "Status changed" },
      { id: "fields", kind: "event", category: "fields", createdAt: "2026-10-03", render: () => "Priority changed" },
      { id: "assignment", kind: "event", category: "assignment", createdAt: "2026-10-04", render: () => "Assignee changed" },
    ];
    render(<RecordCommentStream items={items} composer={<input aria-label="Comment" />} onFilterChange={onFilterChange} />);
    press(screen.getByRole("button", { name: "Activity filter" }));
    const options = await screen.findAllByRole("menuitemradio");
    expect(options.map((option) => option.textContent)).toEqual(["All", "Comments", "Status", "Fields"]);
    press(screen.getByRole("menuitemradio", { name: filter === "status" ? "Status" : "Fields" }));
    expect(onFilterChange).toHaveBeenCalledWith(filter);
    expect(screen.queryByText("Comment 0")).toBeNull();
    expect(screen.queryByText(filter === "status" ? "Priority changed" : "Status changed")).toBeNull();
    expect(screen.getByText(filter === "status" ? "Status changed" : "Priority changed")).toBeInTheDocument();
    if (filter === "fields") expect(screen.getByText("Assignee changed")).toBeInTheDocument();
    else expect(screen.queryByText("Assignee changed")).toBeNull();
    expect(screen.getByLabelText("Comment")).toBeInTheDocument();
  });

  it("honours a controlled activity filter without changing it before the parent updates", async () => {
    const onFilterChange = vi.fn();
    render(<RecordCommentStream filter="all" items={[...make(1), { id: "e", kind: "event", createdAt: "2026-10-02", render: () => "Status changed" }]} composer={<div />} onFilterChange={onFilterChange} />);
    press(screen.getByRole("button", { name: "Activity filter" }));
    press(await screen.findByRole("menuitemradio", { name: "Comments" }));
    expect(onFilterChange).toHaveBeenCalledWith("comments");
    expect(screen.getByText("Status changed")).toBeInTheDocument();
  });

  it("preserves the New marker when unread comments are in the collapsed middle", () => {
    render(<RecordCommentStream items={make(28).map((c, i) => ({ ...c, unread: i >= 10 }))} composer={<div />} pinned={{ latest: 3 }} />);
    expect(screen.getByRole("separator", { name: "New" })).toBeInTheDocument();
    press(screen.getByRole("button", { name: "Show 24 earlier updates" }));
    expect(screen.getAllByRole("separator", { name: "New" })).toHaveLength(1);
    expect(screen.getByRole("separator", { name: "New" }).nextElementSibling).toHaveTextContent("Comment 10");
  });
});


describe("RecordCommentStream activity presentation", () => {
  it("renders an activity event as one quiet line with tertiary time and an absolute tooltip", () => {
    const { container } = render(<RecordCommentStream filter="all" items={[{ id: "event", kind: "event", createdAt: "2026-10-12T12:00:00Z", render: () => "changed status", event: { actor: "Ada", action: "moved to QA", tone: "warning", leading: { kind: "bot" } } }]} composer={<div />} />);
    const event = container.querySelector('[data-slot="timeline-item"]')!;
    expect(event).toHaveAttribute("data-tone", "warning");
    expect(event).toHaveTextContent("Ada moved to QA");
    expect(event).not.toHaveTextContent("changed status");
    expect(event).toHaveClass("flex");
    expect(event).not.toHaveClass("flex-col");
    expect(event).not.toHaveClass("border-l");
    const time = event.querySelector("time");
    expect(time).toHaveClass("text-foreground-tertiary");
    expect(time?.parentElement).toBe(event);
    expect(event.querySelector('[data-slot="timeline-marker"]')).toHaveClass("size-(--size-step-5)");
    expect(time).toHaveAttribute("dateTime", "2026-10-12T12:00:00Z");
    expect(time?.getAttribute("title")).toMatch(/2026/);
  });

  function activity(id: string, createdAt: string, actorId = "ada", actor = "Ada"): StreamItem {
    return { id, kind: "event", category: "fields", createdAt, actorId, render: () => `Change ${id}`, event: { actor, action: `Change ${id}`, leading: { kind: "avatar", name: actor } } };
  }

  it("collapses consecutive changes from the same actor into one line and expands them in place", () => {
    const items = [
      activity("one", "2026-10-12T12:00:00Z"),
      activity("two", "2026-10-12T12:01:00Z"),
      activity("three", "2026-10-12T12:02:00Z"),
    ];
    const { container } = render(<RecordCommentStream items={items} composer={<input aria-label="Comment" />} />);
    expect(container.querySelectorAll('[data-slot="timeline-item"]')).toHaveLength(1);
    expect(screen.getByText("Change one")).toBeInTheDocument();
    expect(screen.queryByText("Change two")).toBeNull();
    expect(screen.queryByText("Change three")).toBeNull();
    const more = screen.getByRole("button", { name: "and 2 more changes" });
    expect(more).toHaveAttribute("aria-expanded", "false");
    press(more);
    expect(screen.getByText("Change two")).toBeInTheDocument();
    expect(screen.getByText("Change three")).toBeInTheDocument();
    expect(container.querySelectorAll('[data-slot="timeline-item"]')).toHaveLength(3);
    const hide = screen.getByRole("button", { name: "Hide changes" });
    expect(hide).toHaveAttribute("aria-expanded", "true");
    press(hide);
    expect(screen.queryByText("Change two")).toBeNull();
    expect(screen.queryByText("Change three")).toBeNull();
  });

  it("does not merge different actors with the same display name", () => {
    const items = [activity("one", "2026-10-12T12:00:00Z", "person-one", "Admin User"), activity("two", "2026-10-12T12:01:00Z", "person-two", "Admin User")];
    const { container } = render(<RecordCommentStream items={items} composer={<div />} />);
    expect(container.querySelectorAll('[data-slot="timeline-item"]')).toHaveLength(2);
    expect(screen.getByText("Change two")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /more changes?/ })).toBeNull();
  });

  it("does not merge a burst spanning more than three minutes", () => {
    const items = [activity("one", "2026-10-12T12:00:00Z"), activity("two", "2026-10-12T12:01:00Z"), activity("three", "2026-10-12T12:03:01Z")];
    const { container } = render(<RecordCommentStream items={items} composer={<div />} />);
    expect(container.querySelectorAll('[data-slot="timeline-item"]')).toHaveLength(2);
    expect(screen.getByRole("button", { name: "and 1 more change" })).toBeInTheDocument();
    expect(screen.getByText("Change three")).toBeInTheDocument();
  });

  it("keeps comments and unread boundaries between event groups", () => {
    const items = [
      activity("one", "2026-10-12T12:00:00Z"),
      { ...make(1)[0]!, createdAt: "2026-10-12T12:00:30Z" },
      activity("two", "2026-10-12T12:01:00Z"),
      { ...activity("three", "2026-10-12T12:01:30Z"), unread: true },
    ];
    const { container } = render(<RecordCommentStream items={items} composer={<div />} />);
    expect(container.querySelectorAll('[data-slot="timeline-item"]')).toHaveLength(3);
    expect(screen.getByText("Comment 0")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /more changes?/ })).toBeNull();
    expect(screen.getByRole("separator", { name: "New" }).nextElementSibling).toHaveTextContent("Change three");
  });

  it("labels an event without a valid date with the given text, and keeps the English default", () => {
    const item: StreamItem = { id: "bad", kind: "event", createdAt: "invalid", render: () => "Imported record" };
    const { rerender } = render(<RecordCommentStream items={[item]} composer={null} />);
    expect(screen.getByText("Time unavailable")).toBeInTheDocument();
    rerender(<RecordCommentStream items={[item]} composer={null} timeUnavailableLabel="Tijd onbekend" />);
    expect(screen.getByText("Tijd onbekend")).toBeInTheDocument();
    expect(screen.queryByText("Time unavailable")).toBeNull();
  });

  it("formats event times in timeZone and shows the time of day with timeFormat=\"time\", like Timeline", () => {
    // 22:30 UTC on Oct 24 is 00:30 on Oct 25 in Amsterdam (CEST, UTC+2).
    const item: StreamItem = { id: "late", kind: "event", createdAt: "2026-10-24T22:30:00Z", render: () => "Imported record" };
    const { container, rerender } = render(<KitProvider locale="en-US"><RecordCommentStream items={[item]} composer={null} timeZone="Europe/Amsterdam" timeFormat="time" /></KitProvider>);
    const time = () => container.querySelector("time")!;
    expect(time()).toHaveTextContent(/^12:30\sAM$/);
    expect(time().getAttribute("title")).toMatch(/^Oct 25, 2026, 12:30\sAM$/);
    rerender(<KitProvider locale="en-US"><RecordCommentStream items={[item]} composer={null} timeZone="UTC" timeFormat="time" /></KitProvider>);
    expect(time()).toHaveTextContent(/^10:30\sPM$/);
    expect(time().getAttribute("title")).toMatch(/^Oct 24, 2026, 10:30\sPM$/);
  });

  it("shows the date and time of day on event lines with timeFormat=\"dateTime\", like Timeline, without repeating it in a title", () => {
    const item: StreamItem = { id: "late", kind: "event", createdAt: "2026-10-24T22:30:00Z", render: () => "Imported record" };
    const { container } = render(<KitProvider locale="en-GB"><RecordCommentStream items={[item]} composer={null} timeZone="Europe/Amsterdam" timeFormat="dateTime" /></KitProvider>);
    const time = container.querySelector("time")!;
    expect(time).toHaveTextContent("25 Oct 2026, 00:30");
    expect(time).toHaveAttribute("datetime", "2026-10-24T22:30:00Z");
    expect(time).not.toHaveAttribute("title");
    expect(time).not.toHaveAttribute("tabindex");
  });
});
