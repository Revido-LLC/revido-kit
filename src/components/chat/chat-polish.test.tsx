// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ChatBubble, ChatComposerShell, ChatMessageGroup } from "./chat";
import { ChatThread } from "./chat-thread";
afterEach(cleanup);
const bubble = () => <ChatBubble messageId="m" sender="Jan" time="12:00" direction="in" text="Hi" />;
describe("ChatBubble", () => {
  it("reserves inline metadata without a float or paragraph block", () => {
    const { container } = render(bubble());
    expect(container.querySelector('[data-slot="chat-meta-reserve"]')).not.toBeNull();
    expect(container.querySelector('[data-slot="chat-meta"]')).not.toHaveClass("float-end");
    expect(container.querySelector('[data-slot="chat-body"] p')).toBeNull();
  });
  it("exposes selected/highlighted states and the reaction callback", () => {
    const onReactionClick = vi.fn();
    render(<ChatBubble messageId="m" sender="Jan" time="12:00" direction="in" highlighted selected reactions={[{ emoji: "👍", count: 1 }]} onReactionClick={onReactionClick} />);
    expect(screen.getByRole("article")).toHaveAttribute("data-selected", "true");
    expect(screen.getByRole("article")).toHaveAttribute("data-highlighted", "true");
    fireEvent.click(screen.getByRole("button", { name: "👍, 1 reactions" }));
    expect(onReactionClick).toHaveBeenCalledWith(expect.objectContaining({ emoji: "👍" }));
  });
});
describe("ChatThread", () => {
  it("hides incoming attribution throughout direct threads even through wrappers", () => {
    const { container } = render(<ChatThread variant="direct" messageIds={["m"]}><section><ChatMessageGroup sender="Jan" direction="in" showSender>{bubble()}</ChatMessageGroup></section></ChatThread>);
    expect(container.querySelector('[data-slot="chat-sender"]')).toBeNull();
    expect(screen.getByRole("article")).toHaveAccessibleName(/Jan/);
  });
});
describe("ChatComposerShell", () => {
  it("places the top slot above the input row", () => {
    const { container } = render(<ChatComposerShell top={<div>Reply preview</div>} editor={<input aria-label="Message" />} />);
    expect(container.querySelector('[data-slot="chat-composer-top"]')).toHaveTextContent("Reply preview");
  });
});

it("supports consumer-owned rich content and slots with exactly one inbound accent",()=>{
 const {container}=render(<ChatBubble messageId="email" sender="Customer" time="10:32" direction="in" accent header="Customer" media={<span>Attachment</span>} footer="Delivery details"><p>Safe rich body</p></ChatBubble>);
 const surface=container.querySelector('[data-slot="chat-bubble"]');expect(surface).toHaveClass("border-s-3","border-s-primary");expect(container.querySelector('[data-slot="chat-header"]')).toHaveTextContent("Customer");expect(container.querySelector('[data-slot="chat-media"]')).toHaveTextContent("Attachment");expect(container.querySelector('[data-slot="chat-body"]')).toHaveTextContent("Safe rich body");expect(container.querySelector('[data-slot="chat-footer"]')).toHaveTextContent("Delivery details");
});
it("chooses outgoing semantic tone without requiring a transport or application context",()=>{
 const {container}=render(<ChatBubble messageId="out" sender="Team" time="10:32" direction="out" tone="success" text="Reply"/>);expect(container.querySelector('[data-slot="chat-bubble"]')).toHaveAttribute("data-bubble","success");
});

it.each(["deleted","unsupported"] as const)("suppresses every original slot for %s messages",state=>{const {container}=render(<ChatBubble messageId="gone" sender="Customer" time="10:32" direction="in" {...{[state]:true}} header="Private subject" footer="Private action" media="Private attachment" text="Private message"/>); expect(container).not.toHaveTextContent("Private");});
