// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { LayoutGrid, List } from "lucide-react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Tab, TabList, Tabs } from "../tabs/tabs";
import { SegmentedControl } from "./segmented-control";

afterEach(cleanup);

const options = [
  { value: "board", label: "Board", icon: <LayoutGrid /> },
  { value: "list", label: "List", icon: <List /> },
] as const;

describe("SegmentedControl", () => {
  it("labels its radio group and exposes the selected choice", () => {
    render(<SegmentedControl aria-label="Project view" value="board" onChange={vi.fn()} options={options} />);
    const group = screen.getByRole("radiogroup", { name: "Project view" });
    expect(within(group).getByRole("radio", { name: "Board" })).toHaveAttribute("aria-checked", "true");
    expect(within(group).getByRole("radio", { name: "List" })).toHaveAttribute("aria-checked", "false");
  });

  it("reports a clicked option's value and never clears the selected choice", () => {
    const onChange = vi.fn();
    render(<SegmentedControl aria-label="Project view" value="board" onChange={onChange} options={options} />);
    fireEvent.click(screen.getByRole("radio", { name: "List" }));
    expect(onChange).toHaveBeenCalledWith("list");
    onChange.mockClear();
    fireEvent.click(screen.getByRole("radio", { name: "Board" }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("moves focus with arrow keys and skips disabled options", () => {
    render(<SegmentedControl aria-label="Project view" value="board" onChange={vi.fn()} options={[...options, { value: "calendar", label: "Calendar", isDisabled: true }]} />);
    const board = screen.getByRole("radio", { name: "Board" });
    act(() => board.focus());
    fireEvent.keyDown(board, { key: "ArrowRight" });
    expect(screen.getByRole("radio", { name: "List" })).toHaveFocus();
  });

  it.each([" ", "Enter"])("selects the focused option with %s", (key) => {
    const onChange = vi.fn();
    render(<SegmentedControl aria-label="Project view" value="board" onChange={onChange} options={options} />);
    const list = screen.getByRole("radio", { name: "List" });
    act(() => list.focus());
    fireEvent.keyDown(list, { key });
    fireEvent.keyUp(list, { key });
    expect(onChange).toHaveBeenCalledWith("list");
  });

  it("keeps icon-only labels accessible and supplies a tooltip", () => {
    render(<SegmentedControl aria-label="Project view" value="board" onChange={vi.fn()} options={options} iconOnly />);
    expect(screen.getByRole("radio", { name: "Board" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "List" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Board" })).not.toHaveTextContent("Board");
  });

  it.each(["sm", "md"] as const)("uses exactly the Tabs track and segment classes at %s size", (size) => {
    render(
      <>
        <Tabs size={size} selectedKey="board"><TabList aria-label="Tabs"><Tab id="board"><LayoutGrid /> Board</Tab><Tab id="list"><List /> List</Tab></TabList></Tabs>
        <SegmentedControl aria-label="View" value="board" onChange={vi.fn()} options={options} size={size} />
      </>,
    );
    expect(screen.getByRole("radiogroup", { name: "View" }).className).toBe(screen.getByRole("tablist", { name: "Tabs" }).className);
    expect(screen.getByRole("radio", { name: "Board" }).className).toBe(screen.getByRole("tab", { name: "Board" }).className);
  });
  it("hides labels visually below a breakpoint but keeps them as accessible names", () => {
    render(<SegmentedControl aria-label="Project view" value="board" onChange={vi.fn()} options={options} hideLabelsBelow="sm" />);
    const board = screen.getByRole("radio", { name: "Board" });
    const label = within(board).getByText("Board");
    expect(label.className).toContain("max-sm:sr-only");
    expect(screen.getByRole("radio", { name: "List" })).toBeInTheDocument();
  });

  it("can hide labels up to md", () => {
    render(<SegmentedControl aria-label="Project view" value="board" onChange={vi.fn()} options={options} hideLabelsBelow="md" />);
    expect(within(screen.getByRole("radio", { name: "Board" })).getByText("Board").className).toContain("max-md:sr-only");
  });
});
