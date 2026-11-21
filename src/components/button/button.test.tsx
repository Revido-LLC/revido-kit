// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { cloneElement, type ReactElement } from "react";
import { RouterProvider } from "react-aria-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button, buttonVariants } from "./button";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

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
    expect(buttonVariants({ size: "md" })).toContain("h-control-height-md");
  });
});

describe("Button disabledReason", () => {
  const REASON = "You can send another reminder in 5 hours.";

  function pressEverything(button: HTMLElement) {
    fireEvent.click(button);
    fireEvent.keyDown(button, { key: "Enter" });
    fireEvent.keyUp(button, { key: "Enter" });
    fireEvent.keyDown(button, { key: " " });
    fireEvent.keyUp(button, { key: " " });
  }

  it("stays focusable and ignores click, Enter and Space", () => {
    const onPress = vi.fn();
    const onClick = vi.fn();
    render(<Button disabled disabledReason={REASON} onPress={onPress} onClick={onClick}>Send reminder</Button>);
    const button = screen.getByRole("button", { name: "Send reminder" });
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).not.toBeDisabled();
    act(() => button.focus());
    expect(button).toHaveFocus();
    pressEverything(button);
    expect(onPress).not.toHaveBeenCalled();
    expect(onClick).not.toHaveBeenCalled();
    expect(button).not.toHaveAttribute("data-pressed");
  });

  it("opens the reason tooltip on keyboard focus and on hover", () => {
    vi.useFakeTimers();
    render(<Button disabled disabledReason={REASON}>Send reminder</Button>);
    const button = screen.getByRole("button", { name: "Send reminder" });
    fireEvent.pointerMove(button, { pointerType: "mouse" });
    fireEvent.pointerEnter(button, { pointerType: "mouse" });
    fireEvent.mouseEnter(button);
    act(() => vi.advanceTimersByTime(600));
    expect(screen.getByRole("tooltip")).toHaveTextContent(REASON);
    fireEvent.pointerLeave(button, { pointerType: "mouse" });
    fireEvent.mouseLeave(button);
    act(() => vi.advanceTimersByTime(100));
    expect(screen.queryByRole("tooltip")).toBeNull();
    fireEvent.keyDown(document.body, { key: "Tab" });
    act(() => button.focus());
    expect(screen.getByRole("tooltip")).toHaveTextContent(REASON);
  });

  it("describes the button with the reason without changing its name", () => {
    render(<Button disabled disabledReason={REASON}>Send reminder</Button>);
    const button = screen.getByRole("button", { name: "Send reminder" });
    expect(button).toHaveAccessibleDescription(REASON);
    const description = document.getElementById(button.getAttribute("aria-describedby")!)!;
    expect(description).toHaveTextContent(REASON);
    expect(description).toHaveClass("sr-only");
    expect(button).not.toContainElement(description);
  });

  it("keeps the caller's own aria-describedby alongside the reason", () => {
    render(<><span id="own">Hint</span><Button disabled disabledReason={REASON} aria-describedby="own">Send reminder</Button></>);
    expect(screen.getByRole("button", { name: "Send reminder" })).toHaveAccessibleDescription(`Hint ${REASON}`);
  });

  it("does not navigate for an href button and keeps it focusable", () => {
    const navigate = vi.fn();
    render(
      <RouterProvider navigate={navigate}>
        <Button href="/reminders" disabled disabledReason={REASON}>Send reminder</Button>
      </RouterProvider>,
    );
    const button = screen.getByRole("button", { name: "Send reminder" });
    expect(button).not.toHaveAttribute("href");
    expect(button).toHaveAttribute("aria-disabled", "true");
    act(() => button.focus());
    expect(button).toHaveFocus();
    pressEverything(button);
    expect(navigate).not.toHaveBeenCalled();
  });

  it("does not submit a form from a disabled submit button", () => {
    const onSubmit = vi.fn((event) => event.preventDefault());
    render(<form onSubmit={onSubmit}><Button type="submit" disabled disabledReason={REASON}>Send reminder</Button></form>);
    pressEverything(screen.getByRole("button", { name: "Send reminder" }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("keeps native disabled without a reason", () => {
    const onPress = vi.fn();
    render(<Button disabled onPress={onPress}>Send reminder</Button>);
    const button = screen.getByRole("button", { name: "Send reminder" });
    expect(button).toBeDisabled();
    expect(button).not.toHaveAttribute("aria-disabled");
    expect(button).not.toHaveAttribute("aria-describedby");
    fireEvent.click(button);
    expect(onPress).not.toHaveBeenCalled();
  });

  it("ignores the reason when the button is not disabled", () => {
    const onPress = vi.fn();
    render(<Button disabledReason={REASON} onPress={onPress}>Send reminder</Button>);
    const button = screen.getByRole("button", { name: "Send reminder" });
    expect(button).not.toHaveAttribute("aria-disabled");
    expect(button).not.toHaveAttribute("aria-describedby");
    fireEvent.click(button);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("lets loading win: spinner, native disabled and no reason tooltip", () => {
    render(<Button loading disabled disabledReason={REASON}>Send reminder</Button>);
    const button = screen.getByRole("button", { name: "Send reminder" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).not.toHaveAttribute("aria-describedby");
    expect(button.querySelector('[data-slot="spinner"]')).not.toBeNull();
    expect(screen.queryByText(REASON)).toBeNull();
    fireEvent.keyDown(document.body, { key: "Tab" });
    act(() => button.focus());
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("keeps hover reachable and shows the not-allowed cursor", () => {
    render(<Button disabled disabledReason={REASON}>Send reminder</Button>);
    expect(screen.getByRole("button", { name: "Send reminder" })).toHaveClass(
      "aria-disabled:opacity-50", "aria-disabled:cursor-not-allowed", "aria-disabled:pointer-events-auto",
    );
    expect(screen.getByRole("button", { name: "Send reminder" })).not.toHaveClass("aria-disabled:pointer-events-none");
  });

  it("keeps the reason as the only description while the tooltip is open", () => {
    render(<Button disabled disabledReason={REASON}>Send reminder</Button>);
    const button = screen.getByRole("button", { name: "Send reminder" });
    fireEvent.keyDown(document.body, { key: "Tab" });
    act(() => button.focus());
    expect(screen.getByRole("tooltip")).toHaveTextContent(REASON);
    expect(button).toHaveAccessibleDescription(REASON);
  });

  it("neutralises hover visuals while explaining why it is disabled", () => {
    const rest = { primary: "aria-disabled:hover:bg-primary", secondary: "aria-disabled:hover:bg-secondary", outline: "aria-disabled:hover:bg-background-control", ghost: "aria-disabled:hover:bg-transparent", quiet: "aria-disabled:hover:bg-transparent aria-disabled:hover:text-foreground-tertiary", danger: "aria-disabled:hover:bg-destructive-subtle", link: "aria-disabled:hover:no-underline" } as const;
    for (const [variant, className] of Object.entries(rest)) {
      const { unmount } = render(<Button variant={variant as keyof typeof rest} disabled disabledReason={REASON}>Send reminder</Button>);
      expect(screen.getByRole("button", { name: "Send reminder" })).toHaveClass(className);
      unmount();
    }
    const plain = render(<><Button>Enabled</Button><Button disabled>Native</Button></>);
    for (const button of plain.getAllByRole("button")) expect(button.className).not.toMatch(/aria-disabled:hover:/);
  });

  it("exposes a quiet variant: muted text that turns foreground on hover", () => {
    render(<Button variant="quiet">Edit</Button>);
    const button = screen.getByRole("button", { name: "Edit" });
    expect(button).toHaveAttribute("data-variant", "quiet");
    expect(button).toHaveClass("text-foreground-tertiary", "hover:text-foreground", "hover:bg-background-hover", "pressed:bg-background-active");
  });

  it("keeps a pressed toggle's look on hover while explaining why it is disabled", () => {
    render(<Button variant="ghost" aria-pressed disabled disabledReason={REASON}>Panel</Button>);
    const button = screen.getByRole("button", { name: "Panel" });
    expect(button).toHaveClass("aria-disabled:hover:bg-background-active");
    expect(button).not.toHaveClass("aria-disabled:hover:bg-transparent");
  });
});

describe("Button pending", () => {
  it("marks an in-flight action without disabling: busy and aria-disabled, never the disabled attribute", () => {
    render(<Button pending>Check outcome</Button>);
    const button = screen.getByRole("button", { name: "Check outcome" });
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).not.toHaveAttribute("disabled");
    expect(button).toHaveProperty("disabled", false);
  });

  it("ignores click, Enter and Space, and never submits a form", () => {
    const onPress = vi.fn();
    const onClick = vi.fn();
    const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    render(<form onSubmit={onSubmit}><Button pending type="submit" onPress={onPress} onClick={onClick}>Check outcome</Button></form>);
    const button = screen.getByRole("button", { name: "Check outcome" });
    fireEvent.click(button);
    fireEvent.keyDown(button, { key: "Enter" });
    fireEvent.keyUp(button, { key: "Enter" });
    fireEvent.keyDown(button, { key: " " });
    fireEvent.keyUp(button, { key: " " });
    expect(onPress).not.toHaveBeenCalled();
    expect(onClick).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("keeps focus on the pressed button through pending and settle, and presses work again after", () => {
    const onPress = vi.fn();
    const { rerender } = render(<Button onPress={onPress}>Check outcome</Button>);
    const button = screen.getByRole("button", { name: "Check outcome" });
    act(() => button.focus());
    rerender(<Button pending onPress={onPress}>Checking outcome…</Button>);
    expect(document.activeElement).toBe(button);
    expect(screen.getByRole("button", { name: "Checking outcome…" })).toBe(button);
    rerender(<Button onPress={onPress}>Check outcome</Button>);
    expect(document.activeElement).toBe(button);
    expect(button.getAttribute("aria-busy") === null || button.getAttribute("aria-busy") === "false").toBe(true);
    expect(button).not.toHaveAttribute("aria-disabled");
    fireEvent.click(button);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("lets the label be replaced, and the spinner adds no second accessible name", () => {
    render(<Button pending>Checking outcome…</Button>);
    const button = screen.getByRole("button");
    expect(button).toHaveAccessibleName("Checking outcome…");
    expect(button.querySelector('[data-slot="spinner"]')).not.toBeNull();
    expect(button.querySelector('[role="status"], [aria-label]')).toBeNull();
    expect(button.textContent).toBe("Checking outcome…");
  });

  it("does not overwrite a passed aria-busy while idle, and pending wins over it", () => {
    const { rerender } = render(<Button aria-busy="false">Go</Button>);
    expect(screen.getByRole("button")).toHaveAttribute("aria-busy", "false");
    rerender(<Button aria-busy="false" pending>Go</Button>);
    expect(screen.getByRole("button")).toHaveAttribute("aria-busy", "true");
  });

  it("does not navigate with an href while pending, and loading still wins", () => {
    const navigate = vi.fn();
    const { rerender } = render(<RouterProvider navigate={navigate}><Button href="/next" pending>Go</Button></RouterProvider>);
    const button = screen.getByRole("button", { name: "Go" });
    fireEvent.click(button);
    expect(navigate).not.toHaveBeenCalled();
    rerender(<Button loading pending>Save</Button>);
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
  });
});
