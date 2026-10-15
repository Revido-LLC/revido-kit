// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { cloneElement, type ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button, buttonVariants } from "./button";

afterEach(cleanup);

/** Mimics a Radix trigger rendered with `asChild`: it injects handlers into its child. */
function RadixLikeTrigger({ children, onOpen }: { children: ReactElement; onOpen: () => void }) {
  return cloneElement(children as ReactElement<Record<string, unknown>>, {
    onClick: onOpen,
    onPointerDown: () => {},
    "data-state": "closed",
  });
}

describe("Button", () => {
  it("exposes React Aria's held keyboard press for a ghost control", () => {
    render(<Button variant="ghost">Coverage detail</Button>);
    const button = screen.getByRole("button", { name: "Coverage detail" });
    fireEvent.keyDown(button, { key: " " });
    expect(button).toHaveAttribute("data-pressed", "true");
    expect(button).toHaveClass("pressed:bg-background-active");
    fireEvent.keyUp(button, { key: " " });
    expect(button).not.toHaveAttribute("data-pressed");
  });
  it("is a toggle with aria-pressed: exposes the state, styles it, and toggles by click and keyboard", () => {
    const onPress = vi.fn();
    const { rerender } = render(
      <Button variant="ghost" aria-pressed={false} onPress={onPress}>Panel</Button>,
    );
    const button = screen.getByRole("button", { name: "Panel", pressed: false });
    expect(button.className).toContain("aria-pressed:bg-background-active");
    fireEvent.click(button);
    fireEvent.keyDown(button, { key: "Enter" });
    fireEvent.keyUp(button, { key: "Enter" });
    expect(onPress).toHaveBeenCalledTimes(2);
    rerender(<Button variant="ghost" aria-pressed onPress={onPress}>Panel</Button>);
    expect(screen.getByRole("button", { name: "Panel", pressed: true })).toBeTruthy();
  });

  it("is a native button that fires onClick and onPress", () => {
    const onClick = vi.fn();
    const onPress = vi.fn();
    render(<Button onClick={onClick} onPress={onPress}>Save</Button>);
    const button = screen.getByRole("button", { name: "Save" });
    expect(button.tagName).toBe("BUTTON");
    expect(button.getAttribute("type")).toBe("button");
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("runs onClick for Enter and Space too (React Aria cancels the browser's own key activation)", () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);
    const button = screen.getByRole("button", { name: "Save" });
    fireEvent.keyDown(button, { key: "Enter" });
    fireEvent.keyUp(button, { key: "Enter" });
    fireEvent.keyDown(button, { key: " " });
    fireEvent.keyUp(button, { key: " " });
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it("opens a Radix asChild trigger from the keyboard", () => {
    const onOpen = vi.fn();
    render(
      <RadixLikeTrigger onOpen={onOpen}>
        <Button variant="outline">Add member</Button>
      </RadixLikeTrigger>,
    );
    const button = screen.getByRole("button", { name: "Add member" });
    fireEvent.keyDown(button, { key: "Enter" });
    fireEvent.keyUp(button, { key: "Enter" });
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it("keeps handlers injected by a Radix asChild trigger (transition compatibility)", () => {
    const onOpen = vi.fn();
    render(
      <RadixLikeTrigger onOpen={onOpen}>
        <Button variant="outline">Menu</Button>
      </RadixLikeTrigger>,
    );
    const button = screen.getByRole("button", { name: "Menu" });
    fireEvent.click(button);
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(button.getAttribute("data-state")).toBe("closed");
  });

  it("renders its child with button styles when asChild", () => {
    render(
      <Button asChild variant="outline">
        <a href="/x">Go</a>
      </Button>,
    );
    const link = screen.getByRole("link", { name: "Go" });
    expect(link.className).toContain("rounded-pill");
  });

  it("blocks presses and shows a spinner while loading", () => {
    const onClick = vi.fn();
    render(<Button loading onClick={onClick}>Save</Button>);
    const button = screen.getByRole("button", { name: "Save" });
    expect(button).toHaveProperty("disabled", true);
    expect(button.getAttribute("aria-busy")).toBe("true");
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("maps deprecated variant names to the Kit look", () => {
    expect(buttonVariants({ variant: "primary" })).toContain("bg-primary");
    expect(buttonVariants({ variant: "danger" })).toContain("bg-destructive-subtle");
    expect(buttonVariants({ size: "md" })).toContain("h-control");
  });
});
