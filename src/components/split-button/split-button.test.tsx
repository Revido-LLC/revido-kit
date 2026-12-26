// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Copy, Trash2 } from "lucide-react";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MenuItem, MenuSection, MenuSeparator } from "../menu/menu";
import { toast } from "../toast/toast";
import { SplitButton } from "./split-button";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function deferred() {
  let resolve!: () => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<void>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });
  return { promise, resolve, reject };
}

describe("SplitButton", () => {
  it("renders two separately focusable parts within one pill and forwards root props", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <SplitButton ref={ref} label="Save" icon={<Copy />} className="self-start" data-testid="save-actions">
        <MenuItem>Save and close</MenuItem>
      </SplitButton>,
    );
    const group = screen.getByRole("group", { name: "Save actions" });
    const primary = screen.getByRole("button", { name: "Save" });
    const trigger = screen.getByRole("button", { name: "More options" });
    expect(group).toBe(screen.getByTestId("save-actions"));
    expect(ref.current).toBe(group);
    expect(group).toHaveClass("inline-flex", "rounded-button", "gap-0", "self-start");
    expect(primary.parentElement).toBe(group);
    expect(trigger.parentElement).toBe(group);
    expect(primary).toHaveClass("rounded-e-none", "h-full");
    expect(trigger).toHaveClass("rounded-s-none", "border-s", "border-primary-foreground/20", "h-full");
    expect(primary.tabIndex).toBe(0);
    expect(trigger.tabIndex).toBe(0);
    expect(primary.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(trigger).toHaveAttribute("aria-haspopup", "menu");
  });

  it("runs the primary action by mouse and keyboard without opening the menu", () => {
    const onPress = vi.fn();
    render(<SplitButton label="Save" onPress={onPress}><MenuItem>Save and close</MenuItem></SplitButton>);
    const primary = screen.getByRole("button", { name: "Save" });
    fireEvent.click(primary);
    fireEvent.keyDown(primary, { key: "Enter" });
    fireEvent.keyUp(primary, { key: "Enter" });
    expect(onPress).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("opens a bottom-end Kit menu with sections, descriptions, shortcuts and danger actions", async () => {
    const remove = vi.fn();
    render(
      <SplitButton label="Save" menuLabel="Save options">
        <MenuSection title="Other actions">
          <MenuItem id="template" leading={{ kind: "icon", icon: <Copy /> }} description="Reuse these fields." shortcut="⌘S">Save as template</MenuItem>
        </MenuSection>
        <MenuSeparator />
        <MenuItem id="delete" leading={{ kind: "icon", icon: <Trash2 /> }} tone="danger" onAction={remove}>Delete draft</MenuItem>
      </SplitButton>,
    );
    const trigger = screen.getByRole("button", { name: "Save options" });
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("menu", { name: "Save options" })).toBeInTheDocument();
    expect(document.querySelector('[data-slot="menu-popover"]')).toHaveAttribute("data-placement", "bottom");
    expect(screen.getByText("Other actions")).toBeInTheDocument();
    const template = screen.getByRole("menuitem", { name: /Save as template/ });
    expect(template).toHaveAccessibleDescription("Reuse these fields. ⌘S");
    expect(template).toHaveTextContent("⌘S");
    expect(template.querySelector("svg")).toBeInTheDocument();
    expect(template.querySelector('[data-slot="option-item-content"]')).not.toBeNull();
    expect(template.querySelector('[data-slot="option-leading"]')).toHaveClass("size-(--size-step-4)");
    expect(template.querySelector('[data-slot="option-leading"]')).toHaveAttribute("data-kind", "icon");
    expect(template.querySelector('[data-slot="option-description"]')).toHaveTextContent("Reuse these fields.");
    expect(template.querySelector('[data-slot="option-shortcut"]')).toHaveTextContent("⌘S");
    expect(screen.getByRole("separator")).toBeInTheDocument();
    const danger = screen.getByRole("menuitem", { name: "Delete draft" });
    expect(danger).toHaveAttribute("data-tone", "danger");
    fireEvent.click(danger);
    expect(remove).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });

  it.each([
    ["Save", false],
    ["Save", true],
    ["More options", false],
    ["More options", true],
  ])("opens from ArrowDown on %s (Alt: %s) and restores trigger focus on Escape", async (name, altKey) => {
    const onPress = vi.fn();
    render(<SplitButton label="Save" onPress={onPress}><MenuItem>Save and close</MenuItem><MenuItem>Save as template</MenuItem></SplitButton>);
    const trigger = screen.getByRole("button", { name: "More options" });
    screen.getByRole("button", { name }).focus();
    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown", altKey });
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "Save and close" })).toHaveFocus());
    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
    expect(screen.getByRole("menuitem", { name: "Save as template" })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
    expect(onPress).not.toHaveBeenCalled();
  });

  it("supports a primary navigation link, including opening its menu from the keyboard", async () => {
    render(<SplitButton label="Open deal" href="/deals/123"><MenuItem>Open in new tab</MenuItem></SplitButton>);
    const link = screen.getByRole("link", { name: "Open deal" });
    expect(link).toHaveAttribute("href", "/deals/123");
    expect(link.tabIndex).toBe(0);
    link.focus();
    fireEvent.keyDown(link, { key: "ArrowDown" });
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "Open in new tab" })).toHaveFocus());
  });

  it("keeps the original content in the layout and blocks double presses while an action is pending", async () => {
    const action = deferred();
    const onPress = vi.fn(() => action.promise);
    render(<SplitButton label="Save changes" icon={<Copy />} onPress={onPress} successLabel="Saved"><MenuItem>Save as template</MenuItem></SplitButton>);
    const primary = screen.getByRole("button", { name: "Save changes" });
    fireEvent.click(primary);
    const originalContent = primary.querySelector<HTMLElement>('[data-slot="split-button-label"]');
    expect(primary).toBeDisabled();
    expect(primary).toHaveAttribute("aria-busy", "true");
    expect(primary.querySelector('[data-slot="spinner"]')).toBeInTheDocument();
    expect(originalContent).toHaveClass("invisible");
    expect(originalContent).toHaveTextContent("Save changes");
    expect(primary).toContainElement(originalContent);
    fireEvent.click(primary);
    fireEvent.keyDown(primary, { key: "Enter" });
    fireEvent.keyUp(primary, { key: "Enter" });
    expect(onPress).toHaveBeenCalledTimes(1);
    await act(async () => action.resolve());
    expect(screen.getByRole("button", { name: "Saved" })).not.toBeDisabled();
  });

  it("announces async success with a check icon for 1.5 seconds, then restores the label", async () => {
    render(<SplitButton label="Copy page" onPress={async () => {}} successLabel="Copied"><MenuItem>Copy link</MenuItem></SplitButton>);
    vi.useFakeTimers();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Copy page" })));
    const primary = screen.getByRole("button", { name: "Copied" });
    expect(primary.querySelector("svg.lucide-check")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Copied");
    expect(screen.getByRole("status")).toHaveAttribute("aria-live", "polite");
    act(() => vi.advanceTimersByTime(1499));
    expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1));
    expect(screen.getByRole("button", { name: "Copy page" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("restores the label on rejection, announces the error, shows a Kit toast and allows retry", async () => {
    const errorToast = vi.spyOn(toast, "error").mockReturnValue("error");
    const onPress = vi.fn().mockRejectedValueOnce(new Error("Network offline")).mockResolvedValue(undefined);
    render(<SplitButton label="Save" onPress={onPress} successLabel="Saved"><MenuItem>Save and close</MenuItem></SplitButton>);
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(errorToast).toHaveBeenCalledWith("Unable to complete the action. Try again.", { description: "Network offline" }));
    expect(screen.getByRole("status")).toHaveTextContent("Unable to complete the action. Try again.");
    expect(screen.getByRole("button", { name: "Save" })).not.toBeDisabled();
    expect(screen.queryByRole("button", { name: "Saved" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Saved" })).toBeInTheDocument());
    expect(onPress).toHaveBeenCalledTimes(2);
  });

  it("handles synchronous action errors without leaving the control pending", () => {
    const errorToast = vi.spyOn(toast, "error").mockReturnValue("error");
    render(<SplitButton label="Create" onPress={() => { throw new Error("Invalid draft"); }}><MenuItem>From template</MenuItem></SplitButton>);
    fireEvent.click(screen.getByRole("button", { name: "Create" }));
    expect(screen.getByRole("button", { name: "Create" })).not.toBeDisabled();
    expect(errorToast).toHaveBeenCalled();
  });

  it("can drive the same feedback from a menu action without accepting a second operation", async () => {
    const action = deferred();
    const onAction = vi.fn(() => action.promise);
    const onPress = vi.fn();
    render(<SplitButton label="Export" onPress={onPress} onAction={onAction} successLabel="Exported"><MenuItem id="pdf">Export PDF</MenuItem></SplitButton>);
    fireEvent.click(screen.getByRole("button", { name: "More options" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Export PDF" }));
    expect(onAction).toHaveBeenCalledWith("pdf");
    expect(screen.getByRole("button", { name: "Export" })).toHaveAttribute("aria-busy", "true");
    fireEvent.click(screen.getByRole("button", { name: "Export" }));
    expect(onPress).not.toHaveBeenCalled();
    await act(async () => action.resolve());
    expect(screen.getByRole("status")).toHaveTextContent("Exported");
  });

  it("respects controlled pending state and restores the original content when it ends", () => {
    const onPress = vi.fn();
    const { rerender } = render(<SplitButton label="Save" isPending onPress={onPress}><MenuItem>Save as template</MenuItem></SplitButton>);
    const primary = screen.getByRole("button", { name: "Save" });
    expect(primary).toBeDisabled();
    expect(primary).toHaveAttribute("aria-busy", "true");
    fireEvent.click(primary);
    expect(onPress).not.toHaveBeenCalled();
    rerender(<SplitButton label="Save" onPress={onPress}><MenuItem>Save as template</MenuItem></SplitButton>);
    expect(primary).not.toBeDisabled();
    expect(primary.querySelector('[data-slot="split-button-label"]')).not.toHaveClass("invisible");
  });

  it.each([
    ["primary", "bg-primary", "border-primary-foreground/20"],
    ["secondary", "bg-secondary", "border-secondary-foreground/20"],
    ["outline", "bg-background-control", "border-border"],
    ["ghost", "text-foreground", "border-border"],
  ] as const)("uses Button's %s variant and a matching divider tone", (variant, surface, divider) => {
    render(<SplitButton label="Save" variant={variant}><MenuItem>Save and close</MenuItem></SplitButton>);
    expect(screen.getByRole("group")).toHaveClass(surface, "rounded-button");
    expect(screen.getByRole("button", { name: "Save" })).toHaveClass(surface);
    expect(screen.getByRole("button", { name: "More options" })).toHaveClass(surface, divider);
  });

  it.each([
    ["xs", "h-(--size-step-6)", "text-xs", "size-(--size-step-6)"],
    ["sm", "h-control-height-sm", "text-xs", "size-control-height-sm"],
    ["md", "h-control-height-md", "text-body", "size-control-height-md"],
    ["lg", "h-control-height-lg", "text-sm", "size-control-height-lg"],
  ] as const)("uses Button's %s size on the shared shape and its two segments", (size, height, textSize, triggerSize) => {
    render(<SplitButton label="Save" size={size}><MenuItem>Save and close</MenuItem></SplitButton>);
    expect(screen.getByRole("group")).toHaveClass(height, textSize);
    expect(screen.getByRole("button", { name: "Save" })).toHaveClass("h-full", textSize);
    expect(screen.getByRole("button", { name: "More options" })).toHaveClass("h-full", triggerSize);
  });

  it("disables both parts and their keyboard actions when the whole control is disabled", () => {
    const onPress = vi.fn();
    render(<SplitButton label="Save" isDisabled onPress={onPress}><MenuItem>Save and close</MenuItem></SplitButton>);
    for (const button of screen.getAllByRole("button")) {
      expect(button).toBeDisabled();
      fireEvent.click(button);
      fireEvent.keyDown(button, { key: "ArrowDown", altKey: true });
    }
    expect(onPress).not.toHaveBeenCalled();
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("blocks the menu from either part with menuDisabled, while the primary still works", () => {
    const onPress = vi.fn();
    render(<SplitButton label="Save" menuDisabled onPress={onPress}><MenuItem>Save and close</MenuItem></SplitButton>);
    const primary = screen.getByRole("button", { name: "Save" });
    const trigger = screen.getByRole("button", { name: "More options" });
    expect(primary).not.toBeDisabled();
    expect(trigger).toBeDisabled();
    fireEvent.click(primary);
    fireEvent.click(trigger);
    fireEvent.keyDown(primary, { key: "ArrowDown" });
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("disables navigation as well as the menu when a link control is disabled", () => {
    render(<SplitButton label="Open deal" href="/deals/123" isDisabled><MenuItem>From template</MenuItem></SplitButton>);
    expect(screen.getByRole("link", { name: "Open deal" })).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("button", { name: "More options" })).toBeDisabled();
  });

  it("ignores late async completion after unmount", async () => {
    const action = deferred();
    const errorToast = vi.spyOn(toast, "error").mockReturnValue("error");
    const { unmount } = render(<SplitButton label="Save" onPress={() => action.promise}><MenuItem>Save and close</MenuItem></SplitButton>);
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    unmount();
    await act(async () => action.reject(new Error("Too late")));
    expect(errorToast).not.toHaveBeenCalled();
  });

  it.each([
    ["primary", "has-[:disabled]:hover:bg-primary"],
    ["secondary", "has-[:disabled]:hover:bg-secondary"],
    ["outline", "has-[:disabled]:hover:bg-background-control"],
    ["ghost", "has-[:disabled]:hover:bg-transparent"],
  ] as const)("keeps the %s wrapper on its resting surface while disabled children are hovered", (variant, guard) => {
    render(<SplitButton label="Save" variant={variant} isDisabled><MenuItem>Save and close</MenuItem></SplitButton>);
    expect(screen.getByRole("group")).toHaveClass(guard);
  });
});
