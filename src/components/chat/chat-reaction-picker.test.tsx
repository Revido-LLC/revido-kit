// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KitProvider } from "../../providers/kit-provider";
import { Button } from "../button/button";
import { PopoverTrigger } from "../popover/popover";
import { ChatReactionPicker } from "./chat-reaction-picker";
afterEach(cleanup);
describe("ChatReactionPicker", () => {
  it("highlights the current reaction and removes it when chosen again", async () => {
    const onChange = vi.fn();
    render(<PopoverTrigger><Button>React</Button><ChatReactionPicker value="👍" onChange={onChange} /></PopoverTrigger>);
    fireEvent.click(screen.getByRole("button", { name: "React" }));
    const thumb = await screen.findByRole("button", { name: "React with Thumbs up 👍" });
    expect(thumb).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(thumb); expect(onChange).toHaveBeenCalledWith(null);
    fireEvent.click(screen.getByRole("button", { name: "React with Red heart ❤️" }));
    expect(onChange).toHaveBeenLastCalledWith("❤️");
  });
  it("searches both English and Dutch names and exposes a localized empty state", async () => {
    render(<KitProvider locale="nl-NL" messages={{ "Search emoji": "Emoji zoeken", "No emoji found": "Geen emoji", "React with {emoji}": "Reageer met {emoji}" }}><PopoverTrigger><Button>Open</Button><ChatReactionPicker onChange={vi.fn()} emojis={["🚀"]} /></PopoverTrigger></KitProvider>);
    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    expect(await screen.findByRole("button", { name: "Reageer met Raket 🚀" })).toBeInTheDocument();
    const more = screen.getByRole("button", { name: "More emoji" });
    await act(async () => { more.focus(); fireEvent.click(more); });
    const search = await screen.findByRole("textbox", { name: "Emoji zoeken" });
    fireEvent.change(search, { target: { value: "koffie" } });
    expect(screen.getByRole("button", { name: "Reageer met Koffie ☕" })).toBeInTheDocument();
    fireEvent.change(search, { target: { value: "coffee" } });
    expect(screen.getByRole("button", { name: "Reageer met Koffie ☕" })).toBeInTheDocument();
    fireEvent.change(search, { target: { value: "no-such-emoji" } });
    expect(screen.getByRole("status")).toHaveTextContent("Geen emoji");
  });
});
