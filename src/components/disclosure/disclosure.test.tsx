// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { Paperclip } from "lucide-react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../button/button";
import { Disclosure } from "./disclosure";

afterEach(cleanup);
const press = (el: HTMLElement) => {
  fireEvent.pointerDown(el, { pointerType: "mouse", button: 0, pointerId: 1 });
  fireEvent.pointerUp(el, { pointerType: "mouse", button: 0, pointerId: 1 });
  fireEvent.click(el);
};

describe("Disclosure", () => {
  it.each([[undefined, true], [0, false], [2, true]])("starts count %s expanded: %s", (count, expanded) => {
    render(<Disclosure title="Bugs" count={count}>Body</Disclosure>);
    expect(screen.getByRole("button", { name: /Bugs/ })).toHaveAttribute("aria-expanded", String(expanded));
  });

  it.each([true, false])("honors an explicit defaultExpanded=%s after the first item arrives", (defaultExpanded) => {
    const { rerender } = render(<Disclosure title="Bugs" count={0} defaultExpanded={defaultExpanded}>{null}</Disclosure>);
    expect(screen.getByRole("button", { name: /Bugs/ })).toHaveAttribute("aria-expanded", String(defaultExpanded));
    rerender(<Disclosure title="Bugs" count={1} defaultExpanded={defaultExpanded}>First bug</Disclosure>);
    expect(screen.getByRole("button", { name: /Bugs/ })).toHaveAttribute("aria-expanded", String(defaultExpanded));
  });

  it("turns each chevron by its own state, also inside an expanded parent", () => {
    // A group-data selector matches any expanded ancestor, so a nested, collapsed disclosure's
    // chevron used to read as open. The chevron follows its own disclosure only.
    render(<Disclosure title="Log" defaultExpanded><Disclosure title="Entry" defaultExpanded={false} inset="none"><p>Detail</p></Disclosure></Disclosure>);
    const chevron = (name: string) => screen.getByRole("button", { name }).querySelector('[data-slot="disclosure-chevron"]');
    expect(chevron("Log")).toHaveClass("rotate-0");
    expect(chevron("Entry")).toHaveClass("-rotate-90");
    fireEvent.click(screen.getByRole("button", { name: "Entry" }));
    expect(chevron("Entry")).toHaveClass("rotate-0");
    fireEvent.click(screen.getByRole("button", { name: "Log" }));
    expect(chevron("Log")).toHaveClass("-rotate-90");
  });

  it("marks its title with a stable slot, so apps find a section by name without reading its markup", () => {
    render(<Disclosure title="Tracking" count={2} description="Measured work"><p>Body</p></Disclosure>);
    const title = document.querySelector('[data-slot="disclosure-title"]');
    expect(title).toHaveTextContent("Tracking");
    expect(title?.textContent).toBe("Tracking");
    expect(title?.closest("button")).toHaveAttribute("slot", "trigger");
  });

  it("expands an untouched initially empty section when its first item arrives, only once", () => {
    const { rerender } = render(<Disclosure title="Bugs" count={0}>{null}</Disclosure>);
    const header = screen.getByRole("button", { name: /Bugs/ });
    expect(header).toHaveAttribute("aria-expanded", "false");
    rerender(<Disclosure title="Bugs" count={1}>First bug</Disclosure>);
    expect(header).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("First bug")).toBeVisible();
    press(header);
    rerender(<Disclosure title="Bugs" count={2}>Two bugs</Disclosure>);
    expect(header).toHaveAttribute("aria-expanded", "false");
  });

  it("respects a user who opened and closed an empty section before data arrived", () => {
    const { rerender } = render(<Disclosure title="Bugs" count={0}>{null}</Disclosure>);
    const header = screen.getByRole("button", { name: /Bugs/ });
    press(header);
    press(header);
    rerender(<Disclosure title="Bugs" count={1}>First bug</Disclosure>);
    expect(header).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText("First bug")).not.toBeVisible();
  });

  it("leaves controlled expansion with the caller when the count changes", () => {
    const onExpandedChange = vi.fn();
    const { rerender } = render(<Disclosure title="Bugs" count={0} isExpanded={false} onExpandedChange={onExpandedChange}>{null}</Disclosure>);
    rerender(<Disclosure title="Bugs" count={1} isExpanded={false} onExpandedChange={onExpandedChange}>First bug</Disclosure>);
    expect(screen.getByRole("button", { name: /Bugs/ })).toHaveAttribute("aria-expanded", "false");
    expect(onExpandedChange).not.toHaveBeenCalled();
  });

  it("reveals a no-count error body after an untouched empty load fails", () => {
    const { rerender } = render(<Disclosure title="Dependencies" count={0}>{null}</Disclosure>);
    rerender(<Disclosure title="Dependencies"><p role="alert">Could not load dependencies</p></Disclosure>);
    expect(screen.getByRole("alert")).toBeVisible();
    expect(screen.queryByLabelText("0 items")).toBeNull();
  });

  it("keeps the zero badge and add action visible while collapsed, opening an inline draft on add", () => {
    function InlineAdd() {
      const [adding, setAdding] = useState(false);
      return <Disclosure title="Bugs" count={0} emptyState={adding ? null : undefined} addAction={{ label: "Add bug", onPress: () => setAdding(true) }}>{adding ? <input aria-label="Bug draft" /> : null}</Disclosure>;
    }
    render(<InlineAdd />);
    const header = screen.getByRole("button", { name: /Bugs/ });
    expect(header).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByLabelText("0 items")).toBeVisible();
    const add = screen.getByRole("button", { name: "Add bug" });
    expect(add).toBeVisible();
    press(add);
    expect(header).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("textbox", { name: "Bug draft" })).toBeVisible();
  });

  it.each(["default", "compact"] as const)("sizes %s headers for their column", (density) => {
    render(<Disclosure title="Bugs" density={density}>Body</Disclosure>);
    const header = screen.getByRole("button", { name: "Bugs" });
    expect(header).toHaveClass(density === "compact" ? "text-xs" : "text-body", "font-medium", "items-start");
    expect(header.querySelector("svg")).toHaveClass(density === "compact" ? "size-(--size-step-3-5)" : "size-(--size-step-4)");
  });

  it("renders a compact Kit empty state with the section icon and creation button", () => {
    const onAdd = vi.fn();
    const { container } = render(<Disclosure title="Attachments" count={0} defaultExpanded emptyIcon={Paperclip} emptyState="No attachments yet" addAction={{ label: "Add attachment", onPress: onAdd }}>{null}</Disclosure>);
    const wrapper = container.querySelector('[data-slot="disclosure-empty"]')!;
    const state = wrapper.querySelector('[data-slot="empty-state"]');
    expect(state).toHaveAttribute("data-density", "compact");
    expect(state?.querySelector("svg")).toHaveClass("lucide-paperclip");
    expect(within(wrapper as HTMLElement).getByRole("heading", { name: "No attachments yet" })).toBeVisible();
    const add = within(wrapper as HTMLElement).getByRole("button", { name: "Add attachment" });
    expect(add).toHaveAttribute("data-variant", "secondary");
    press(add);
    expect(onAdd).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: /Attachments.*0 items/ })).toHaveAttribute("aria-expanded", "true");
  });

  it("suppresses the empty state for an inline draft and for a populated list", () => {
    const { container, rerender } = render(<Disclosure title="Links" count={0} defaultExpanded emptyState={null}><input aria-label="Link draft" /></Disclosure>);
    expect(container.querySelector('[data-slot="disclosure-empty"]')).toBeNull();
    expect(screen.getByLabelText("Link draft")).toBeVisible();
    rerender(<Disclosure title="Links" count={1}><p>One link</p></Disclosure>);
    expect(container.querySelector('[data-slot="empty-state"]')).toBeNull();
  });
  it("toggles with its header button and keeps content mounted", () => {
    render(<Disclosure title="Bugs" count={2}><input aria-label="draft" defaultValue="keep me" /></Disclosure>);
    const header = screen.getByRole("button", { name: /Bugs/ });
    const input = screen.getByLabelText("draft", { selector: "input" });
    fireEvent.change(input, { target: { value: "edited draft" } });
    expect(header).toHaveAttribute("aria-expanded", "true");
    press(header);
    expect(header).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByLabelText("draft", { selector: "input" })).toHaveValue("edited draft");
    expect(input).not.toBeVisible();
    press(header);
    expect(input).toBeVisible();
    expect(input).toHaveValue("edited draft");
  });

  it("header actions never toggle the section", () => {
    const onAdd = vi.fn();
    render(<Disclosure title="Bugs" actions={<Button size="sm" variant="ghost" onPress={onAdd}>Add bug</Button>}>x</Disclosure>);
    press(screen.getByRole("button", { name: "Add bug" }));
    expect(onAdd).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: /Bugs/ })).toHaveAttribute("aria-expanded", "true");
  });

  it("is controllable", () => {
    function C() {
      const [o, setO] = useState(false);
      return <Disclosure title="Tracking" isExpanded={o} onExpandedChange={setO}>body</Disclosure>;
    }
    render(<C />);
    const header = screen.getByRole("button", { name: /Tracking/ });
    expect(header).toHaveAttribute("aria-expanded", "false");
    press(header);
    expect(header).toHaveAttribute("aria-expanded", "true");
  });

  it("shows the count as a badge with a spoken label", () => {
    render(<Disclosure title="Comments" count={12}>x</Disclosure>);
    expect(screen.getByText("12")).toBeInTheDocument();
    expect(screen.getByLabelText("12 items")).toHaveAttribute("data-slot", "badge");
  });

  it("uses a real trigger linked to its panel and supports keyboard activation", () => {
    render(<Disclosure title="Tracking" density="compact" defaultExpanded={false}>Tracking details</Disclosure>);
    const header = screen.getByRole("button", { name: "Tracking" });
    expect(header.tagName).toBe("BUTTON");
    expect(document.getElementById(header.getAttribute("aria-controls")!)).toHaveTextContent("Tracking details");
    fireEvent.keyDown(header, { key: "Enter" });
    fireEvent.keyUp(header, { key: "Enter" });
    expect(header).toHaveAttribute("aria-expanded", "true");
  });

  it("uses a quiet inline empty state for compact groups and keeps only the header creation action", () => {
    const onAdd = vi.fn();
    const { container } = render(<Disclosure title="Evidence" density="compact" count={0} defaultExpanded emptyIcon={Paperclip} emptyState="No evidence" addAction={{ label: "Add evidence", onPress: onAdd }}>{null}</Disclosure>);
    const empty = container.querySelector('[data-slot="disclosure-empty"]')!;
    expect(empty.querySelector('[data-slot="empty-state"]')).toHaveAttribute("data-density", "inline");
    expect(empty).toHaveTextContent("No evidence");
    expect(empty.querySelector("svg")).toBeNull();
    expect(within(empty as HTMLElement).queryByRole("button")).toBeNull();
    const header = screen.getByRole("button", { name: /Evidence.*0 items/ });
    expect(header.parentElement?.parentElement).toHaveClass("py-2");
    const add = screen.getByRole("button", { name: "Add evidence" });
    expect(add).toBeVisible();
    press(add);
    expect(onAdd).toHaveBeenCalledOnce();
    expect(header).toHaveAttribute("aria-expanded", "true");
  });

  it("describes the trigger with the description without changing its name", () => {
    render(<Disclosure title="Approvals" description="Who signed off, and when." defaultExpanded={false}>Body</Disclosure>);
    const trigger = screen.getByRole("button", { name: "Approvals" });
    expect(trigger).toHaveAccessibleDescription("Who signed off, and when.");
    expect(within(trigger).queryByText("Who signed off, and when.")).toBeNull();
    expect(screen.getByText("Who signed off, and when.")).toBeVisible();
  });

  it("renders no description element or described-by reference without a description", () => {
    render(<Disclosure title="Approvals">Body</Disclosure>);
    expect(screen.getByRole("button", { name: "Approvals" })).not.toHaveAttribute("aria-describedby");
    expect(document.querySelector('[data-slot="disclosure-description"]')).toBeNull();
  });

  it("keeps the same content and toggle behaviour with inset none", () => {
    render(<Disclosure title="Activity" inset="none" defaultExpanded={false}>Entries</Disclosure>);
    const trigger = screen.getByRole("button", { name: "Activity" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    press(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Entries")).toBeVisible();
  });

  it("adds pressed feedback to the trigger and suppresses hover on a disabled add action", () => {
    render(<Disclosure title="Bugs" count={2} addAction={{ label: "Add bug", onPress: () => {}, isDisabled: true, disabledReason: "No access" }}>Body</Disclosure>);
    const trigger = screen.getByRole("button", { name: /Bugs/ });
    expect(trigger).toHaveClass("pressed:bg-background-hover", "duration-(--duration-fast)", "transition-colors");
    const add = screen.getByRole("button", { name: "Add bug" });
    expect(add).toHaveAttribute("aria-disabled", "true");
    expect(add).toHaveClass("aria-disabled:hover:bg-transparent", "aria-disabled:hover:text-foreground-tertiary");
  });
});
