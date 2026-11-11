// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KitProvider } from "../../providers/kit-provider";
import { ChatBubble } from "./chat";
import { ChatMessageActions, type ChatMessageActionsProps } from "./chat-message-actions";
afterEach(() => { cleanup(); vi.useRealTimers(); });
function Fixture(props: ChatMessageActionsProps) {
  return <ChatBubble messageId="m" sender="Jan" time="12:00" direction="in" text="Hi" actions={<ChatMessageActions {...props} />} />;
}
describe("ChatMessageActions", () => {
  it("invokes quick actions and consumer menu items", async () => {
    const onReply = vi.fn(), onReact = vi.fn(), copy = vi.fn();
    render(<Fixture onReply={onReply} onReact={onReact} items={[{ id: "copy", label: "Copy", onPress: copy }]} />);
    fireEvent.click(screen.getByRole("button", { name: "React" }));
    fireEvent.click(screen.getByRole("button", { name: "Reply" }));
    expect(onReact).toHaveBeenCalledOnce(); expect(onReply).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "More message actions" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Copy" }));
    expect(copy).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });
  it("keeps disabled reasons accessible and prevents activation", async () => {
    const action = vi.fn();
    render(<Fixture onReply={action} replyDisabled replyDisabledReason="Only team members can reply" items={[{ id: "delete", label: "Delete", onPress: action, disabled: true, disabledReason: "Message is locked" }]} />);
    const reply = screen.getByRole("button", { name: "Reply" });
    expect(reply).toHaveAttribute("aria-disabled", "true");
    expect(reply).toHaveAccessibleDescription("Only team members can reply");
    fireEvent.click(reply); expect(action).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "More message actions" }));
    const item = await screen.findByRole("menuitem", { name: /Delete/ });
    expect(item).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByText("Message is locked")).toBeInTheDocument();
    fireEvent.click(item); expect(action).not.toHaveBeenCalled();
  });
  it("limits optional shortcuts to the focused article, ignoring nested controls and modifiers", () => {
    const reply = vi.fn(), edit = vi.fn();
    render(<Fixture onReply={reply} replyShortcut onEditShortcut={edit} />);
    const article = screen.getByRole("article");
    fireEvent.keyDown(article, { key: "r" }); fireEvent.keyDown(article, { key: "E" });
    expect(reply).toHaveBeenCalledOnce(); expect(edit).toHaveBeenCalledOnce();
    fireEvent.keyDown(screen.getByRole("button", { name: "Reply" }), { key: "r" });
    fireEvent.keyDown(article, { key: "r", ctrlKey: true });
    expect(reply).toHaveBeenCalledOnce();
  });
  it("opens the full action menu on touch hold, cancels on movement and short presses", async () => {
    vi.useFakeTimers();
    render(<Fixture onReply={vi.fn()} onReact={vi.fn()} items={[{ id: "copy", label: "Copy", onPress: vi.fn() }]} />);
    const article = screen.getByRole("article");
    fireEvent.pointerDown(article, { pointerType: "touch", clientX: 1, clientY: 1 });
    fireEvent.pointerMove(article, { pointerType: "touch", clientX: 50, clientY: 1 });
    act(() => vi.advanceTimersByTime(600));
    expect(screen.queryByRole("menu")).toBeNull();
    fireEvent.pointerDown(article, { pointerType: "touch", clientX: 1, clientY: 1 }); fireEvent.pointerUp(article);
    act(() => vi.advanceTimersByTime(600)); expect(screen.queryByRole("menu")).toBeNull();
    fireEvent.pointerDown(article, { pointerType: "touch", clientX: 1, clientY: 1 });
    await act(async () => { vi.advanceTimersByTime(600); });
    expect(screen.getByRole("menu", { name: "Message actions" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "React" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Copy" })).toBeInTheDocument();
  });
  it("inherits translations while honoring explicit labels", () => {
    render(<KitProvider messages={{ Reply: "Antwoorden", React: "Reageren", "Message actions": "Berichtacties" }}><Fixture onReply={vi.fn()} onReact={vi.fn()} reactLabel="Emoji kiezen" /></KitProvider>);
    expect(screen.getByRole("group", { name: "Berichtacties" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Antwoorden" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Emoji kiezen" })).toBeInTheDocument();
  });
});
