// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KitProvider } from "../../providers/kit-provider";
import { Avatar } from "../avatar/avatar";
import { Chip } from "./chip";

afterEach(cleanup);
const chip = () => document.querySelector<HTMLElement>('[data-slot="chip"]')!;

describe("Chip", () => {
  it("is plain text without actions, and reads a person's name once", () => {
    render(<Chip leading={<Avatar name="Ada Lovelace" size="sm" />}>Ada Lovelace</Chip>);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByText("Ada Lovelace")).toBeInTheDocument();
  });

  it("removes with a click, Delete and Backspace, under a name that says what goes", () => {
    const onRemove = vi.fn();
    render(<Chip onRemove={onRemove}>Ada</Chip>);
    const remove = screen.getByRole("button", { name: "Remove Ada" });
    fireEvent.click(remove);
    for (const key of ["Delete", "Backspace", "a"]) fireEvent.keyDown(remove, { key });
    expect(onRemove).toHaveBeenCalledTimes(3);
  });

  it("presses and removes on its own, and Delete on the chip removes it", () => {
    const onPress = vi.fn();
    const onRemove = vi.fn();
    render(<Chip onPress={onPress} onRemove={onRemove} removeLabel="Take Ada off">Ada</Chip>);
    const calls = () => [onPress.mock.calls.length, onRemove.mock.calls.length];
    const press = screen.getByRole("button", { name: "Ada" });
    fireEvent.click(press);
    expect(calls()).toEqual([1, 0]);
    fireEvent.keyDown(press, { key: "Enter" });
    fireEvent.keyUp(press, { key: "Enter" });
    expect(calls()).toEqual([2, 0]);
    fireEvent.keyDown(press, { key: "Delete" });
    expect(calls()).toEqual([2, 1]);
    fireEvent.click(screen.getByRole("button", { name: "Take Ada off" }));
    expect(calls()).toEqual([2, 2]);
  });

  it("is a toggle only when it has a selected state", () => {
    const { rerender } = render(<Chip onPress={() => {}}>Weekdays</Chip>);
    expect(screen.getByRole("button")).not.toHaveAttribute("aria-pressed");
    rerender(<Chip onPress={() => {}} isSelected={false}>Weekdays</Chip>);
    expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "false");
    rerender(<Chip onPress={() => {}} isSelected>Weekdays</Chip>);
    expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "true");
    // The brand fill stays under the pointer: grey would read as switched off.
    expect(document.querySelector('[data-slot="chip"]')!.className).not.toMatch(/data-hovered\]\]:bg-/);
    expect(chip()).toHaveClass("bg-badge-primary", "text-primary-text");
  });

  it("says that a value is invalid with a named icon, not only with a color", () => {
    render(<KitProvider motion={false} messages={{ Invalid: "Ongeldig" }}><Chip isInvalid onPress={() => {}}>ada@example</Chip></KitProvider>);
    expect(screen.getByRole("img", { name: "Ongeldig" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ongeldig ada@example" })).toBeInTheDocument();
    expect(chip()).toHaveClass("border-destructive", "text-foreground");
  });

  it("does nothing while disabled", () => {
    const act = vi.fn();
    render(<Chip isDisabled onPress={act} onRemove={act}>Ada</Chip>);
    for (const button of screen.getAllByRole("button")) {
      expect(button).toBeDisabled();
      fireEvent.click(button);
      fireEvent.keyDown(button, { key: "Delete" });
    }
    expect(act).not.toHaveBeenCalled();
  });

  it("cuts long text and keeps the remove button, with logical spacing for right-to-left", () => {
    render(<div dir="rtl"><Chip onRemove={() => {}}>{"A very long name ".repeat(9)}</Chip></div>);
    expect(document.querySelector('[data-slot="chip-label"]')).toHaveClass("min-w-0", "truncate");
    expect(chip()).toHaveClass("max-w-full", "min-w-0");
    expect(screen.getByRole("button")).toHaveClass("shrink-0", "relative");
    expect(document.body.innerHTML).not.toMatch(/[\s"](?:pl|pr|ml|mr|left|right)-/);
  });

  it("takes the same leading visuals as a list row: an element, or a semantic one", () => {
    const { container } = render(<><Chip leading={<Avatar size="sm" name="Ada Lovelace" />}>Ada</Chip><Chip leading={{ kind: "avatar", name: "Ada Lovelace" }}>Ada</Chip><Chip leading={{ kind: "priority", level: "high" }}>High</Chip></>);
    const [element, semantic] = container.querySelectorAll('[data-slot="avatar"]');
    expect(semantic!.outerHTML).toBe(element!.outerHTML);
    expect(container.querySelector('[data-slot="option-leading"]')).toHaveAttribute("data-kind", "priority");
  });
});
