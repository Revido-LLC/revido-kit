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
    expect(link.className).toContain("rounded-button");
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

  it("uses swift transitions and crisp hover/pressed tones across variants", () => {
    render(<><Button variant="secondary">Secondary</Button><Button variant="danger">Danger</Button><Button variant="link">Link</Button></>);
    const secondary = screen.getByRole("button", { name: "Secondary" });
    const danger = screen.getByRole("button", { name: "Danger" });
    const link = screen.getByRole("button", { name: "Link" });
    for (const button of [secondary, danger, link]) {
      expect(button).toHaveClass("duration-(--duration-fast)", "ease-standard", "motion-reduce:transition-none");
    }
    expect(secondary).toHaveClass("hover:bg-secondary-hover", "pressed:bg-background-active");
    expect(danger).toHaveClass("hover:bg-destructive-subtle-hover", "pressed:bg-destructive/25");
    expect(link).toHaveClass("hover:text-primary-text-hover", "pressed:opacity-75");
  });

  it("takes the theme's depth on a live primary button only", () => {
    const { rerender } = render(<Button>Save</Button>);
    const classes = () => screen.getByRole("button", { name: "Save" });
    expect(classes()).toHaveClass("shadow-button", "pressed:shadow-control-active");
    for (const state of [{ disabled: true }, { loading: true }, { pending: true }, { disabled: true, disabledReason: "Not yet" }]) {
      rerender(<Button {...state}>Save</Button>);
      expect(classes(), JSON.stringify(state)).not.toHaveClass("shadow-button");
      expect(classes(), JSON.stringify(state)).toHaveClass("shadow-none");
    }
    for (const variant of ["secondary", "outline", "primary-outline", "ghost", "quiet", "danger", "link"] as const) {
      rerender(<Button variant={variant}>Save</Button>);
      expect(classes(), variant).not.toHaveClass("shadow-button");
    }
  });

  it("keeps tactile press shadow on filled variants only, and drops it while inert", () => {
    render(<>
      <Button>Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="danger">Danger</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="quiet">Quiet</Button>
      <Button variant="link">Link</Button>
    </>);
    for (const name of ["Primary", "Secondary", "Outline", "Danger"]) {
      expect(screen.getByRole("button", { name })).toHaveClass("active:shadow-control-active", "pressed:shadow-control-active");
    }
    for (const name of ["Ghost", "Quiet", "Link"]) {
      expect(screen.getByRole("button", { name }).className).not.toContain("shadow-control-active");
    }

    const { rerender } = render(<Button>Live</Button>);
    expect(screen.getByRole("button", { name: "Live" }).className).toContain("shadow-control-active");
    for (const state of [{ disabled: true }, { loading: true }, { pending: true }]) {
      rerender(<Button {...state}>Live</Button>);
      expect(screen.getByRole("button", { name: "Live" }).className, JSON.stringify(state)).not.toContain("shadow-control-active");
    }
    rerender(<Button disabled disabledReason="Not yet">Live</Button>);
    expect(screen.getByRole("button", { name: "Live" }).className).not.toContain("shadow-control-active");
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
    // @ts-expect-error The types ask for `disabled`; plain JavaScript gets here anyway.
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

  it("hides the icon beneath the centered spinner on icon-only pending buttons", () => {
    render(<Button size="icon" aria-label="Send" pending><span data-testid="arrow">↑</span></Button>);
    const button = screen.getByRole("button", { name: "Send" });
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button.querySelector('[data-slot="spinner"]')).not.toBeNull();
    expect(screen.getByTestId("arrow").parentElement).toHaveClass("opacity-0");
  });
});

describe("Button reloadDocument", () => {
  /**
   * Clicks and reports whether anything cancelled the browser's own navigation before it reached the document.
   * The listener then cancels it so jsdom does not try to load the page.
   */
  function clickAndSeeIfBrowserNavigates(element: HTMLElement) {
    let reachedDocumentUncancelled = false;
    const listener = (event: Event) => {
      reachedDocumentUncancelled = !event.defaultPrevented;
      event.preventDefault();
    };
    document.addEventListener("click", listener);
    fireEvent.click(element);
    document.removeEventListener("click", listener);
    return reachedDocumentUncancelled;
  }

  it("proves the check: a router link is intercepted and navigates through the router", () => {
    const navigate = vi.fn();
    render(<RouterProvider navigate={navigate}><Button href="/settings">Router</Button></RouterProvider>);
    expect(clickAndSeeIfBrowserNavigates(screen.getByRole("link", { name: "Router" }))).toBe(false);
    expect(navigate).toHaveBeenCalledTimes(1);
  });

  it("renders a plain anchor the router never intercepts, so the browser makes the request", () => {
    const navigate = vi.fn();
    render(<RouterProvider navigate={navigate}><Button href="/api/xero/connect" reloadDocument>Connect Xero</Button></RouterProvider>);
    const link = screen.getByRole("link", { name: "Connect Xero" });
    expect(link.tagName).toBe("A");
    expect(link).toHaveAttribute("href", "/api/xero/connect");
    expect(clickAndSeeIfBrowserNavigates(link)).toBe(true);
    // Enter on a focused link is the browser's own click, which is not cancelled either.
    act(() => link.focus());
    fireEvent.keyDown(link, { key: "Enter" });
    fireEvent.keyUp(link, { key: "Enter" });
    expect(navigate).not.toHaveBeenCalled();
  });

  it("keeps the variant, size and shape styling and the button slot", () => {
    render(<Button href="/out" reloadDocument variant="outline" size="sm" shape="control">Export</Button>);
    const link = screen.getByRole("link", { name: "Export" });
    expect(link).toHaveAttribute("data-slot", "button");
    expect(link).toHaveAttribute("data-variant", "outline");
    expect(link).toHaveAttribute("data-size", "sm");
    expect(link.className).toBe(buttonVariants({ variant: "outline", size: "sm", shape: "control" }));
  });

  it("reports presses, shows the pressed state and leaves the click alone", () => {
    const onPress = vi.fn();
    render(<Button href="/out" reloadDocument onPress={onPress}>Go</Button>);
    const link = screen.getByRole("link", { name: "Go" });
    fireEvent.pointerDown(link, { pointerId: 1, pointerType: "mouse", button: 0, clientX: 1, clientY: 1 });
    expect(link).toHaveAttribute("data-pressed", "true");
    fireEvent.pointerUp(link, { pointerId: 1, pointerType: "mouse", button: 0, clientX: 1, clientY: 1 });
    expect(link).not.toHaveAttribute("data-pressed");
    expect(clickAndSeeIfBrowserNavigates(link)).toBe(true);
    expect(onPress).toHaveBeenCalledTimes(1);
    act(() => link.focus());
    fireEvent.keyDown(link, { key: "Enter" });
    expect(link).toHaveAttribute("data-pressed", "true");
    fireEvent.keyUp(link, { key: "Enter" });
    expect(link).not.toHaveAttribute("data-pressed");
  });

  it("is not focusable, clickable or navigable while disabled or loading", () => {
    const onPress = vi.fn();
    const { rerender } = render(<Button href="/out" reloadDocument disabled onPress={onPress}>Go</Button>);
    for (const state of [{ disabled: true }, { loading: true }]) {
      rerender(<Button href="/out" reloadDocument onPress={onPress} {...state}>Go</Button>);
      const link = screen.getByRole("link", { name: "Go" });
      expect(link).not.toHaveAttribute("href");
      expect(link).toHaveAttribute("aria-disabled", "true");
      expect(link).toHaveAttribute("role", "link");
      expect(link).not.toHaveAttribute("tabindex");
      act(() => link.focus());
      expect(link).not.toHaveFocus();
      expect(clickAndSeeIfBrowserNavigates(link)).toBe(false);
      fireEvent.keyDown(link, { key: "Enter" });
      fireEvent.keyUp(link, { key: "Enter" });
    }
    expect(onPress).not.toHaveBeenCalled();
  });

  it("matches what a router link does when disabled", () => {
    render(<><Button href="/a" disabled>Router</Button><Button href="/a" reloadDocument disabled>Document</Button></>);
    const [router, document_] = [screen.getByRole("link", { name: "Router" }), screen.getByRole("link", { name: "Document" })];
    expect(document_).not.toHaveAttribute("href");
    for (const name of ["aria-disabled", "role", "tabindex", "data-disabled"]) expect(document_.getAttribute(name)).toBe(router.getAttribute(name));
  });

  it("opens a new tab safely and tells screen readers", () => {
    render(<Button href="https://login.xero.com/x" reloadDocument target="_blank">Xero</Button>);
    const link = screen.getByRole("link", { name: /^Xero\s*\(opens in a new tab\)$/ });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("keeps the caller's rel tokens next to the required ones, once", () => {
    render(<Button href="https://x.test" reloadDocument target="_blank" rel="nofollow noopener">Out</Button>);
    expect(screen.getByRole("link")).toHaveAttribute("rel", "nofollow noopener noreferrer");
  });

  it("passes rel through and leaves out noopener when the target stays in this tab", () => {
    render(<Button href="/out" reloadDocument rel="nofollow">Out</Button>);
    const link = screen.getByRole("link", { name: "Out" });
    expect(link).toHaveAttribute("rel", "nofollow");
    expect(link).not.toHaveAttribute("target");
  });

  it("supports download", () => {
    render(<Button href="/invoice.pdf" reloadDocument download="invoice.pdf">Download</Button>);
    expect(screen.getByRole("link", { name: "Download" })).toHaveAttribute("download", "invoice.pdf");
  });

  it("falls back to a non-navigating button when pending or explained, as a router link does", () => {
    const { rerender } = render(<Button href="/out" reloadDocument pending>Go</Button>);
    expect(screen.getByRole("button", { name: "Go" })).not.toHaveAttribute("href");
    rerender(<Button href="/out" reloadDocument disabled disabledReason="Not yet">Go</Button>);
    expect(screen.getByRole("button", { name: "Go" })).toHaveAttribute("aria-disabled", "true");
  });

  it("changes nothing without reloadDocument, and nothing without an href", () => {
    // @ts-expect-error The types refuse both; plain JavaScript gets here anyway.
    render(<><Button href="/a" target="_blank" rel="x">Router</Button><Button reloadDocument>Plain</Button></>);
    const router = screen.getByRole("link", { name: "Router" });
    expect(router).not.toHaveAttribute("target");
    expect(router).not.toHaveAttribute("rel");
    expect(screen.getByRole("button", { name: "Plain" }).tagName).toBe("BUTTON");
  });
});

describe("Button forwards what its parent injects to the element it renders", () => {
  const FORMS = {
    "router link": (props: Record<string, unknown>) => <Button href="/x" aria-label="Open" {...props}>Go</Button>,
    "document link": (props: Record<string, unknown>) => <Button href="/x" reloadDocument aria-label="Open" {...props}>Go</Button>,
    "asChild anchor": (props: Record<string, unknown>) => <Button asChild aria-label="Open" {...props}><a href="/x">Go</a></Button>,
    "button": (props: Record<string, unknown>) => <Button aria-label="Open" {...props}>Go</Button>,
  } as const;

  it.each(Object.entries(FORMS))("a %s receives the ref, tabIndex, ids and handlers a trigger injects", (_name, form) => {
    const ref = { current: null as HTMLElement | null };
    const handlers = { onPointerEnter: vi.fn(), onPointerLeave: vi.fn(), onFocus: vi.fn(), onBlur: vi.fn(), onKeyDown: vi.fn(), onKeyUp: vi.fn() };
    render(form({ ref, "data-testid": "trigger", id: "trigger-id", "aria-describedby": "tip", tabIndex: 0, ...handlers }));
    const control = screen.getByTestId("trigger");
    expect(ref.current).toBe(control);
    expect(control).toHaveAttribute("id", "trigger-id");
    expect(control).toHaveAttribute("aria-describedby", "tip");
    expect(control).toHaveAttribute("tabindex", "0");
    fireEvent.pointerEnter(control);
    fireEvent.pointerLeave(control);
    act(() => control.focus());
    fireEvent.keyDown(control, { key: "Enter" });
    fireEvent.keyUp(control, { key: "Enter" });
    fireEvent.blur(control);
    for (const [name, handler] of Object.entries(handlers)) expect(handler, name).toHaveBeenCalled();
  });

  it("chains an injected handler with a document link's own press look instead of replacing it", () => {
    const onPointerLeave = vi.fn();
    render(<Button href="/x" reloadDocument onPointerLeave={onPointerLeave}>Go</Button>);
    const link = screen.getByRole("link", { name: "Go" });
    fireEvent.pointerDown(link, { button: 0 });
    expect(link).toHaveAttribute("data-pressed", "true");
    fireEvent.pointerLeave(link);
    expect(onPointerLeave).toHaveBeenCalledTimes(1);
    expect(link).not.toHaveAttribute("data-pressed");
  });

  it("does not put the button-only type on a link, and keeps disabled links inert", () => {
    render(<><Button href="/a" reloadDocument type="submit" disabled>Doc</Button><Button href="/a" type="submit">Router</Button></>);
    expect(screen.getByRole("link", { name: "Doc" })).not.toHaveAttribute("type");
    expect(screen.getByRole("link", { name: "Doc" })).not.toHaveAttribute("href");
    expect(screen.getByRole("link", { name: "Router" })).not.toHaveAttribute("type");
  });

  it("calls onClick on a link as well as onPress", () => {
    const onClick = vi.fn();
    const onPress = vi.fn();
    render(<Button href="/x" reloadDocument onClick={onClick} onPress={onPress}>Doc</Button>);
    fireEvent.click(screen.getByRole("link", { name: "Doc" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("asChild keeps the child's own ref as well as the one it was given", () => {
    const own = { current: null as HTMLElement | null };
    const given = { current: null as HTMLElement | null };
    render(<Button asChild ref={given as never}><a href="/x" ref={own as never}>Go</a></Button>);
    const link = screen.getByRole("link", { name: "Go" });
    expect(own.current).toBe(link);
    expect(given.current).toBe(link);
  });
});

describe("Button accessible name while busy", () => {
  it.each(["loading", "pending"] as const)("keeps its label with `%s`", (state) => {
    render(<Button {...{ [state]: true }}>Save</Button>);
    expect(screen.getByRole("button")).toHaveAccessibleName("Save");
    // `invisible` (visibility: hidden) would remove the name for assistive technology.
    expect(screen.getByText("Save").closest(".invisible")).toBeNull();
  });
});

describe("Button corners", () => {
  it("follows the theme unless the button asks for a shape of its own", () => {
    for (const size of ["md", "icon"] as const) expect(buttonVariants({ size }).split(" ")).toContain("rounded-button");
    for (const [shape, corner] of [["pill", "rounded-pill"], ["control", "rounded-control"]] as const) {
      const classes = buttonVariants({ shape }).split(" ");
      expect(classes).toContain(corner);
      expect(classes).not.toContain("rounded-button");
    }
    expect(buttonVariants({ variant: "link", shape: "pill" })).not.toMatch(/rounded-(button|pill)/);
  });
});

describe("Button primary-outline", () => {
  it("is an outlined button with brand text that stays at rest while disabled with a reason", () => {
    render(<><Button variant="primary-outline">Assign</Button><Button variant="primary-outline" disabled disabledReason="No access">Locked</Button></>);
    expect(screen.getByRole("button", { name: "Assign" })).toHaveClass("border-input", "bg-background-control", "text-primary-text", "hover:bg-primary-subtle");
    expect(screen.getByRole("button", { name: "Locked" })).toHaveClass("aria-disabled:hover:bg-background-control", "aria-disabled:hover:text-primary-text");
  });

  it("holds a tint while pressed", () => {
    render(<Button variant="primary-outline" aria-pressed>Assigned</Button>);
    expect(screen.getByRole("button")).toHaveClass("aria-pressed:bg-primary/20");
  });
});
