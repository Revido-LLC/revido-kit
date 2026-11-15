// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Message } from "./message";
import { MessageGroup, groupConversationTurns } from "./message-group";
import { KitMessagesProvider } from "../../providers/kit-messages";

afterEach(cleanup);

describe("assistant turn groups", () => {
  it("splits at users, model changes inside a turn, and inherited versus live messages", () => {
    const groups = groupConversationTurns([
      { id: "u1", from: "user" as const },
      { id: "a1", from: "assistant" as const, model: "sonnet" },
      { id: "a2", from: "assistant" as const, model: "sonnet" },
      { id: "a3", from: "assistant" as const, model: "flash" },
      { id: "a4", from: "assistant" as const, model: "flash", inherited: true },
      { id: "u2", from: "user" as const },
      { id: "a5", from: "assistant" as const, model: "flash" },
    ]);
    expect(groups.map((group) => group.items.map((item) => item.id))).toEqual([["u1"], ["a1", "a2"], ["a3"], ["a4"], ["u2"], ["a5"]]);
    expect(groups.map((group) => group.modelChanged)).toEqual([false, false, true, false, false, false]);
  });

  it("copies three messages in reading order while retaining each message's own Copy and model", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    render(<MessageGroup copyTexts={["First", () => "[Acme Mobile App](https://example.test/acme)", "Final"]} model="Claude Sonnet 5">
      <Message from="assistant" author="Rev" model="Claude Sonnet 5" meta="floating" hideTimeRow copyText="First">First</Message>
      <Message from="assistant" author="Rev" model="Claude Sonnet 5" meta="floating" hideTimeRow continued copyText="[Acme Mobile App](https://example.test/acme)">Acme Mobile App</Message>
      <Message from="assistant" author="Rev" model="Claude Sonnet 5" meta="floating" hideTimeRow continued copyText="Final">Final</Message>
    </MessageGroup>);
    expect(screen.getAllByRole("button", { name: "Copy" })).toHaveLength(3);
    fireEvent.click(screen.getByRole("button", { name: "Copy answer" }));
    expect(writeText).toHaveBeenCalledWith("First\n\n[Acme Mobile App](https://example.test/acme)\n\nFinal");
    fireEvent.click(screen.getAllByRole("button", { name: "Copy" })[1]!);
    expect(writeText).toHaveBeenLastCalledWith("[Acme Mobile App](https://example.test/acme)");
    expect(screen.getAllByText("Claude Sonnet 5")).toHaveLength(4);
  });

  it("puts the model notice before a new group", () => {
    const { container } = render(<MessageGroup modelNotice="Now answering with Claude Sonnet 5"><Message from="assistant">Answer</Message></MessageGroup>);
    expect(container.querySelector('[data-slot="message-group"]')?.firstElementChild).toHaveAttribute("data-slot", "chat-system-notice");
  });
  it("floats the group time and actions without reserving a footer row", () => {
    const { container } = render(<MessageGroup sentAt="2026-11-11T09:53:00Z" now={new Date("2026-11-11T12:00:00Z")} timeZone="UTC" model="DeepSeek Flash"><Message from="assistant" hideTimeRow>Answer</Message></MessageGroup>);
    const meta = container.querySelector('[data-slot="message-group-meta"]');
    expect(meta).toHaveAttribute("role", "group");
    expect(meta).toHaveAttribute("aria-label", "Answer actions");
    expect(meta).toHaveClass("absolute", "bottom-0", "translate-y-[calc(100%+0.25rem)]", "opacity-0", "group-focus-within/message-group:opacity-100");
    expect(meta).not.toHaveClass("pointer-coarse:static");
    expect(container.querySelector('[data-slot="message-group"]')).toHaveClass("gap-9");
    expect(meta?.querySelector("time")).toHaveAttribute("datetime", "2026-11-11T09:53:00Z");
    expect(meta?.querySelector("time")).toHaveTextContent("9:53 AM");
  });
  it("toggles the group toolbar on touch and closes it outside", () => {
    const { container } = render(<><MessageGroup copyTexts={["Answer"]}><Message from="assistant">Answer</Message></MessageGroup><button>Outside</button></>);
    const group = container.querySelector('[data-slot="message-group"]')!;
    const meta = container.querySelector('[data-slot="message-group-meta"]')!;
    fireEvent.pointerDown(group, { pointerType: "touch", pointerId: 1, clientX: 20, clientY: 30 });
    fireEvent.pointerUp(group, { pointerType: "touch", pointerId: 1, clientX: 20, clientY: 30 });
    expect(meta).toHaveAttribute("data-touch-open", "true");
    fireEvent.pointerDown(screen.getByRole("button", { name: "Outside" }), { pointerType: "touch" });
    expect(meta).not.toHaveAttribute("data-touch-open");
  });
  it("hides group actions while a reply is streaming", () => {
    const { container } = render(<MessageGroup copyTexts={["Partial"]} model="Claude Sonnet 5"><Message from="assistant" status="streaming">Partial</Message></MessageGroup>);
    expect(container.querySelector('[data-slot="message-group-meta"]')).toBeNull();
    expect(container.querySelector('[data-slot="message-meta"]')).toBeNull();
  });
  it("uses the Kit message catalog for its default group action", () => {
    render(<KitMessagesProvider messages={{ "Copy answer": "Kopjo përgjigjen" }}><MessageGroup copyTexts={["Answer"]}><Message from="assistant">Answer</Message></MessageGroup></KitMessagesProvider>);
    expect(screen.getByRole("button", { name: "Kopjo përgjigjen" })).toBeInTheDocument();
  });
  it("floats the turn's actions at the bottom start of the answer, not above it", () => {
    const { container } = render(<MessageGroup model="Claude Sonnet 5" sentAt="2026-11-14T12:58:00Z"><Message from="assistant">Answer</Message></MessageGroup>);
    const meta = container.querySelector('[data-slot="message-group-meta"]')!;
    expect(meta).toHaveClass("start-0", "bottom-0");
    expect(meta).not.toHaveClass("top-0", "end-0");
  });
});
