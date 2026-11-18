// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../button/button";
import { Menu, MenuItem, MenuTrigger } from "../menu/menu";
import { SegmentedControl } from "../segmented-control/segmented-control";
import { Select } from "../select/select";
import { Toolbar, ToolbarSeparator } from "./toolbar";

afterEach(cleanup);

describe("Toolbar", () => {
  it("is a labelled toolbar with a vertical separator", () => {
    render(
      <Toolbar aria-label="Filters">
        <Button size="sm">Status</Button>
        <ToolbarSeparator />
        <Button size="sm">Owner</Button>
      </Toolbar>,
    );
    const toolbar = screen.getByRole("toolbar", { name: "Filters" });
    expect(toolbar.className).toContain("gap-1");
    // The host owns the surrounding surface; Toolbar only arranges its controls.
    const shellClasses = toolbar.className.split(/\s+/).filter((token) => /^(rounded|border|bg|shadow)(?:-|$)/.test(token));
    expect(shellClasses).toEqual([]);
    expect(screen.getByRole("separator")).toHaveAttribute("aria-orientation", "vertical");
  });

  it("moves focus between controls with arrow keys", () => {
    render(
      <Toolbar aria-label="Display">
        <Button size="sm">List</Button>
        <Button size="sm">Board</Button>
        <Button size="sm">Calendar</Button>
      </Toolbar>,
    );
    const list = screen.getByRole("button", { name: "List" });
    act(() => list.focus());
    fireEvent.keyDown(list, { key: "ArrowRight" });
    expect(screen.getByRole("button", { name: "Board" })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "ArrowLeft" });
    expect(list).toHaveFocus();
  });

  it("skips disabled controls and separators when navigating", () => {
    render(
      <Toolbar aria-label="Display">
        <Button>List</Button>
        <ToolbarSeparator />
        <Button disabled>Board</Button>
        <Button>Calendar</Button>
      </Toolbar>,
    );
    const list = screen.getByRole("button", { name: "List" });
    const calendar = screen.getByRole("button", { name: "Calendar" });
    act(() => list.focus());
    fireEvent.keyDown(list, { key: "ArrowRight" });
    expect(calendar).toHaveFocus();
    fireEvent.keyDown(calendar, { key: "ArrowRight" });
    expect(calendar).toHaveFocus();
    fireEvent.keyDown(calendar, { key: "ArrowLeft" });
    expect(list).toHaveFocus();
    expect(screen.getByRole("button", { name: "Board" })).toBeDisabled();
  });

  it.each([false, true])("allows Tab to leave the entire bar (backwards: %s) and restores the last focused control", (shiftKey) => {
    render(
      <>
        <Button>Before</Button>
        <Toolbar aria-label="Display">
          <Button>List</Button>
          <Button>Board</Button>
          <Button>Calendar</Button>
        </Toolbar>
        <Button>After</Button>
      </>,
    );
    const list = screen.getByRole("button", { name: "List" });
    const board = screen.getByRole("button", { name: "Board" });
    const calendar = screen.getByRole("button", { name: "Calendar" });
    act(() => list.focus());
    fireEvent.keyDown(list, { key: "ArrowRight" });
    expect(board).toHaveFocus();

    // jsdom does not implement native Tab navigation. React Aria must place
    // focus at the edge and leave the event unprevented for the browser.
    expect(fireEvent.keyDown(board, { key: "Tab", shiftKey })).toBe(true);
    expect(shiftKey ? list : calendar).toHaveFocus();
    act(() => screen.getByRole("button", { name: shiftKey ? "Before" : "After" }).focus());
    act(() => (shiftKey ? calendar : list).focus());
    expect(board).toHaveFocus();
  });

  it("uses up/down navigation and a horizontal divider for a vertical toolbar", () => {
    render(
      <Toolbar aria-label="Formatting" orientation="vertical">
        <Button>Bold</Button>
        <ToolbarSeparator />
        <Button>Italic</Button>
      </Toolbar>,
    );
    expect(screen.getByRole("toolbar", { name: "Formatting" })).toHaveAttribute("aria-orientation", "vertical");
    const separator = screen.getByRole("separator");
    // Horizontal is the implicit ARIA orientation for a separator.
    expect(separator.getAttribute("aria-orientation") ?? "horizontal").toBe("horizontal");
    expect(separator).toHaveClass("h-px", "w-full");
    const bold = screen.getByRole("button", { name: "Bold" });
    const italic = screen.getByRole("button", { name: "Italic" });
    act(() => bold.focus());
    fireEvent.keyDown(bold, { key: "ArrowDown" });
    expect(italic).toHaveFocus();
    fireEvent.keyDown(italic, { key: "ArrowUp" });
    expect(bold).toHaveFocus();
    fireEvent.keyDown(bold, { key: "ArrowRight" });
    expect(bold).toHaveFocus();
  });

  it("keeps md controls at the 32px token height without adding a card surface", () => {
    render(<Toolbar aria-label="Actions" className="flex-wrap"><Button>Refresh</Button></Toolbar>);
    const toolbar = screen.getByRole("toolbar", { name: "Actions" });
    expect(toolbar).toHaveClass("flex", "items-center", "gap-1", "flex-wrap");
    expect(toolbar.className).not.toMatch(/(?:bg-|rounded-|shadow-)/);
    expect(screen.getByRole("button", { name: "Refresh" })).toHaveClass("h-control-height-md");
  });

  it.each(["Enter", " ", "ArrowDown"])("opens a menu with %s and restores focus on Escape", async (key) => {
    render(
      <Toolbar aria-label="List controls">
        <Button>Refresh</Button>
        <MenuTrigger>
          <Button>Filter</Button>
          <Menu><MenuItem id="status">Status</MenuItem><MenuItem id="owner">Owner</MenuItem></Menu>
        </MenuTrigger>
        <Button>Export</Button>
      </Toolbar>,
    );
    const trigger = screen.getByRole("button", { name: "Filter" });
    act(() => screen.getByRole("button", { name: "Refresh" }).focus());
    fireEvent.keyDown(document.activeElement!, { key: "ArrowRight" });
    expect(trigger).toHaveFocus();
    fireEvent.keyDown(trigger, { key });
    fireEvent.keyUp(trigger, { key });
    expect(screen.getByRole("menu")).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "Status" })).toHaveFocus());
    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
    expect(screen.getByRole("menuitem", { name: "Owner" })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
    fireEvent.keyDown(trigger, { key: "ArrowRight" });
    expect(screen.getByRole("button", { name: "Export" })).toHaveFocus();
  });

  it.each(["Enter", " ", "ArrowDown"])("opens Select with %s and preserves selection and Escape focus", async (key) => {
    const onSelectionChange = vi.fn();
    render(
      <Toolbar aria-label="Timeline controls">
        <Button>Display</Button>
        <Select aria-label="Zoom" defaultSelectedKey="week" items={[{ id: "week", label: "Week" }, { id: "month", label: "Month" }]} onSelectionChange={onSelectionChange} />
        <Button>Today</Button>
      </Toolbar>,
    );
    const trigger = screen.getByRole("button", { name: /Zoom/ });
    act(() => screen.getByRole("button", { name: "Display" }).focus());
    fireEvent.keyDown(document.activeElement!, { key: "ArrowRight" });
    expect(trigger).toHaveFocus();
    fireEvent.keyDown(trigger, { key });
    fireEvent.keyUp(trigger, { key });
    const listbox = screen.getByRole("listbox");
    fireEvent.click(within(listbox).getByRole("option", { name: "Month" }));
    expect(onSelectionChange).toHaveBeenCalledWith("month");
    expect(trigger).toHaveTextContent("Month");
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    fireEvent.keyUp(trigger, { key: "ArrowDown" });
    fireEvent.keyDown(screen.getByRole("listbox"), { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
    fireEvent.keyDown(trigger, { key: "ArrowRight" });
    expect(screen.getByRole("button", { name: "Today" })).toHaveFocus();
  });

  it.each(["Enter", " "])("keeps a segmented control selectable with %s and allows arrows out of the group", (key) => {
    const onChange = vi.fn();
    function Controls() {
      const [zoom, setZoom] = useState("week");
      return (
        <Toolbar aria-label="Timeline controls">
          <Button>Display</Button>
          <SegmentedControl aria-label="Zoom" value={zoom} onChange={(value) => { setZoom(value); onChange(value); }} options={[{ value: "week", label: "Week" }, { value: "month", label: "Month" }, { value: "year", label: "Year", isDisabled: true }]} />
          <Button>Today</Button>
        </Toolbar>
      );
    }
    render(<Controls />);
    const week = screen.getByRole("radio", { name: "Week" });
    const month = screen.getByRole("radio", { name: "Month" });
    act(() => screen.getByRole("button", { name: "Display" }).focus());
    fireEvent.keyDown(document.activeElement!, { key: "ArrowRight" });
    expect(week).toHaveFocus();
    fireEvent.keyDown(week, { key: "ArrowRight" });
    expect(month).toHaveFocus();
    fireEvent.keyDown(month, { key });
    fireEvent.keyUp(month, { key });
    expect(onChange).toHaveBeenCalledWith("month");
    expect(month).toHaveAttribute("aria-checked", "true");
    fireEvent.keyDown(month, { key: "ArrowRight" });
    expect(screen.getByRole("button", { name: "Today" })).toHaveFocus();
    expect(screen.getByRole("radio", { name: "Year" })).toBeDisabled();
  });

  it.each([
    ["Select", "Enter"],
    ["Select", " "],
    ["MenuTrigger", "Enter"],
    ["MenuTrigger", " "],
  ])("navigates past %s with ArrowDown and opens it with %s in a vertical toolbar", (composite, key) => {
    render(
      <Toolbar aria-label="Vertical controls" orientation="vertical">
        {composite === "Select" ? (
          <Select aria-label="Zoom" items={[{ id: "week", label: "Week" }]} />
        ) : (
          <MenuTrigger><Button>Filter</Button><Menu><MenuItem id="status">Status</MenuItem></Menu></MenuTrigger>
        )}
        <Button>Today</Button>
      </Toolbar>,
    );
    const trigger = screen.getByRole("button", { name: composite === "Select" ? /Zoom/ : "Filter" });
    act(() => trigger.focus());
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    fireEvent.keyUp(trigger, { key: "ArrowDown" });
    expect(screen.getByRole("button", { name: "Today" })).toHaveFocus();
    expect(screen.queryByRole(composite === "Select" ? "listbox" : "menu")).not.toBeInTheDocument();
    fireEvent.keyDown(document.activeElement!, { key: "ArrowUp" });
    expect(trigger).toHaveFocus();
    fireEvent.keyDown(trigger, { key });
    fireEvent.keyUp(trigger, { key });
    expect(screen.getByRole(composite === "Select" ? "listbox" : "menu")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Today", hidden: true })).not.toHaveFocus();
  });

  it("opens a menu from a Kit Button trigger inside the toolbar", () => {
    render(
      <Toolbar aria-label="List controls">
        <MenuTrigger>
          <Button>Filter</Button>
          <Menu aria-label="Filter by">
            <MenuItem>Status</MenuItem>
          </Menu>
        </MenuTrigger>
      </Toolbar>,
    );
    const trigger = screen.getByRole("button", { name: "Filter" });
    fireEvent.pointerDown(trigger, { pointerType: "mouse", button: 0, pointerId: 1 });
    fireEvent.pointerUp(trigger, { pointerType: "mouse", button: 0, pointerId: 1 });
    fireEvent.click(trigger);
    // Named by its trigger ("Filter") via aria-labelledby.
    expect(screen.getByRole("menu", { name: "Filter" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Status" })).toBeInTheDocument();
  });
});
