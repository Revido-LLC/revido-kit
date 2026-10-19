// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Button } from "../button/button";
import { Menu, MenuItem, MenuTrigger } from "../menu/menu";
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
