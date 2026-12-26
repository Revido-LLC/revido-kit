// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import type { ComponentProps } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KitProvider } from "../../providers/kit-provider";
import {
  ChatBubble, ChatComposerShell, ChatDaySeparator, ChatMessageGroup,
  ChatSystemNotice, ChatUnreadDivider,
} from "./chat";

afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });
const buildBubble = (overrides: Partial<ComponentProps<typeof ChatBubble>> = {}): ComponentProps<typeof ChatBubble> => ({
  messageId: "message-1", sender: "Jan", time: "17:57", direction: "in", text: "The preview is ready.", ...overrides,
});

describe("ChatBubble", () => {
  it("renders a focusable article with an exact accessible summary and machine-readable time", () => {
    const { container } = render(<ChatBubble {...buildBubble({ status: "read", dateTime: "2026-10-21T15:57:00Z" })} />);
    const article = screen.getByRole("article", { name: "Jan, 17:57: The preview is ready., read" });
    expect(article).toHaveAttribute("data-chat-message", "message-1");
    expect(article).toHaveAttribute("tabindex", "0");
    expect(container.querySelector("time")).toHaveAttribute("datetime", "2026-10-21T15:57:00Z");
  });

  it.each(["sending", "sent", "delivered", "read", "failed"] as const)("exposes %s delivery state without relying on color", (status) => {
    const { container } = render(<ChatBubble {...buildBubble({ direction: "out", status })} />);
    expect(screen.getByRole("article")).toHaveAccessibleName(new RegExp(`, ${status}$`));
    const delivery = container.querySelector('[data-slot="chat-delivery"]');
    expect(delivery).toHaveAttribute("data-status", status);
    expect(delivery).toHaveAccessibleName(status);
  });

  it.each([
    ["sending", "lucide-clock-3"], ["sent", "lucide-check"],
    ["delivered", "lucide-check-check"], ["read", "lucide-check-check"],
  ] as const)("uses the correct transport glyph for %s", (status, glyph) => {
    const { container } = render(<ChatBubble {...buildBubble({ direction: "out", status })} />);
    const delivery = container.querySelector('[data-slot="chat-delivery"]')!;
    const icon = delivery.querySelector(`svg.${glyph}`);
    expect(icon).not.toBeNull();
    expect(icon).toHaveClass("text-current");
    expect(icon).not.toHaveClass("text-foreground");
    // Read ticks are heavier as well as brighter, so they do not depend on colour.
    if (status === "read") { expect(delivery).toHaveClass("text-primary-text"); expect(icon).toHaveClass("[stroke-width:2.25]"); }
    else { expect(delivery).not.toHaveClass("text-primary-text"); expect(icon).not.toHaveClass("[stroke-width:2.25]"); }
  });

  it.each(["single", "first", "middle", "last"] as const)("exposes the %s grouping position for logical-corner styling", (position) => {
    render(<ChatBubble {...buildBubble({ position, direction: "out" })} />);
    expect(screen.getByRole("article")).toHaveAttribute("data-position", position);
    expect(screen.getByRole("article")).toHaveAttribute("data-direction", "out");
  });

  it("offers retry only for a failed message with a consumer retry handler", () => {
    const onRetry = vi.fn();
    const { rerender } = render(<ChatBubble {...buildBubble({ direction: "out", status: "failed", onRetry })} />);
    fireEvent.click(screen.getByRole("button", { name: "Retry sending message" }));
    expect(onRetry).toHaveBeenCalledOnce();
    rerender(<ChatBubble {...buildBubble({ status: "sent", onRetry })} />);
    expect(screen.queryByRole("button", { name: "Retry sending message" })).toBeNull();
  });

  it("aligns outgoing retry with the inline end of its bubble, including RTL", () => {
    render(<div dir="rtl"><ChatBubble {...buildBubble({ direction: "out", status: "failed", onRetry: vi.fn() })} /></div>);
    expect(screen.getByRole("button", { name: "Retry sending message" })).toHaveClass("flex", "self-end");
  });

  it("ends a link before the punctuation and brackets around it, also in a text made to be slow", () => {
    for (const [text, href] of [["(see https://example.com/a).", "https://example.com/a"], ["https://example.com/a_(b)!", "https://example.com/a_(b)"], ["https://example.com/?!", "https://example.com/"]] as const) {
      const { unmount } = render(<ChatBubble {...buildBubble({ text })} />);
      expect(screen.getByRole("link")).toHaveAttribute("href", href);
      unmount();
    }
    const from = performance.now();
    render(<ChatBubble {...buildBubble({ text: `https://example.com/${"!".repeat(30_000)}x${")".repeat(30_000)}y` })} />);
    expect(performance.now() - from).toBeLessThan(1500);
  });
  it("preserves text and line breaks, links web URLs and leaves script-looking input as text", () => {
    render(<ChatBubble {...buildBubble({ text: "First line\nVisit https://revido.co/preview\n<script>alert(1)</script> javascript:alert(1)" })} />);
    expect(screen.getByRole("link", { name: /^https:\/\/revido.co\/preview/ })).toHaveAttribute("href", "https://revido.co/preview");
    expect(screen.getByRole("article").textContent).toContain("First line\nVisit");
    expect(document.querySelector("script")).toBeNull();
    expect(document.querySelector('a[href^="javascript:"]')).toBeNull();
  });

  it("uses rich children in place of the default plain text renderer", () => {
    render(<ChatBubble {...buildBubble()}><p><strong>Rich reply</strong></p></ChatBubble>);
    expect(screen.getByText("Rich reply").tagName).toBe("STRONG");
    expect(screen.queryByText("The preview is ready.")).toBeNull();
  });

  it("shows edited metadata and lets consumers override the complete article label", () => {
    render(<ChatBubble {...buildBubble({ edited: true })} aria-label="Custom message description" />);
    expect(screen.getByRole("article", { name: "Custom message description" })).toBeInTheDocument();
    expect(screen.getByText("edited")).toBeVisible();
  });

  it("opens a quoted message by its original id and keeps its snippet text safe", () => {
    const onQuoteClick = vi.fn();
    render(<ChatBubble {...buildBubble({ quote: { messageId: "original", sender: "Ada", text: "<b>Original preview</b>" }, onQuoteClick })} />);
    fireEvent.click(screen.getByRole("button", { name: "Reply to Ada: <b>Original preview</b>" }));
    expect(onQuoteClick).toHaveBeenCalledWith("original");
    expect(screen.getByText("<b>Original preview</b>").querySelector("b")).toBeNull();
  });

  it("does not render a dead quote control without a quote click callback", () => {
    render(<ChatBubble {...buildBubble({ quote: { messageId: "original", sender: "Ada", text: "Original" } })} />);
    expect(screen.getByText("Original")).toBeVisible();
    expect(screen.queryByRole("button", { name: /Reply to Ada/ })).toBeNull();
  });

  it("names reaction counts and exposes the selected state on actionable chips", () => {
    const onPress = vi.fn();
    render(<ChatBubble {...buildBubble({ reactions: [{ emoji: "👍", count: 2, selected: true, onPress }, { emoji: "🎉", count: 1 }] })} />);
    const reaction = screen.getByRole("button", { name: "👍, 2 reactions" });
    expect(reaction).toHaveAttribute("aria-pressed", "true");
    // Regression: the pressed state used a translucent fill, so reactions looked see-through over the chat.
    expect(reaction.className).toContain("aria-pressed:bg-background-raised");
    expect(reaction.className).not.toMatch(/(^|\s)(aria-pressed:)?bg-(primary-subtle|background-active)(\s|$)/);
    fireEvent.click(reaction);
    expect(onPress).toHaveBeenCalledOnce();
    expect(screen.getByLabelText("🎉, 1 reactions")).toBeInTheDocument();
  });

  it("reserves wrapped reaction height minus the eight-pixel overlap", () => {
    let height = 24;
    let resize!: ResizeObserverCallback;
    vi.stubGlobal("ResizeObserver", class {
      constructor(callback: ResizeObserverCallback) { resize = callback; }
      observe() {}
      disconnect() {}
    });
    const original = Element.prototype.getBoundingClientRect;
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
      return this.getAttribute("data-slot") === "chat-reactions" ? { height } as DOMRect : original.call(this);
    });
    const { container } = render(<ChatBubble {...buildBubble({ reactions: [
      { emoji: "👍", count: 5 }, { emoji: "🎉", count: 4 }, { emoji: "❤️", count: 3 }, { emoji: "🙌", count: 2 },
    ] })} />);
    const space = container.querySelector('[data-slot="chat-reaction-space"]')!;
    expect(space).toHaveClass("relative");
    expect(space).toHaveStyle({ paddingBottom: "16px" });
    height = 48;
    act(() => resize([], {} as ResizeObserver));
    expect(space).toHaveStyle({ paddingBottom: "40px" });
    expect(container.querySelector('[data-slot="chat-reactions"]')).toHaveClass("flex-wrap");
  });

  it("opens images and documents through named actions and exposes file size", () => {
    const onImage = vi.fn();
    const onDocument = vi.fn();
    render(<ChatBubble {...buildBubble({ attachments: [
      { id: "image", kind: "image", src: "/preview.webp", alt: "Homepage preview", onOpen: onImage },
      { id: "document", kind: "document", name: "Proposal.pdf", size: "240 KB", onOpen: onDocument },
    ] })} />);
    expect(screen.getByRole("img", { name: "Homepage preview" })).toHaveAttribute("src", "/preview.webp");
    fireEvent.click(screen.getByRole("button", { name: "Open Homepage preview" }));
    fireEvent.click(screen.getByRole("button", { name: "Open Proposal.pdf" }));
    expect(onImage).toHaveBeenCalledOnce();
    expect(onDocument).toHaveBeenCalledOnce();
    expect(screen.getByText("240 KB")).toBeVisible();
  });

  it("renders one through four media items with individual accessible names", () => {
    render(<ChatBubble {...buildBubble({ attachments: Array.from({ length: 4 }, (_, index) => ({
      id: `image-${index}`, kind: "image" as const, src: `/image-${index}.webp`, alt: `Preview ${index + 1}`,
    })) })} />);
    expect(screen.getAllByRole("img")).toHaveLength(4);
  });

  it("hides nonpositive reaction counts rather than presenting empty controls", () => {
    render(<ChatBubble {...buildBubble({ reactions: [{ emoji: "👍", count: 0, onPress: vi.fn() }, { emoji: "🎉", count: -1 }] })} />);
    expect(screen.queryByLabelText(/reactions/)).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("supports consumer voice and video controls and an unavailable media fallback", () => {
    render(<ChatBubble {...buildBubble({ attachments: [
      { id: "audio", kind: "audio", label: "Voice note", children: <button>Play voice note</button> },
      { id: "video", kind: "video", label: "Walkthrough", children: <button>Play walkthrough</button> },
      { id: "missing", kind: "unavailable" },
    ] })} />);
    expect(screen.getByRole("button", { name: "Play voice note" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Play walkthrough" })).toBeVisible();
    expect(screen.getByText("Media unavailable")).toBeVisible();
  });

  it("replaces a broken image with an unavailable state and recovers for a new source", () => {
    const { rerender } = render(<ChatBubble {...buildBubble({ attachments: [{ id: "image", kind: "image", src: "/broken.webp", alt: "Preview" }] })} />);
    fireEvent.error(screen.getByRole("img", { name: "Preview" }));
    expect(screen.queryByRole("img", { name: "Preview" })).toBeNull();
    expect(screen.getByText("Media unavailable")).toBeVisible();
    rerender(<ChatBubble {...buildBubble({ attachments: [{ id: "image", kind: "image", src: "/recovered.webp", alt: "Preview" }] })} />);
    expect(screen.getByRole("img", { name: "Preview" })).toHaveAttribute("src", "/recovered.webp");
  });

  it("explains unavailable voice and video media while retaining the consumer label", () => {
    render(<ChatBubble {...buildBubble({ attachments: [
      { id: "voice", kind: "audio", label: "Voice note", unavailable: true, children: <button>Play voice note</button> },
      { id: "video", kind: "video", label: "Walkthrough" },
    ] })} />);
    expect(screen.getByText("Voice note · Media unavailable")).toBeVisible();
    expect(screen.getByText("Walkthrough · Media unavailable")).toBeVisible();
    expect(screen.queryByRole("button", { name: "Play voice note" })).toBeNull();
  });

  it("replaces deleted content, quotes and attachments with a clear placeholder", () => {
    render(<ChatBubble {...buildBubble({ deleted: true, quote: { messageId: "old", sender: "Ada", text: "Private quote" }, attachments: [{ id: "file", kind: "document", name: "Private.pdf" }] })}><strong>Private content</strong></ChatBubble>);
    expect(screen.getByText("This message was deleted")).toBeVisible();
    expect(screen.queryByText("Private content")).toBeNull();
    expect(screen.queryByText("Private quote")).toBeNull();
    expect(screen.queryByText("Private.pdf")).toBeNull();
    expect(screen.getByRole("article")).toHaveAccessibleName(/This message was deleted/);
  });

  it("uses a safe unsupported placeholder", () => {
    render(<ChatBubble {...buildBubble({ unsupported: true, text: "Raw integration payload" })} />);
    expect(screen.getByText("Unsupported message")).toBeVisible();
    expect(screen.queryByText("Raw integration payload")).toBeNull();
  });

  it("keeps the actions available to keyboard users in a separate layout slot", () => {
    const { container } = render(<ChatBubble {...buildBubble({ actions: <button>Reply</button> })} />);
    const actions = container.querySelector('[data-slot="chat-actions"]');
    expect(actions).toBeInTheDocument();
    expect(within(actions as HTMLElement).getByRole("button", { name: "Reply" })).toBeInTheDocument();
  });

  it("reveals initially quiet actions on article hover or keyboard focus at every viewport size", () => {
    const { container } = render(<ChatBubble {...buildBubble({ actions: <button>Reply</button> })} />);
    const article = screen.getByRole("article");
    const actions = container.querySelector('[data-slot="chat-actions"]');
    expect(actions).toHaveClass("opacity-0", "group-focus-within/chat:opacity-100");
    expect(actions).not.toHaveClass("opacity-100");
    expect(article).not.toHaveAttribute("data-hovered");
    fireEvent.pointerEnter(article, { pointerType: "mouse" });
    fireEvent.mouseEnter(article);
    expect(article).toHaveAttribute("data-hovered");
    fireEvent.pointerLeave(article, { pointerType: "mouse" });
    fireEvent.mouseLeave(article);
    expect(article).not.toHaveAttribute("data-hovered");
    act(() => { article.focus(); });
    expect(article).toHaveFocus();
    const reply = screen.getByRole("button", { name: "Reply" });
    act(() => { reply.focus(); });
    expect(reply).toHaveFocus();
  });

  it("updates visible and accessible Kit copy with provider messages", () => {
    render(<KitProvider motion={false} locale="nl-NL" messages={{
      "edited": "bewerkt", "read": "gelezen", "Retry sending message": "Bericht opnieuw verzenden",
      "{sender}, {time}: {text}, {status}": "{sender} om {time}: {text}, {status}",
    }}><ChatBubble {...buildBubble({ edited: true, status: "read" })} /></KitProvider>);
    expect(screen.getByRole("article", { name: "Jan om 17:57: The preview is ready., gelezen" })).toBeInTheDocument();
    expect(screen.getByText("bewerkt")).toBeVisible();
  });

  it("updates accessible names when the provider changes language, including RTL locales", () => {
    const { rerender } = render(<KitProvider motion={false} locale="en-GB"><ChatBubble {...buildBubble({ status: "read" })} /></KitProvider>);
    expect(screen.getByRole("article")).toHaveAccessibleName(/, read$/);
    rerender(<KitProvider motion={false} locale="ar" messages={{
      "read": "مقروء", "{sender}, {time}: {text}, {status}": "{sender}، {time}: {text}، {status}",
    }}><ChatBubble {...buildBubble({ status: "read" })} /></KitProvider>);
    expect(screen.getByRole("article")).toHaveAccessibleName("Jan، 17:57: The preview is ready.، مقروء");
    expect(screen.getByRole("img", { name: "مقروء" })).toBeInTheDocument();
    expect(screen.queryByRole("img", { name: "read" })).toBeNull();
  });
});

describe("ChatBubble look", () => {
  const surface = (container: HTMLElement) => container.querySelector('[data-slot="chat-bubble"]')!;

  it("gives incoming, outgoing, success and neutral bubbles their own colours", () => {
    const look = (props: Partial<ComponentProps<typeof ChatBubble>>) => {
      const { container, unmount } = render(<ChatBubble {...buildBubble(props)} />);
      const value = surface(container).getAttribute("data-bubble");
      unmount();
      return value;
    };
    expect(look({ direction: "in", tone: "success" })).toBe("in");
    expect(look({ direction: "out" })).toBe("out");
    expect(look({ direction: "out", tone: "success" })).toBe("success");
    expect(look({ direction: "out", tone: "neutral" })).toBe("in");
  });

  it("shows the time on a photo without words, and below it with a caption", () => {
    const attachments = [{ id: "image", kind: "image" as const, src: "/photo.webp", alt: "Doorstep" }];
    const { container, rerender } = render(<ChatBubble {...buildBubble({ text: "", attachments })} />);
    expect(container.querySelector(".chat-scrim")).toHaveTextContent("17:57");
    rerender(<ChatBubble {...buildBubble({ text: "Here?", attachments })} />);
    expect(container.querySelector(".chat-scrim")).toBeNull();
    expect(container.querySelector('[data-slot="chat-body"]')).toHaveTextContent("Here?");
  });

  it("shows up to three emoji large, but not digits or emoji beside words", () => {
    const isLarge = (text: string) => {
      const { container, unmount } = render(<ChatBubble {...buildBubble({ text })} />);
      const large = container.querySelector(".chat-text-emoji") !== null;
      unmount();
      return large;
    };
    for (const text of ["👍", "❤️ 🎉", "👨‍👩‍👧", "🇳🇱"]) expect(isLarge(text), text).toBe(true);
    for (const text of ["12", "ok 👍", "👍👍👍👍", ""]) expect(isLarge(text), text).toBe(false);
  });

  it("says a failed message failed, with or without a retry", () => {
    const { container } = render(<ChatBubble {...buildBubble({ direction: "out", status: "failed" })} />);
    expect(container.querySelector('[data-slot="chat-failed"]')).toHaveTextContent("failed");
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("ChatBubble draft", () => {
  it("says it was not sent, has no time or ticks, and keeps its actions below the bubble", () => {
    const ref = { current: null as HTMLElement | null };
    const { container } = render(<ChatBubble messageId="d" sender="You" direction="out" status="draft" text="Prepared" ref={ref} footer={<button>Send</button>} />);
    expect(ref.current).toBe(screen.getByRole("article", { name: "You: Prepared, Not sent" }));
    expect(screen.getByText("Not sent")).toBeVisible();
    expect(container.querySelector('[data-slot="chat-delivery"], time')).toBeNull();
    const bubble = container.querySelector('[data-slot="chat-bubble"]')!;
    expect(bubble).toHaveAttribute("data-bubble", "draft");
    expect(bubble).not.toContainElement(screen.getByRole("button", { name: "Send" }));
  });

  it("takes its own label and heading, and opens from its text", () => {
    const onOpen = vi.fn();
    render(<ChatBubble messageId="d" sender="You" direction="out" status="draft" header="Reply ready" draftLabel="not sent yet" text="Prepared" onOpen={onOpen} openLabel="Edit reply" />);
    expect(screen.getByRole("article")).toHaveAccessibleName("You: Prepared, not sent yet");
    expect(screen.getByText("Reply ready")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Edit reply" }));
    expect(onOpen).toHaveBeenCalledOnce();
  });
});

describe("ChatMessageGroup", () => {
  it("shows incoming sender and avatar once for multiple bubbles", () => {
    const { container } = render(<ChatMessageGroup direction="in" sender="Jan"><ChatBubble {...buildBubble()} /><ChatBubble {...buildBubble({ messageId: "message-2", text: "Second message" })} /></ChatMessageGroup>);
    expect(screen.getAllByText("Jan")).toHaveLength(1);
    expect(container.querySelectorAll('[data-slot="avatar"]')).toHaveLength(1);
    // The sender text/article already names Jan; repeating the decorative avatar is noisy.
    expect(container.querySelector('[data-slot="avatar"]')).toHaveAttribute("aria-hidden", "true");
    expect(screen.getAllByRole("article")).toHaveLength(2);
  });

  it("can suppress sender chrome in a one-to-one thread", () => {
    render(<ChatMessageGroup direction="in" sender="Jan" showSender={false}><ChatBubble {...buildBubble()} /></ChatMessageGroup>);
    expect(screen.queryByText("Jan")).toBeNull();
    expect(screen.queryByRole("img", { name: "Jan" })).toBeNull();
    expect(screen.getByRole("article")).toHaveAccessibleName(/^Jan,/);
  });

  it("renders a consumer-provided outgoing origin once", () => {
    render(<ChatMessageGroup direction="out" sender="You" originLabel="You · via phone"><ChatBubble {...buildBubble({ direction: "out" })} /><ChatBubble {...buildBubble({ direction: "out", messageId: "message-2" })} /></ChatMessageGroup>);
    expect(screen.getAllByText("You · via phone")).toHaveLength(1);
  });
});

describe("ChatDaySeparator", () => {
  it("keeps the sticky day pill above controls without a full-width opaque band", () => {
    const { container } = render(<ChatDaySeparator>Today</ChatDaySeparator>);
    expect(screen.getByText("Today")).toBeVisible();
    expect(container.querySelector('[data-slot="chat-day-separator"]')).toHaveClass("sticky", "top-0", "z-sticky", "pointer-events-none", "py-1.5");
  });
});

describe("ChatUnreadDivider", () => {
  it("uses singular and plural English defaults", () => {
    const { rerender } = render(<ChatUnreadDivider count={1} />);
    expect(screen.getByText("1 new message")).toBeVisible();
    rerender(<ChatUnreadDivider count={3} />);
    expect(screen.getByText("3 new messages")).toBeVisible();
  });
});

describe("ChatSystemNotice", () => {
  it("keeps consumer-owned event copy outside message articles", () => {
    render(<ChatSystemNotice>Chat shared with the team</ChatSystemNotice>);
    expect(screen.getByText("Chat shared with the team")).toBeVisible();
    expect(screen.queryByRole("article")).toBeNull();
  });
});

describe("ChatComposerShell", () => {
  it("renders each consumer-owned action/editor slot without owning send behavior", () => {
    const onSend = vi.fn();
    const { container } = render(<ChatComposerShell leading={<button>Attach</button>} editor={<textarea aria-label="Message" />} trailing={<button onClick={onSend}>Send</button>} />);
    expect(screen.getByRole("textbox", { name: "Message" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Attach" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(onSend).toHaveBeenCalledOnce();
    expect(container.querySelector('[data-slot="chat-composer-shell"]')).toHaveClass("sticky", "bottom-0");
  });
});
