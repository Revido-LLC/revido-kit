// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KitProvider } from "../../providers/kit-provider";
import { ChatReplyPreview } from "./chat-reply-preview";
afterEach(cleanup);
describe("ChatReplyPreview", () => {
  it("renders a localized reply snippet and named media icon with cancellation", () => {
    const onCancel = vi.fn();
    render(<KitProvider messages={{ "Replying to {sender}": "Reageren op {sender}", "Cancel reply": "Antwoord annuleren", Photo: "Foto" }}><ChatReplyPreview sender="Jan" text="A preview" media="image" onCancel={onCancel} /></KitProvider>);
    expect(screen.getByRole("group", { name: "Reageren op Jan" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Foto" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Antwoord annuleren" })); expect(onCancel).toHaveBeenCalledOnce();
  });
  it("supports editing and explicit label overrides without reply wording", () => {
    render(<ChatReplyPreview variant="edit" text="Old draft" label="Bericht bewerken" cancelLabel="Annuleren" onCancel={vi.fn()} />);
    expect(screen.getByRole("group", { name: "Bericht bewerken" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Annuleren" })).toBeInTheDocument();
    expect(screen.queryByText(/Replying/)).toBeNull();
  });
});
