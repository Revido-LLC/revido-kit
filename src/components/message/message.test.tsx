// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Message, MessageCopyButton, MessageEditButton, MessageMark } from "./message";

const clipboardDescriptor = Object.getOwnPropertyDescriptor(navigator, "clipboard");
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  if (clipboardDescriptor) Object.defineProperty(navigator, "clipboard", clipboardDescriptor);
  else Reflect.deleteProperty(navigator, "clipboard");
});

function setClipboard(writeText?: (text: string) => Promise<void>) {
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: writeText ? { writeText } : undefined });
}

const now = new Date("2026-11-11T12:00:00Z");

describe("Message", () => {
  it("keeps floating meta out of the touch layout and reveals it on keyboard focus", () => {
    const { container } = render(<Message from="assistant" identity="inline" author="Rev" origin="From Slack" meta="floating" hideTimeRow model="Claude Sonnet 5" copyText="A figure to select">A figure to select</Message>);
    const body = container.querySelector('[data-slot="message-body"]')!;
    const meta = container.querySelector('[data-slot="message-meta"]')!;
    expect(body).not.toHaveAttribute("onpointerdown");
    expect(meta).toHaveAttribute("data-floating", "true");
    expect(meta).toHaveClass("absolute", "opacity-0", "pointer-fine:group-hover/message:opacity-100", "group-focus-within/message:opacity-100");
    expect(meta).not.toHaveClass("pointer-coarse:opacity-100", "pointer-coarse:static");
    expect(screen.getByText("From Slack")).toBeVisible();
    expect(screen.getByRole("button", { name: "Copy" })).toBeInTheDocument();
  });

  it("registers window hold listeners only during a touch hold and removes them on release", () => {
    const addListener = vi.spyOn(window, "addEventListener");
    const removeListener = vi.spyOn(window, "removeEventListener");
    render(<Message from="assistant" meta="floating" model="Claude Sonnet 5">This answer</Message>);
    const holdEvents = ["pointermove", "pointerup", "pointercancel", "scroll"];
    const holdCalls = (spy: typeof addListener) => spy.mock.calls.filter(([type]) => holdEvents.includes(type));
    expect(holdCalls(addListener)).toEqual([]);

    const article = screen.getByRole("article");
    fireEvent.pointerDown(article, { pointerType: "touch", pointerId: 1, clientX: 20, clientY: 30 });
    expect(holdCalls(addListener).map(([type]) => type)).toEqual(holdEvents);
    fireEvent.pointerUp(article, { pointerType: "touch", pointerId: 1, clientX: 20, clientY: 30 });
    expect(holdCalls(removeListener)).toEqual(holdCalls(addListener));
  });

  it("keeps floating custom actions in the touch meta row without a long-press menu", () => {
    vi.useFakeTimers();
    const { container } = render(<Message from="assistant" meta="floating" model="Claude Sonnet 5" copyText="This answer" actions={<button type="button">Retry</button>}>This answer</Message>);
    const meta = container.querySelector('[data-slot="message-meta"]')!;
    expect(meta).toHaveClass("pointer-coarse:static", "pointer-coarse:opacity-100", "pointer-coarse:pointer-events-auto");
    expect(within(meta as HTMLElement).getByRole("button", { name: "Retry" })).toBeInTheDocument();
    expect(within(meta as HTMLElement).getByRole("button", { name: "Copy" })).toBeInTheDocument();
    fireEvent.pointerDown(screen.getByRole("article"), { pointerType: "touch", pointerId: 1, clientX: 20, clientY: 30 });
    act(() => { vi.advanceTimersByTime(500); });
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("keeps an actions-only floating message reachable on touch", () => {
    const { container } = render(<Message from="assistant" meta="floating" actions={<button type="button">Retry</button>}>This answer</Message>);
    expect(container.querySelector('[data-slot="message-meta"]')).toHaveClass("pointer-coarse:static", "pointer-coarse:opacity-100");
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
  });

  it("opens a message menu after a 500 ms touch hold and shares Copy feedback", async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    setClipboard(writeText);
    render(<Message from="assistant" meta="floating" hideTimeRow model="Claude Sonnet 5" copyText="This answer">This answer</Message>);
    const article = screen.getByRole("article");
    fireEvent.pointerDown(article, { pointerType: "touch", pointerId: 1, clientX: 20, clientY: 30 });
    act(() => { vi.advanceTimersByTime(499); });
    expect(screen.queryByRole("menu")).toBeNull();
    act(() => { vi.advanceTimersByTime(1); });
    const menu = screen.getByRole("menu");
    expect(within(menu).getByRole("menuitem", { name: "Copy" })).toBeInTheDocument();
    expect(within(menu).getByRole("menuitem", { name: "Claude Sonnet 5" })).toHaveAttribute("aria-disabled", "true");
    await act(async () => { fireEvent.click(within(menu).getByRole("menuitem", { name: "Copy" })); });
    expect(writeText).toHaveBeenCalledExactlyOnceWith("This answer");
    expect(screen.getByRole("status")).toHaveTextContent("Copied");
  });

  it("cancels a touch hold after moving more than 10 px or scrolling", () => {
    vi.useFakeTimers();
    render(<Message from="assistant" meta="floating" model="Claude Sonnet 5">This answer</Message>);
    const article = screen.getByRole("article");
    fireEvent.pointerDown(article, { pointerType: "touch", pointerId: 1, clientX: 20, clientY: 30 });
    fireEvent.pointerMove(article, { pointerType: "touch", pointerId: 1, clientX: 31, clientY: 30 });
    act(() => { vi.advanceTimersByTime(500); });
    expect(screen.queryByRole("menu")).toBeNull();
    fireEvent.pointerDown(article, { pointerType: "touch", pointerId: 2, clientX: 20, clientY: 30 });
    fireEvent.scroll(window);
    act(() => { vi.advanceTimersByTime(500); });
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("removes hold listeners when the menu opens and closes the menu on scroll", () => {
    vi.useFakeTimers();
    const removeListener = vi.spyOn(window, "removeEventListener");
    render(<Message from="assistant" meta="floating" model="Claude Sonnet 5">This answer</Message>);
    fireEvent.pointerDown(screen.getByRole("article"), { pointerType: "touch", pointerId: 1, clientX: 20, clientY: 30 });
    act(() => { vi.advanceTimersByTime(500); });
    expect(removeListener.mock.calls.map(([type]) => type)).toEqual(expect.arrayContaining(["pointermove", "pointerup", "pointercancel", "scroll"]));
    expect(screen.getByRole("menu")).toBeInTheDocument();
    fireEvent.scroll(window);
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("cancels a touch hold on pointer release or cancellation", () => {
    vi.useFakeTimers();
    render(<Message from="assistant" meta="floating" model="Claude Sonnet 5">This answer</Message>);
    const article = screen.getByRole("article");
    fireEvent.pointerDown(article, { pointerType: "touch", pointerId: 1, clientX: 20, clientY: 30 });
    fireEvent.pointerUp(article, { pointerType: "touch", pointerId: 1, clientX: 20, clientY: 30 });
    act(() => { vi.advanceTimersByTime(500); });
    expect(screen.queryByRole("menu")).toBeNull();
    fireEvent.pointerDown(article, { pointerType: "touch", pointerId: 2, clientX: 20, clientY: 30 });
    fireEvent.pointerCancel(article, { pointerType: "touch", pointerId: 2 });
    act(() => { vi.advanceTimersByTime(500); });
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("suppresses a native context menu only after the touch hold fires", () => {
    vi.useFakeTimers();
    render(<Message from="assistant" meta="floating" model="Claude Sonnet 5">This answer</Message>);
    const article = screen.getByRole("article");
    expect(fireEvent.contextMenu(article)).toBe(true);
    fireEvent.pointerDown(article, { pointerType: "touch", pointerId: 1, clientX: 20, clientY: 30 });
    act(() => { vi.advanceTimersByTime(500); });
    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(fireEvent.contextMenu(article)).toBe(false);
    expect(fireEvent.contextMenu(article)).toBe(true);
  });

  it("opens a model-only touch menu without inventing a Copy action", () => {
    vi.useFakeTimers();
    render(<Message from="assistant" meta="floating" model="DeepSeek Flash">This answer</Message>);
    fireEvent.pointerDown(screen.getByRole("article"), { pointerType: "touch", pointerId: 1, clientX: 20, clientY: 30 });
    act(() => { vi.advanceTimersByTime(500); });
    const menu = screen.getByRole("menu");
    expect(within(menu).getByRole("menuitem", { name: "DeepSeek Flash" })).toHaveAttribute("aria-disabled", "true");
    expect(within(menu).queryByRole("menuitem", { name: "Copy" })).toBeNull();
  });

  it("never opens a floating menu from a mouse hold or when there is no copy or model", () => {
    vi.useFakeTimers();
    const { rerender } = render(<Message from="assistant" meta="floating" model="Claude Sonnet 5">This answer</Message>);
    const article = screen.getByRole("article");
    fireEvent.pointerDown(article, { pointerType: "mouse", pointerId: 1, clientX: 20, clientY: 30 });
    act(() => { vi.advanceTimersByTime(500); });
    expect(screen.queryByRole("menu")).toBeNull();
    rerender(<Message from="assistant" meta="floating">This answer</Message>);
    fireEvent.pointerDown(article, { pointerType: "touch", pointerId: 2, clientX: 20, clientY: 30 });
    act(() => { vi.advanceTimersByTime(500); });
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("renders the brand mark, its busy ring and the compact inline form", () => {
    const { container } = render(<MessageMark tone="brand" busy inline />);
    const mark = container.querySelector('[data-slot="message-mark"]')!;
    expect(mark).toHaveClass("size-5", "bg-primary-subtle", "text-primary-text");
    expect(mark.querySelector('[data-slot="message-mark-ring"]')).toHaveClass("animate-mark-breathe");
  });
  it("passes opening sent attachments to the card", () => {
    const onOpenAttachment = vi.fn();
    const file = { id: "one", name: "notes.md", type: "text/markdown", size: 100 };
    render(<Message from="user" attachments={[file]} onOpenAttachment={onOpenAttachment}>{null}</Message>);
    fireEvent.click(screen.getByRole("button", { name: "Open notes.md" }));
    expect(onOpenAttachment).toHaveBeenCalledExactlyOnceWith(file);
  });
  it("places the user bubble, attachment list, and meta row in order", () => {
    const attachments = [{ id: "one", name: "report.pdf", type: "application/pdf", size: 1024, href: "/report.pdf" }];
    const { container } = render(<Message from="user" attachments={attachments} sentAt="2026-11-11T09:53:00Z" now={now} timeZone="UTC"><p>See attached.</p></Message>);
    const article = screen.getByRole("article");
    const column = article.firstElementChild!;
    expect(Array.from(column.children).map((child) => child.getAttribute("data-slot"))).toEqual(["message-bubble", "attachment-list", "message-meta"]);
    const bubble = container.querySelector('[data-slot="message-bubble"]')!;
    expect(bubble).toHaveTextContent("See attached.");
    expect(bubble.querySelector("time, [data-slot='attachment-card'], [data-slot='attachment-list']")).toBeNull();
    expect(container.querySelector('[data-slot="attachment-list"]')).toHaveAttribute("aria-label", "Attachments");
    expect(container.querySelector('[data-slot="message-meta"] time')).toHaveAttribute("dateTime", "2026-11-11T09:53:00Z");
    expect(screen.getByRole("link", { name: "report.pdf, PDF, 1 KB" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Remove report.pdf" })).toBeNull();
    expect(article).toHaveAttribute("aria-label", expect.stringMatching(/^You, .*9:53/));
  });

  it("renders a file-only user message without an empty bubble", () => {
    const { container } = render(<Message from="user" attachments={[{ id: "one", name: "notes.md", type: "text/markdown", size: 100 }]} sentAt="2026-11-11T09:53:00Z" now={now} timeZone="UTC">{null}</Message>);
    expect(container.querySelector('[data-slot="message-bubble"]')).toBeNull();
    expect(container.querySelector('[data-slot="attachment-list"]')).toBeInTheDocument();
    expect(container.querySelector('[data-slot="message-meta"] time')).toBeInTheDocument();
  });

  it("places the assistant time and actions together after its body and attachments", () => {
    const { container } = render(<Message from="assistant" sentAt="2026-11-11T09:53:00Z" now={now} timeZone="UTC" copyText="Reply" actions={<button type="button">Retry</button>} attachments={[{ id: "one", name: "notes.md", type: "text/markdown", size: 100 }]}><p>Reply</p></Message>);
    expect(container.querySelector('[data-slot="message-header"] time')).toBeNull();
    const content = container.querySelector('[data-slot="message-header"]')!.parentElement!;
    expect(Array.from(content.children).map((child) => child.getAttribute("data-slot"))).toEqual(["message-header", "message-body", "attachment-list", "message-meta"]);
    const meta = container.querySelector('[data-slot="message-meta"]')!;
    expect(meta.querySelector("time")).toHaveAttribute("dateTime", "2026-11-11T09:53:00Z");
    expect(meta.querySelector("time")!.compareDocumentPosition(within(meta as HTMLElement).getByRole("button", { name: "Copy" })) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByRole("article")).toHaveAttribute("aria-label", expect.stringMatching(/^Assistant, .*9:53/));
  });

  it("caps sent attachments at four cards and shows the remaining count", () => {
    const files = Array.from({ length: 6 }, (_, index) => ({ id: `${index}`, name: `file-${index}.pdf`, type: "application/pdf", size: 100 }));
    const { container } = render(<Message from="user" attachments={files}>{null}</Message>);
    expect(container.querySelectorAll('[data-slot="attachment-card"]')).toHaveLength(4);
    expect(screen.getByText("+2 more")).toBeInTheDocument();
  });
  it("renders an assistant article with a named, decorative default mark", () => {
    const { container } = render(<Message from="assistant"><p>Ready to help.</p></Message>);
    const article = screen.getByRole("article");
    expect(article).toHaveAttribute("data-slot", "message");
    expect(article).toHaveAttribute("data-from", "assistant");
    expect(article).toHaveTextContent("Assistant");
    expect(article.querySelector('[data-slot="message-body"]')).toHaveTextContent("Ready to help.");
    expect(container.querySelector('[data-slot="message-mark"]')).toHaveAttribute("aria-hidden", "true");
  });

  it("accepts a custom assistant author", () => {
    render(<Message from="assistant" author="Rev"><p>Hello.</p></Message>);
    expect(screen.getByRole("article")).toHaveTextContent("Rev");
  });

  it("hides assistant identity without losing its accessible name or meta actions", () => {
    const { container } = render(<Message from="assistant" identity="hidden" author="Rev" sentAt="2026-11-11T16:55:00Z" now={new Date("2026-11-11T17:00:00Z")} timeZone="UTC" origin="From Slack" copyText="Reply" actions={<button type="button">Retry</button>}><p>Reply</p></Message>);
    const article = screen.getByRole("article", { name: "Rev, 4:55 PM" });
    expect(article.querySelector('[data-slot="message-avatar"]')).toBeNull();
    expect(article.querySelector('[data-slot="message-header"]')).toBeNull();
    expect(screen.queryByText("Rev")).toBeNull();
    expect(article.firstElementChild).toContainElement(container.querySelector('[data-slot="message-body"]'));
    const meta = container.querySelector('[data-slot="message-meta"]') as HTMLElement;
    expect(within(meta).getByText("From Slack")).toBeVisible();
    expect(within(meta).getByRole("button", { name: "Copy" })).toBeInTheDocument();
    expect(within(meta).getByRole("button", { name: "Retry" })).toBeInTheDocument();
  });

  it("keeps hidden continued replies flush left and preserves body, files, status, meta order", () => {
    const { container } = render(<Message from="assistant" identity="hidden" continued status="failed" attachments={[{ id: "one", name: "notes.md", type: "text/markdown", size: 100 }]}><p>Partial.</p></Message>);
    const article = screen.getByRole("article");
    expect(article.querySelector('[data-slot="message-avatar"]')).toBeNull();
    expect(article.querySelector('[data-slot="message-header"]')).toBeNull();
    expect(Array.from(article.firstElementChild!.children).map((child) => child.getAttribute("data-slot"))).toEqual(["message-body", "attachment-list", "message-status", "message-meta"]);
    expect(container.querySelector('[data-slot="message-status"]')).toHaveTextContent("This response did not finish.");
  });

  it("ignores hidden identity for user messages and keeps the shown assistant layout by default", () => {
    const { rerender } = render(<Message from="user" identity="hidden" author="Rev"><p>Question</p></Message>);
    expect(screen.getByRole("article")).toHaveAttribute("aria-label", "Rev");
    expect(screen.getByText("Rev")).toHaveClass("sr-only");
    rerender(<Message from="assistant" author="Rev"><p>Answer</p></Message>);
    expect(screen.getByRole("article").querySelector('[data-slot="message-avatar"]')).toBeInTheDocument();
    expect(screen.getByRole("article").querySelector('[data-slot="message-header"]')).toHaveTextContent("Rev");
  });

  it("omits the avatar column for null and renders a custom avatar inside it", () => {
    const { container, rerender } = render(<Message from="assistant" avatar={null}><p>First.</p></Message>);
    expect(container.querySelector('[data-slot="message-avatar"]')).toBeNull();
    rerender(<Message from="assistant" avatar={<span data-testid="custom-avatar">R</span>}><p>Second.</p></Message>);
    const avatars = screen.getAllByTestId("custom-avatar");
    expect(avatars).toHaveLength(2);
    expect(container.querySelector('[data-slot="message-avatar"]')).toContainElement(avatars[0]!);
    expect(container.querySelector('[data-slot="message-inline-mark"]')).toContainElement(avatars[1]!);
    expect(container.querySelector('[data-slot="message-avatar"]')).toHaveClass("md:block");
    expect(container.querySelector('[data-slot="message-inline-mark"]')).toHaveClass("md:hidden");
    expect(container.querySelector('[data-slot="message-mark"]')).toBeNull();
  });

  it("keeps the column but visually hides its mark and author for a continued reply", () => {
    const { container } = render(<Message from="assistant" continued><p>More detail.</p></Message>);
    expect(container.querySelector('[data-slot="message-avatar"]')).toHaveClass("invisible");
    expect(screen.getByText("Assistant")).toHaveClass("sr-only");
    expect(container.querySelector('[data-slot="message-header"]')).toHaveClass("sr-only");
  });

  it("shows a same-day time and a dated time for an older message", () => {
    const { container, rerender } = render(<Message from="assistant" sentAt="2026-11-11T09:53:00Z" now={now} timeZone="UTC"><p>Today.</p></Message>);
    let time = container.querySelector("time");
    expect(time).toHaveAttribute("dateTime", "2026-11-11T09:53:00Z");
    expect(time?.textContent).toMatch(/9:53/);
    expect(time).toHaveAttribute("title", expect.stringMatching(/Nov 11/));
    rerender(<Message from="assistant" sentAt="2026-11-09T09:53:00Z" now={now} timeZone="UTC"><p>Earlier.</p></Message>);
    time = container.querySelector("time");
    expect(time?.textContent).toMatch(/Nov 9/);
    expect(time?.textContent).toMatch(/9:53/);
  });

  it("uses the requested zone when comparing calendar days", () => {
    const { container } = render(<Message from="assistant" sentAt="2026-11-11T01:00:00Z" now={new Date("2026-11-11T23:00:00Z")} timeZone="Pacific/Honolulu"><p>Earlier.</p></Message>);
    expect(container.querySelector("time")?.textContent).toMatch(/Nov 10/);
  });

  it("omits missing or invalid times", () => {
    const { container, rerender } = render(<Message from="assistant" sentAt="not a date"><p>First.</p></Message>);
    expect(container.querySelector("time")).toBeNull();
    rerender(<Message from="assistant"><p>Second.</p></Message>);
    expect(container.querySelector("time")).toBeNull();
  });

  it("shows an origin and keeps a continued header visible when origin exists", () => {
    const { container } = render(<Message from="assistant" continued origin="From Slack"><p>Shared.</p></Message>);
    expect(screen.getByText("From Slack")).toBeVisible();
    expect(container.querySelector('[data-slot="message-header"]')).not.toHaveClass("sr-only");
  });

  it("shows translatable cancelled and failed status lines", () => {
    const { rerender } = render(<Message from="assistant" status="cancelled"><p>Partial.</p></Message>);
    expect(screen.getByRole("status")).toHaveTextContent("This response was cancelled. Any visible text is a saved partial response.");
    rerender(<Message from="assistant" status="cancelled" cancelledLabel="Geannuleerd"><p>Partial.</p></Message>);
    expect(screen.getByRole("status")).toHaveTextContent("Geannuleerd");
    rerender(<Message from="assistant" status="failed"><p>Partial.</p></Message>);
    expect(screen.getByRole("status")).toHaveTextContent("This response did not finish. Review what was saved before retrying.");
    rerender(<Message from="assistant" status="failed" failedLabel="Mislukt"><p>Partial.</p></Message>);
    expect(screen.getByRole("status")).toHaveTextContent("Mislukt");
  });

  it("marks streaming assistant content busy without a status line", () => {
    const { rerender } = render(<Message from="assistant" status="streaming"><p>Writing.</p></Message>);
    expect(screen.getByRole("article")).toHaveAttribute("aria-busy", "true");
    expect(screen.queryByRole("status")).toBeNull();
    rerender(<Message from="assistant"><p>Done.</p></Message>);
    expect(screen.getByRole("article")).not.toHaveAttribute("aria-busy");
  });

  it("renders assistant actions only when provided", () => {
    const { container, rerender } = render(<Message from="assistant"><p>Done.</p></Message>);
    expect(container.querySelector('[data-slot="message-actions"]')).toBeNull();
    rerender(<Message from="assistant" actions={<button type="button">Copy</button>}><p>Done.</p></Message>);
    expect(container.querySelector('[data-slot="message-actions"]')).toContainElement(screen.getByRole("button", { name: "Copy" }));
  });

  it("places the convenience copy action before custom assistant actions", () => {
    const { container } = render(<Message from="assistant" copyText="Reply" actions={<button type="button">Retry</button>}><p>Reply</p></Message>);
    const actions = container.querySelector('[data-slot="message-actions"]')!;
    expect(actions.firstElementChild).toHaveAttribute("data-slot", "message-copy-button");
    expect(within(actions as HTMLElement).getByRole("button", { name: "Copy" })).toBeInTheDocument();
    expect(actions.lastElementChild).toHaveTextContent("Retry");
  });

  it("omits convenience copy for user and streaming messages", () => {
    const { container, rerender } = render(<Message from="user" copyText="Question"><p>Question</p></Message>);
    expect(container.querySelector('[data-slot="message-copy-button"]')).toBeNull();
    rerender(<Message from="assistant" status="streaming" copyText="Partial"><p>Partial</p></Message>);
    expect(container.querySelector('[data-slot="message-copy-button"]')).toBeNull();
    expect(container.querySelector('[data-slot="message-actions"]')).toBeNull();
  });

  it("renders user content in a quiet bubble and ignores assistant-only parts", () => {
    const { container, rerender } = render(<Message from="user" avatar={<span data-testid="avatar">A</span>} actions={<button>Copy</button>} status="failed" sentAt="2026-11-11T09:53:00Z" now={now} timeZone="UTC"><p>Find the record.</p></Message>);
    const article = screen.getByRole("article");
    expect(article).toHaveAttribute("data-from", "user");
    expect(screen.getByText("You")).toHaveClass("sr-only");
    expect(container.querySelector('[data-slot="message-bubble"]')).toContainElement(screen.getByText("Find the record."));
    expect(container.querySelector('[data-slot="message-bubble"]')).toHaveClass("bg-muted", "text-foreground", "border-border-subtle");
    expect(container.querySelector('[data-slot="message-bubble"]')).not.toHaveClass("shadow-card");
    expect(container.querySelector("time")?.textContent).toMatch(/9:53/);
    expect(container.querySelector('[data-slot="message-mark"]')).toBeNull();
    expect(container.querySelector('[data-slot="message-avatar"]')).toBeNull();
    // User messages keep their actions (for example Edit) in the meta row.
    expect(container.querySelector('[data-slot="message-meta"] [data-slot="message-actions"]')).toContainElement(screen.getByRole("button", { name: "Copy" }));
    expect(screen.queryByRole("status")).toBeNull();
    expect(article).not.toHaveAttribute("aria-busy");
    rerender(<Message from="user" author="Me"><p>Again.</p></Message>);
    expect(screen.getByText("Me")).toHaveClass("sr-only");
  });

  it("forwards the root ref, className and DOM attributes", () => {
    const ref = createRef<HTMLElement>();
    render(<Message from="assistant" ref={ref} className="custom-message" data-testid="message"><p>Hi.</p></Message>);
    expect(ref.current).toBe(screen.getByTestId("message"));
    expect(ref.current).toHaveClass("group/message", "custom-message");
  });
});

describe("MessageCopyButton", () => {
  it("starts with a quiet named button and empty live status", () => {
    const { container } = render(<MessageCopyButton text="Reply" />);
    const button = screen.getByRole("button", { name: "Copy" });
    expect(button).toHaveAttribute("data-variant", "ghost");
    expect(button).toHaveAttribute("data-size", "icon-sm");
    expect(container.querySelector('[data-slot="message-copy-button"]')).toContainElement(button);
    expect(screen.getByRole("status")).toHaveAttribute("aria-live", "polite");
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("copies a string, announces success, and returns to rest after two seconds", async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    const onCopy = vi.fn();
    setClipboard(writeText);
    render(<MessageCopyButton text="Reply" onCopy={onCopy} />);
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Copy" })); });
    expect(writeText).toHaveBeenCalledExactlyOnceWith("Reply");
    expect(onCopy).toHaveBeenCalledExactlyOnceWith("copied");
    expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Copied");
    await act(async () => { await vi.advanceTimersByTimeAsync(2000); });
    expect(screen.getByRole("button", { name: "Copy" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("evaluates a text function only when pressed and restarts feedback on repeat press", async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    const text = vi.fn(() => "Exported Markdown");
    setClipboard(writeText);
    render(<MessageCopyButton text={text} />);
    expect(text).not.toHaveBeenCalled();
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Copy" })); });
    expect(text).toHaveBeenCalledOnce();
    expect(writeText).toHaveBeenCalledWith("Exported Markdown");
    await act(async () => { await vi.advanceTimersByTimeAsync(1500); });
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Copied" })); });
    await act(async () => { await vi.advanceTimersByTimeAsync(500); });
    expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument();
    await act(async () => { await vi.advanceTimersByTimeAsync(1500); });
    expect(screen.getByRole("button", { name: "Copy" })).toBeInTheDocument();
    expect(text).toHaveBeenCalledTimes(2);
  });

  it("announces a rejected copy with custom labels and calls onCopy", async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockRejectedValue(new Error("Denied"));
    const onCopy = vi.fn();
    setClipboard(writeText);
    render(<MessageCopyButton text="Reply" label="Kopjo" copiedLabel="U kopjua" failedLabel="S’u kopjua" onCopy={onCopy} />);
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Kopjo" })); });
    expect(screen.getByRole("button", { name: "S’u kopjua" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("S’u kopjua");
    expect(onCopy).toHaveBeenCalledExactlyOnceWith("failed");
    await act(async () => { await vi.advanceTimersByTimeAsync(2000); });
    expect(screen.getByRole("button", { name: "Kopjo" })).toBeInTheDocument();
  });

  it("uses a custom success label for the button and live status", async () => {
    vi.useFakeTimers();
    setClipboard(vi.fn().mockResolvedValue(undefined));
    render(<MessageCopyButton text="Reply" label="Kopjo" copiedLabel="U kopjua" />);
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Kopjo" })); });
    expect(screen.getByRole("button", { name: "U kopjua" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("U kopjua");
  });

  it("announces failure when the clipboard API is missing", async () => {
    vi.useFakeTimers();
    const onCopy = vi.fn();
    setClipboard();
    render(<MessageCopyButton text="Reply" onCopy={onCopy} />);
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Copy" })); });
    expect(screen.getByRole("button", { name: "Couldn't copy" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Couldn't copy");
    expect(onCopy).toHaveBeenCalledExactlyOnceWith("failed");
  });

  it("clears its feedback timer on unmount", async () => {
    vi.useFakeTimers();
    setClipboard(vi.fn().mockResolvedValue(undefined));
    const clearTimeout = vi.spyOn(globalThis, "clearTimeout");
    const { unmount } = render(<MessageCopyButton text="Reply" />);
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Copy" })); });
    unmount();
    expect(clearTimeout).toHaveBeenCalled();
    clearTimeout.mockRestore();
  });
});

describe("MessageMark", () => {
  it("supports a registered icon name and forwards its ref and DOM props", () => {
    const ref = createRef<HTMLSpanElement>();
    const { container } = render(<MessageMark icon="inbox" ref={ref} className="custom-mark" data-testid="mark" />);
    expect(ref.current).toBe(screen.getByTestId("mark"));
    expect(ref.current).toHaveAttribute("aria-hidden", "true");
    expect(ref.current).toHaveClass("custom-mark");
    expect(container.querySelector("svg")).toHaveClass("lucide-inbox");
  });
});

describe("MessageEditButton", () => {
  it("calls onPress and is named Edit, or the given label", () => {
    const onPress = vi.fn();
    const { rerender } = render(<MessageEditButton onPress={onPress} />);
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    expect(onPress).toHaveBeenCalledOnce();
    rerender(<MessageEditButton onPress={onPress} label="Modifier" />);
    expect(screen.getByRole("button", { name: "Modifier" })).toBeInTheDocument();
  });

  it("does not call onPress while disabled", () => {
    const onPress = vi.fn();
    render(<MessageEditButton onPress={onPress} isDisabled />);
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe("Message editing", () => {
  it("shows user actions in the end-aligned meta row", () => {
    const { container } = render(<Message from="user" sentAt="2026-11-11T09:53:00Z" now={now} timeZone="UTC" actions={<MessageEditButton onPress={() => {}} />}><p>Question</p></Message>);
    const meta = container.querySelector('[data-slot="message-meta"]')!;
    expect(meta.querySelector('[data-slot="message-actions"]')).toContainElement(screen.getByRole("button", { name: "Edit" }));
    expect(meta).toHaveClass("justify-end");
  });

  it("replaces the bubble, files and meta of a user message with its editor", () => {
    const attachments = [{ id: "one", name: "notes.md", type: "text/markdown", size: 100 }];
    const { container } = render(<Message from="user" sentAt="2026-11-11T09:53:00Z" now={now} timeZone="UTC" attachments={attachments} actions={<MessageEditButton onPress={() => {}} />} editor={<textarea aria-label="Edit message" defaultValue="Question" />}><p>Question</p></Message>);
    expect(screen.getByRole("article")).toHaveAttribute("data-editing", "true");
    expect(screen.getByRole("textbox", { name: "Edit message" })).toBeInTheDocument();
    expect(container.querySelector('[data-slot="message-editor"]')).toHaveClass("w-full");
    for (const slot of ["message-bubble", "attachment-list", "message-meta", "message-actions"]) expect(container.querySelector(`[data-slot="${slot}"]`)).toBeNull();
    expect(screen.queryByRole("button", { name: "Edit" })).toBeNull();
  });

  it("ignores the editor on an assistant message", () => {
    const { container } = render(<Message from="assistant" editor={<textarea aria-label="Edit message" />}><p>Reply</p></Message>);
    expect(screen.queryByRole("textbox", { name: "Edit message" })).toBeNull();
    expect(screen.getByRole("article")).not.toHaveAttribute("data-editing");
    expect(container.querySelector('[data-slot="message-body"]')).toHaveTextContent("Reply");
  });
});
