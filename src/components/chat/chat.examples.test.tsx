// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ChatThreadExample, examples, meta } from "./chat.examples";

afterEach(cleanup);

describe("ChatThread examples", () => {
  it("registers the family as a beta Kit component with keyboard and token guidance", () => {
    expect(meta.component).toBe("ChatThread");
    expect(meta.status).toBe("beta");
    expect(meta.keyboard?.join(" ")).toMatch(/Arrow|Up|Down/i);
    expect(meta.tokens).toContain("primary-subtle");
    expect(examples.length).toBeGreaterThanOrEqual(3);
    expect(examples.length).toBeLessThanOrEqual(5);
  });

  it("renders every documented example independently without app context", () => {
    for (const example of examples) {
      const { container, unmount } = render(<>{example.render()}</>);
      expect(container.querySelector('[data-slot^="chat-"]'), example.name).not.toBeNull();
      expect(example.code, example.name).toBeTruthy();
      unmount();
    }
  });

  it("demonstrates mixed conversation affordances, media, system and unread boundaries", () => {
    const { container } = render(<>{examples.map((example) => <section key={example.name}>{example.render()}</section>)}</>);
    for (const slot of ["chat-day-separator", "chat-message-group", "chat-unread-divider", "chat-system-notice"]) {
      expect(container.querySelector(`[data-slot="${slot}"]`), slot).not.toBeNull();
    }
    for (const status of ["read", "failed"]) {
      expect(container.querySelector(`[data-slot="chat-delivery"][data-status="${status}"]`), status).not.toBeNull();
    }
    expect(screen.getAllByRole("article").length).toBeGreaterThan(5);
    expect(screen.getAllByRole("img").length).toBeGreaterThan(0);
    expect(screen.getAllByText(/This message was deleted|Dit bericht is verwijderd/).length).toBeGreaterThan(0);
  });

  it("demonstrates loading, quote navigation, reaction toggling and retry with local state", async () => {
    const { container } = render(<ChatThreadExample />);
    const initialCount = screen.getAllByRole("article").length;
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Load older messages" })); });
    expect(screen.getAllByRole("article")).toHaveLength(initialCount + 1);
    fireEvent.click(screen.getByRole("button", { name: "Reply to You: Let's keep the navigation simple." }));
    expect(container.querySelector('[data-chat-message="yes"]')).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "🙌, 2 reactions" }));
    expect(screen.getByRole("button", { name: "🙌, 1 reactions" })).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(screen.getByRole("button", { name: "Retry sending message" }));
    expect(screen.queryByRole("button", { name: "Retry sending message" })).toBeNull();
    expect(container.querySelector('[data-chat-message="failed"] [data-slot="chat-delivery"]')).toHaveAttribute("data-status", "read");
  });

  it("provides localized Dutch copy and appends a composed message", () => {
    render(<ChatThreadExample nl />);
    expect(screen.getByRole("log", { name: "Chatberichten" })).toBeInTheDocument();
    expect(screen.getByText("Vandaag")).toBeVisible();
    expect(screen.getByText("Gisteren")).toBeVisible();
    expect(screen.getByText("Dit bericht is verwijderd")).toBeVisible();
    expect(screen.getByRole("button", { name: "Bericht opnieuw verzenden" })).toBeVisible();
    const editor = screen.getByRole("textbox", { name: "Bericht" });
    const send = screen.getByRole("button", { name: "Bericht verzenden" });
    expect(send).toBeDisabled();
    fireEvent.change(editor, { target: { value: "Bedankt voor de update!" } });
    fireEvent.click(send);
    expect(screen.getByRole("article", { name: /Jij, .*Bedankt voor de update!.*gelezen/ })).toBeInTheDocument();
    expect(editor).toHaveValue("");
  });

  it("opens the attachment preview as a named dialog and closes with Escape", async () => {
    render(<ChatThreadExample />);
    fireEvent.click(screen.getByRole("button", { name: "Open Onboarding.pdf" }));
    const dialog = screen.getByRole("dialog", { name: "Attachment preview" });
    expect(dialog).toHaveAccessibleDescription(/Local example preview/);
    expect(screen.getByRole("img", { name: "Welcome screen wireframe" })).toBeVisible();
    fireEvent.keyDown(dialog, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Attachment preview" })).toBeNull());
  });
});
