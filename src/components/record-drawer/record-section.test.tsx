// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../button/button";
import { RecordSection } from "./record-section";
import { PropertyField, PropertyGrid } from "../property/property-field";

afterEach(cleanup);
const press = (element: HTMLElement) => {
  fireEvent.keyDown(element, { key: "Enter" });
  fireEvent.keyUp(element, { key: "Enter" });
};

describe("RecordSection", () => {
  it.each(["main", "rail"] as const)("collapses empty %s sections with the count and add action still visible", (placement) => {
    render(<RecordSection title="Bugs" count={0} placement={placement} addAction={{ label: "Add bug", onPress: vi.fn() }}>{null}</RecordSection>);
    expect(screen.getByRole("button", { name: /Bugs/ })).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByLabelText("0 items")).toBeVisible();
    expect(screen.getByRole("button", { name: "Add bug" })).toBeVisible();
    expect(screen.getByText("No bugs yet")).not.toBeVisible();
  });

  it("automatically selects stacked main and inline rail emptiness when expanded", () => {
    const { container, rerender } = render(<RecordSection title="Bugs" count={0} defaultExpanded>{null}</RecordSection>);
    expect(container.querySelector('[data-slot="empty-state"]')).toHaveClass("flex-col", "text-center");
    expect(screen.getByRole("button", { name: /Bugs/ })).toHaveClass("text-body");
    rerender(<RecordSection title="Bugs" count={0} defaultExpanded placement="rail">{null}</RecordSection>);
    expect(container.querySelector('[data-slot="empty-state"]')).toHaveAttribute("data-density", "inline");
    expect(container.querySelector('[data-slot="empty-state"] svg')).toBeNull();
    expect(screen.getByRole("button", { name: /Bugs/ })).toHaveClass("text-xs");
  });

  it("keeps property rails in one column while main groups can use two", () => {
    const { container, rerender } = render(<RecordSection title="Properties" placement="rail"><PropertyGrid columns={2}><PropertyField label="Dates" span={2}>Values</PropertyField></PropertyGrid></RecordSection>);
    expect(container.querySelector('[data-slot="property-grid"]')).toHaveStyle({ gridTemplateColumns: "var(--record-label-width, var(--size-step-28)) minmax(0, 1fr)" });
    expect(container.querySelector('[data-slot="property-grid"]')).not.toHaveClass("grid-cols-1");
    expect(container.querySelector('[data-slot="property-field"]')).not.toHaveClass("col-span-2");
    rerender(<RecordSection title="Properties" placement="main"><PropertyGrid columns={2}><PropertyField label="Dates" span={2}>Values</PropertyField></PropertyGrid></RecordSection>);
    expect(container.querySelector('[data-slot="property-grid"]')!.className).toContain("grid-cols-[repeat(auto-fill,");
    expect(container.querySelector('[data-slot="property-field"]')).toHaveAttribute("data-span", "2");
  });
  it.each([0, 3])("renders the list count %s next to its title", (count) => {
    render(<RecordSection title="Tasks" count={count}>Content</RecordSection>);
    expect(screen.getByLabelText(`${count} items`)).toHaveTextContent(String(count));
    expect(screen.getByRole("button", { name: /Tasks/ })).toContainElement(screen.getByLabelText(`${count} items`));
  });

  it("keeps the add action separate from the toggle and supports keyboard activation", () => {
    const onAdd = vi.fn();
    const { container } = render(<RecordSection title="Tasks" count={2} defaultExpanded={false} addAction={{ label: "Add task", onPress: onAdd, shortcut: "T" }}>Tasks</RecordSection>);
    const header = screen.getByRole("button", { name: /Tasks/ });
    const add = screen.getByRole("button", { name: "Add task" });
    expect(add.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(header).not.toContainElement(add);
    act(() => add.focus());
    press(add);
    expect(onAdd).toHaveBeenCalledOnce();
    expect(header).toHaveAttribute("aria-expanded", "false");
    // The add action is always visible, filled or empty, so creation is discoverable without hover.
    expect(container.querySelector('[data-slot="disclosure-add"]')).not.toHaveClass("pointer-fine:opacity-0");
  });

  it("shows one compact Kit empty state with a button and keeps inline drafts mounted", () => {
    const onAdd = vi.fn();
    const { container } = render(<RecordSection title="Acceptance criteria" count={0} defaultExpanded addAction={{ label: "Add acceptance criterion", onPress: onAdd }}><input aria-label="Criterion draft" defaultValue="Keep this draft" /></RecordSection>);
    expect(screen.getAllByText("No acceptance criteria yet")).toHaveLength(1);
    const empty = container.querySelector('[data-slot="disclosure-empty"]')!;
    expect(empty.querySelector('[data-slot="empty-state"]')).toHaveAttribute("data-density", "compact");
    expect(empty.querySelector("svg")).toBeInTheDocument();
    press(within(empty as HTMLElement).getByRole("button", { name: "Add acceptance criterion" }));
    expect(onAdd).toHaveBeenCalledOnce();
    expect(container.querySelector('[data-slot="disclosure-add"]')).not.toHaveClass("pointer-fine:opacity-0");
    press(screen.getByRole("button", { name: /Acceptance criteria/ }));
    expect(screen.getByLabelText("Criterion draft")).toHaveValue("Keep this draft");
  });

  it("disables creation in both the header and empty state with the same reason", () => {
    const onAdd = vi.fn();
    render(<RecordSection title="Evidence" count={0} defaultExpanded addAction={{ label: "Add evidence", onPress: onAdd, isDisabled: true, disabledReason: "Only QA can add evidence" }}>{null}</RecordSection>);
    const actions = screen.getAllByRole("button", { name: "Add evidence" });
    expect(actions).toHaveLength(2);
    actions.forEach((action) => {
      expect(action).toHaveAccessibleDescription("Only QA can add evidence");
      press(action);
    });
    expect(onAdd).not.toHaveBeenCalled();
  });

  it("explains a disabled add action, remains focusable, and cannot invoke it", () => {
    const onAdd = vi.fn();
    render(<RecordSection title="Evidence" count={2} addAction={{ label: "Add evidence", onPress: onAdd, isDisabled: true, disabledReason: "Only QA can add evidence" }}>Evidence list</RecordSection>);
    const add = screen.getByRole("button", { name: "Add evidence" });
    expect(add).toHaveAttribute("aria-disabled", "true");
    expect(add).toHaveAccessibleDescription("Only QA can add evidence");
    expect(add).not.toBeDisabled();
    act(() => add.focus());
    expect(add).toHaveFocus();
    press(add);
    expect(onAdd).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: /Evidence/ })).toHaveAttribute("aria-expanded", "true");
  });

  it("supports independent extra header actions and the compact rail variant", () => {
    const onManage = vi.fn();
    const { container } = render(<RecordSection title="Links" count={0} defaultExpanded placement="rail" emptyState="No links yet" headerActions={<Button onPress={onManage}>Manage links</Button>}>Draft</RecordSection>);
    expect(container.querySelector('[data-slot="disclosure"]')).toHaveAttribute("data-density", "compact");
    expect(screen.getByText("No links yet")).toBeInTheDocument();
    press(screen.getByRole("button", { name: "Manage links" }));
    expect(onManage).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: /Links/ })).toHaveAttribute("aria-expanded", "true");
  });

  it("uses one inline empty message and one visible header add action in the rail", () => {
    const onAdd = vi.fn();
    const { container } = render(<RecordSection title="Dependencies" placement="rail" count={0} defaultExpanded emptyState="No dependencies" addAction={{ label: "Add dependency", onPress: onAdd }}>{null}</RecordSection>);
    const empty = container.querySelector('[data-slot="disclosure-empty"]')!;
    expect(empty.querySelector('[data-slot="empty-state"]')).toHaveAttribute("data-density", "inline");
    expect(empty).toHaveTextContent("No dependencies");
    expect(empty.querySelector("svg")).toBeNull();
    expect(within(empty as HTMLElement).queryByRole("button")).toBeNull();
    const add = screen.getByRole("button", { name: "Add dependency" });
    expect(add).toBeVisible();
    expect(add.closest('[data-slot="disclosure-add"]')).not.toHaveClass("pointer-fine:opacity-0");
    press(add);
    expect(onAdd).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: /Dependencies/ })).toHaveAttribute("aria-expanded", "true");
  });

  it("keeps disabled rail creation explained without duplicating it in the empty message", () => {
    const onAdd = vi.fn();
    render(<RecordSection title="Evidence" placement="rail" count={0} addAction={{ label: "Add evidence", onPress: onAdd, isDisabled: true, disabledReason: "Only QA can add evidence" }}>{null}</RecordSection>);
    const add = screen.getByRole("button", { name: "Add evidence" });
    expect(add).toHaveAccessibleDescription("Only QA can add evidence");
    expect(add).toHaveAttribute("aria-disabled", "true");
    press(add);
    expect(onAdd).not.toHaveBeenCalled();
  });
});
