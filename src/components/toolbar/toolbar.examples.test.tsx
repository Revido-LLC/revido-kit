// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Control, ControlValues, ExamplesMeta } from "../../lib/examples";
import { examples, meta } from "./toolbar.examples";

afterEach(cleanup);

type ToolbarControls = {
  orientation: Extract<Control, { type: "select" }>;
  separators: Extract<Control, { type: "boolean" }>;
  itemCount: Extract<Control, { type: "number" }>;
  includeMenu: Extract<Control, { type: "boolean" }>;
  size: Extract<Control, { type: "select" }>;
};

const toolbarMeta: ExamplesMeta<ToolbarControls> = meta;
const defaultValues: ControlValues<ToolbarControls> = {
  orientation: "horizontal",
  separators: true,
  itemCount: 3,
  includeMenu: false,
  size: "md",
};

function preview(values: Partial<ControlValues<ToolbarControls>> = {}) {
  return toolbarMeta.playground?.({ ...defaultValues, ...values }, vi.fn());
}

describe("Toolbar examples", () => {
  it("is stable and exposes every playground control with supported choices", () => {
    expect(meta.status).toBe("stable");
    expect(toolbarMeta.controls).toMatchObject({
      orientation: { type: "select", options: ["horizontal", "vertical"], default: "horizontal" },
      separators: { type: "boolean" },
      itemCount: { type: "number", min: 2, max: 6 },
      includeMenu: { type: "boolean" },
      size: { type: "select", options: ["xs", "sm", "md", "lg"], default: "md" },
    });
    expect(meta.subcomponents).toContain("ToolbarSeparator");
  });

  it.each(["horizontal", "vertical"])("renders %s orientation and perpendicular separators", (orientation) => {
    render(preview({ orientation }));
    expect(screen.getByRole("toolbar")).toHaveAttribute("aria-orientation", orientation);
    const separators = screen.getAllByRole("separator");
    for (const separator of separators) {
      expect(separator.getAttribute("aria-orientation") ?? "horizontal").toBe(orientation === "horizontal" ? "vertical" : "horizontal");
    }
    const code = toolbarMeta.playgroundCode?.({ ...defaultValues, orientation });
    expect(code).toContain(`orientation="${orientation}"`);
    expect(code).toContain("<ToolbarSeparator");
  });

  it("removes separators when their control is off", () => {
    render(preview({ separators: false }));
    expect(screen.getByRole("toolbar")).toBeInTheDocument();
    expect(screen.queryByRole("separator")).not.toBeInTheDocument();
    expect(toolbarMeta.playgroundCode?.({ ...defaultValues, separators: false })).not.toContain("<ToolbarSeparator");
  });

  it.each([2, 4, 6])("renders %s controls when the item count changes", (itemCount) => {
    render(preview({ itemCount, includeMenu: false }));
    expect(within(screen.getByRole("toolbar")).getAllByRole("button")).toHaveLength(itemCount);
    for (let item = 1; item <= itemCount; item++) {
      expect(screen.getByRole("button", { name: `Action ${item}` })).toBeInTheDocument();
    }
    expect(toolbarMeta.playgroundCode?.({ ...defaultValues, itemCount, includeMenu: false })?.match(/<Button\b/g)).toHaveLength(itemCount);
  });

  it.each(["xs", "sm", "md", "lg"])("renders the chosen %s button size and includes it in the snippet", (size) => {
    render(preview({ size }));
    for (const button of within(screen.getByRole("toolbar")).getAllByRole("button")) {
      expect(button).toHaveAttribute("data-size", size);
    }
    expect(toolbarMeta.playgroundCode?.({ ...defaultValues, size })).toContain(`size="${size}"`);
  });

  it("adds a working MenuTrigger when enabled and removes it when disabled", async () => {
    const { rerender } = render(preview({ includeMenu: true }));
    const toolbar = screen.getByRole("toolbar");
    const trigger = within(toolbar).getByRole("button", { name: "More actions" });
    expect(within(toolbar).getAllByRole("button")).toHaveLength(defaultValues.itemCount + 1);
    expect(["true", "menu"]).toContain(trigger.getAttribute("aria-haspopup"));
    act(() => trigger.focus());
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    fireEvent.keyUp(trigger, { key: "ArrowDown" });
    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Reset view" })).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
    expect(toolbarMeta.playgroundCode?.({ ...defaultValues, includeMenu: true })).toContain("<MenuTrigger>");
    rerender(preview({ includeMenu: false }));
    expect(within(screen.getByRole("toolbar")).queryByRole("button", { name: "More actions" })).not.toBeInTheDocument();
    expect(within(screen.getByRole("toolbar")).getAllByRole("button").some((button) => ["true", "menu"].includes(button.getAttribute("aria-haspopup") ?? ""))).toBe(false);
    expect(toolbarMeta.playgroundCode?.({ ...defaultValues, includeMenu: false })).not.toContain("<MenuTrigger>");
  });

  it("offers a filter bar with real menus and a group separator", () => {
    const example = examples.find(({ name }) => name === "Filter bar");
    expect(example).toBeDefined();
    render(example!.render());
    const toolbar = screen.getByRole("toolbar");
    expect(within(toolbar).getByRole("separator")).toBeInTheDocument();
    const filter = within(toolbar).getByRole("button", { name: "Filter" });
    act(() => filter.focus());
    fireEvent.keyDown(filter, { key: "ArrowDown" });
    fireEvent.keyUp(filter, { key: "ArrowDown" });
    expect(screen.getByRole("menuitem", { name: "Status" })).toBeInTheDocument();
  });

  it("toggles Bold, Italic and Link independently through aria-pressed", () => {
    const example = examples.find(({ name }) => name === "Editor formatting");
    expect(example).toBeDefined();
    render(example!.render());
    const toolbar = screen.getByRole("toolbar");
    const bold = within(toolbar).getByRole("button", { name: "Bold" });
    const italic = within(toolbar).getByRole("button", { name: "Italic" });
    const link = within(toolbar).getByRole("button", { name: "Link" });
    for (const button of [bold, italic, link]) expect(button).toHaveAttribute("aria-pressed", "false");
    act(() => bold.focus());
    fireEvent.keyDown(bold, { key: "Enter" });
    fireEvent.keyUp(bold, { key: "Enter" });
    expect(bold).toHaveAttribute("aria-pressed", "true");
    expect(italic).toHaveAttribute("aria-pressed", "false");
    fireEvent.keyDown(bold, { key: "ArrowRight" });
    expect(italic).toHaveFocus();
    fireEvent.keyDown(italic, { key: " " });
    fireEvent.keyUp(italic, { key: " " });
    expect(italic).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(link);
    expect(link).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(bold);
    expect(bold).toHaveAttribute("aria-pressed", "false");
    expect(italic).toHaveAttribute("aria-pressed", "true");
    expect(link).toHaveAttribute("aria-pressed", "true");
    expect(example!.code).toContain("aria-pressed");
  });

  it("offers a gantt zoom group with keyboard selection and a separate Today action", () => {
    const example = examples.find(({ name }) => name === "Gantt zoom");
    expect(example).toBeDefined();
    render(example!.render());
    const toolbar = screen.getByRole("toolbar");
    const zoom = within(toolbar).getByRole("radiogroup", { name: /Zoom/i });
    const week = within(zoom).getByRole("radio", { name: "Week" });
    const month = within(zoom).getByRole("radio", { name: "Month" });
    expect(week).toHaveAttribute("aria-checked", "true");
    act(() => week.focus());
    fireEvent.keyDown(week, { key: "ArrowRight" });
    expect(month).toHaveFocus();
    fireEvent.keyDown(month, { key: "Enter" });
    fireEvent.keyUp(month, { key: "Enter" });
    expect(month).toHaveAttribute("aria-checked", "true");
    expect(week).toHaveAttribute("aria-checked", "false");
    expect(within(toolbar).getByRole("button", { name: "Today" })).toBeInTheDocument();
    expect(within(toolbar).getByRole("separator")).toBeInTheDocument();
  });
});

describe("toolbar overview preview", () => {
  it("shows one compact interaction", () => {
    render(toolbarMeta.preview!());
    expect(screen.getAllByRole("button")).toHaveLength(3);
    const bold = screen.getByRole("button", { name: "Bold" });
    fireEvent.click(bold);
    expect(bold).toHaveAttribute("aria-pressed", "true");
  });
});
