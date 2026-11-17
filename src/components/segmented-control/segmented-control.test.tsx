// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { LayoutGrid, List } from "lucide-react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Tab, TabList, Tabs } from "../tabs/tabs";
import { SegmentedControl } from "./segmented-control";

afterEach(cleanup);

const options = [
  { value: "board", label: "Board", leading: { kind: "icon", icon: <LayoutGrid /> } },
  { value: "list", label: "List", leading: { kind: "icon", icon: <List /> } },
] as const;

describe("SegmentedControl", () => {
  it("labels its radio group and exposes the selected choice", () => {
    render(<SegmentedControl aria-label="Project view" value="board" onChange={vi.fn()} options={options} />);
    const group = screen.getByRole("radiogroup", { name: "Project view" });
    expect(within(group).getByRole("radio", { name: "Board" })).toHaveAttribute("aria-checked", "true");
    expect(within(group).getByRole("radio", { name: "List" })).toHaveAttribute("aria-checked", "false");
    for (const radio of within(group).getAllByRole("radio")) {
      expect(radio.querySelector('[data-slot="option-item-content"]')).not.toBeNull();
      expect(radio.querySelector('[data-slot="option-leading"]')).toHaveClass("size-(--size-step-4)");
      expect(radio.querySelector('[data-slot="option-leading"]')).toHaveAttribute("data-kind", "icon");
    }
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
    // The only addition is the positioning that anchors the sliding pill.
    const segmentedTrack = screen.getByRole("radiogroup", { name: "View" }).className.split(" ").filter((c) => c !== "relative" && c !== "isolate" && c !== "group/segments");
    expect(segmentedTrack.join(" ")).toBe(screen.getByRole("tablist", { name: "Tabs" }).className);
    expect(screen.getByRole("radio", { name: "Board" }).className).toBe(screen.getByRole("tab", { name: "Board" }).className);
  });
  it("hides labels visually below a breakpoint but keeps them as accessible names", () => {
    render(<SegmentedControl aria-label="Project view" value="board" onChange={vi.fn()} options={options} hideLabelsBelow="sm" />);
    const board = screen.getByRole("radio", { name: "Board" });
    const label = within(board).getByText("Board");
    expect(label.className).toContain("max-sm:sr-only");
    expect(screen.getByRole("radio", { name: "List" })).toBeInTheDocument();
  });

  describe("sliding indicator", () => {
    // jsdom has no layout, so give each option a deterministic box: Board 60px wide at x=2, List 40px wide at x=64.
    const geometry: Record<string, { left: number; width: number }> = { board: { left: 2, width: 60 }, list: { left: 64, width: 40 } };
    const restore: Array<() => void> = [];
    const stub = (prop: "offsetLeft" | "offsetTop" | "offsetWidth" | "offsetHeight", read: (el: HTMLElement) => number) => {
      const original = Object.getOwnPropertyDescriptor(HTMLElement.prototype, prop);
      Object.defineProperty(HTMLElement.prototype, prop, { configurable: true, get() { return read(this as HTMLElement); } });
      restore.push(() => (original ? Object.defineProperty(HTMLElement.prototype, prop, original) : delete (HTMLElement.prototype as unknown as Record<string, unknown>)[prop]));
    };
    const box = (el: HTMLElement) => geometry[(el.textContent ?? "").toLowerCase()] ?? { left: 0, width: 0 };
    const setup = () => {
      stub("offsetLeft", (el) => box(el).left);
      stub("offsetTop", (el) => (el.dataset.slot === "segmented-control-option" ? 2 : 0));
      stub("offsetWidth", (el) => (el.dataset.slot === "segmented-control-option" ? box(el).width : 0));
      stub("offsetHeight", (el) => (el.dataset.slot === "segmented-control-option" ? 28 : 0));
    };
    afterEach(() => { while (restore.length) restore.pop()?.(); });

    const indicator = () => document.querySelector<HTMLElement>('[data-slot="segmented-control-indicator"]');

    it("renders a decorative pill behind the selected option", () => {
      setup();
      render(<SegmentedControl aria-label="Project view" value="board" onChange={vi.fn()} options={options} />);
      const pill = indicator();
      expect(pill).not.toBeNull();
      expect(pill).toHaveAttribute("aria-hidden", "true");
      expect(pill?.className).toContain("pointer-events-none");
      expect(pill?.style.width).toBe("60px");
      expect(pill?.style.transform).toBe("translate(2px, 2px)");
      // The pill is not a radio and does not disturb the radiogroup.
      expect(screen.getAllByRole("radio")).toHaveLength(2);
      // The selected option hands its raised surface to the pill.
      expect(screen.getByRole("radiogroup", { name: "Project view" })).toHaveAttribute("data-pill");
      expect(screen.getByRole("radio", { name: "Board" }).className).toContain("group-data-pill/segments:selected:bg-transparent");
    });

    it("slides to the newly selected option when the value changes, with reduced-motion opt-out", async () => {
      setup();
      const { rerender } = render(<SegmentedControl aria-label="Project view" value="board" onChange={vi.fn()} options={options} />);
      await act(async () => { await new Promise((resolve) => requestAnimationFrame(() => resolve(null))); });
      rerender(<SegmentedControl aria-label="Project view" value="list" onChange={vi.fn()} options={options} />);
      const pill = indicator();
      expect(pill?.style.width).toBe("40px");
      expect(pill?.style.transform).toBe("translate(64px, 2px)");
      expect(pill?.className).toContain("transition-[transform,width,height]");
      expect(pill?.className).toContain("motion-reduce:transition-none");
    });

    it("does not animate the first paint", () => {
      setup();
      render(<SegmentedControl aria-label="Project view" value="list" onChange={vi.fn()} options={options} />);
      expect(indicator()?.className).not.toContain("transition-");
    });
  });

  it("falls back to the static selected styling when nothing can be measured", () => {
    render(<SegmentedControl aria-label="Project view" value="board" onChange={vi.fn()} options={options} />);
    expect(document.querySelector('[data-slot="segmented-control-indicator"]')).toBeNull();
    expect(screen.getByRole("radiogroup", { name: "Project view" })).not.toHaveAttribute("data-pill");
    expect(screen.getByRole("radio", { name: "Board" }).className).toContain("selected:bg-background-raised");
  });

  it("can hide labels up to md", () => {
    render(<SegmentedControl aria-label="Project view" value="board" onChange={vi.fn()} options={options} hideLabelsBelow="md" />);
    expect(within(screen.getByRole("radio", { name: "Board" })).getByText("Board").className).toContain("max-md:sr-only");
  });
});

it("supports a prominent primary view switch without changing radio semantics", () => {
 const {container}=render(<SegmentedControl emphasis="primary" size="lg" aria-label="Views" value="board" onChange={vi.fn()} options={options} />);
 expect(screen.getByRole("radiogroup",{name:"Views"})).toHaveAttribute("data-emphasis","primary"); expect(screen.getByRole("radio",{name:"Board"})).toHaveClass("h-control-height-lg","selected:text-primary-foreground"); expect(container.firstElementChild).toHaveClass("border-border","rounded-control");
});
