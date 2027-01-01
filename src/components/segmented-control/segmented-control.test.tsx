// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { LayoutGrid, List } from "lucide-react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Tab, TabList, Tabs } from "../tabs/tabs";
import { Toolbar } from "../toolbar/toolbar";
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

  describe("arrow keys", () => {
    const withDisabled = [...options, { value: "calendar", label: "Calendar", isDisabled: true }];
    function press(name: string, key: string) {
      const option = screen.getByRole("radio", { name });
      act(() => option.focus());
      fireEvent.keyDown(option, { key });
    }

    it.each([["ArrowRight", "Board", "list"], ["ArrowDown", "Board", "list"], ["ArrowLeft", "List", "board"], ["ArrowUp", "List", "board"]])("%s chooses the next option, as in every radio group", (key, from, to) => {
      const onChange = vi.fn();
      render(<SegmentedControl aria-label="Project view" value={from.toLowerCase()} onChange={onChange} options={withDisabled} />);
      press(from, key);
      expect(onChange).toHaveBeenCalledExactlyOnceWith(to);
      expect(document.activeElement).toHaveTextContent(new RegExp(to, "i"));
    });

    it("wraps around and skips disabled options", () => {
      const onChange = vi.fn();
      render(<SegmentedControl aria-label="Project view" value="list" onChange={onChange} options={withDisabled} />);
      press("List", "ArrowRight");
      expect(onChange).toHaveBeenCalledExactlyOnceWith("board");
      expect(screen.getByRole("radio", { name: "Board" })).toHaveFocus();
    });

    it("follows the reading direction", () => {
      const onChange = vi.fn();
      render(<div style={{ direction: "rtl" }}><SegmentedControl aria-label="Project view" value="board" onChange={onChange} options={[...options, { value: "table", label: "Table" }]} /></div>);
      press("Board", "ArrowLeft");
      expect(onChange).toHaveBeenCalledExactlyOnceWith("list");
    });

    it("leaves shortcuts with a modifier key alone", () => {
      const onChange = vi.fn();
      render(<SegmentedControl aria-label="Project view" value="board" onChange={onChange} options={options} />);
      act(() => screen.getByRole("radio", { name: "Board" }).focus());
      expect(fireEvent.keyDown(screen.getByRole("radio", { name: "Board" }), { key: "ArrowDown", altKey: true })).toBe(true);
      expect(onChange).not.toHaveBeenCalled();
    });

    it("only moves the focus with keyboardActivation=\"manual\"", () => {
      const onChange = vi.fn();
      render(<SegmentedControl aria-label="Project view" value="board" onChange={onChange} options={withDisabled} keyboardActivation="manual" />);
      press("Board", "ArrowRight");
      expect(screen.getByRole("radio", { name: "List" })).toHaveFocus();
      expect(onChange).not.toHaveBeenCalled();
    });

    it("only moves the focus inside a Toolbar, where the arrow keys belong to the toolbar", () => {
      const onChange = vi.fn();
      render(<Toolbar aria-label="Tools"><SegmentedControl aria-label="Project view" value="board" onChange={onChange} options={options} /><button type="button">Next</button></Toolbar>);
      press("Board", "ArrowRight");
      expect(screen.getByRole("radio", { name: "List" })).toHaveFocus();
      expect(onChange).not.toHaveBeenCalled();
    });

    it("is one Tab stop: the chosen option, or the first one while nothing is chosen", () => {
      const stops = () => screen.getAllByRole("radio").filter((option) => option.tabIndex === 0).map((option) => option.textContent);
      const { rerender } = render(<SegmentedControl aria-label="Project view" value="list" onChange={vi.fn()} options={options} />);
      expect(stops()).toEqual(["List"]);
      rerender(<SegmentedControl aria-label="Project view" value="" onChange={vi.fn()} options={options as never} />);
      expect(stops()).toEqual(["Board"]);
    });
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
    // The only additions are the positioning that anchors the sliding pill and the scroll treatment for a track
    // whose options do not fit (inert until the track carries data-overflow).
    const overflowOnly = (c: string) => c.startsWith("data-overflow:") || c.includes("group-data-overflow/segments:");
    const segmentedTrack = screen.getByRole("radiogroup", { name: "View" }).className.split(" ").filter((c) => c !== "relative" && c !== "isolate" && c !== "group/segments" && !overflowOnly(c));
    expect(segmentedTrack.join(" ")).toBe(screen.getByRole("tablist", { name: "Tabs" }).className);
    const segment = screen.getByRole("radio", { name: "Board" }).className.split(" ").filter((c) => !overflowOnly(c)).join(" ");
    expect(segment).toBe(screen.getByRole("tab", { name: "Board" }).className);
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
      // From the keyboard it jumps, so say that this change came from a pointer.
      fireEvent.pointerDown(document.body);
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

describe("SegmentedControl overflow", () => {
  const many = ["All", "Actions", "Input", "Records", "Charts", "Chat", "Navigate", "Layout"].map((label) => ({ value: label.toLowerCase(), label }));
  const scroll = new WeakMap<Element, number>();
  let layout: { scrollWidth: number; clientWidth: number; selectedLeft: number; selectedWidth: number };

  function mockLayout(next: typeof layout) {
    layout = next;
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockImplementation(function (this: HTMLElement) { return this.dataset.slot === "segmented-control" ? layout.scrollWidth : 0; });
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(function (this: HTMLElement) { return this.dataset.slot === "segmented-control" ? layout.clientWidth : 0; });
    vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockImplementation(function (this: HTMLElement) { return this.getAttribute("data-selected") === "true" ? layout.selectedLeft : 0; });
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(function (this: HTMLElement) { return this.getAttribute("data-selected") === "true" ? layout.selectedWidth : 0; });
    Object.defineProperty(HTMLElement.prototype, "scrollLeft", { configurable: true, get(this: Element) { return scroll.get(this) ?? 0; }, set(this: Element, value: number) { scroll.set(this, value); } });
  }

  afterEach(() => {
    vi.restoreAllMocks();
    delete (HTMLElement.prototype as { scrollLeft?: number }).scrollLeft;
  });

  it("stays a plain track when every option fits", () => {
    mockLayout({ scrollWidth: 200, clientWidth: 200, selectedLeft: 0, selectedWidth: 40 });
    render(<SegmentedControl aria-label="Job" value="all" onChange={vi.fn()} options={many} />);
    const track = screen.getByRole("radiogroup", { name: "Job" });
    expect(track).not.toHaveAttribute("data-overflow");
    expect(track).not.toHaveAttribute("data-overflow-start");
    expect(track).not.toHaveAttribute("data-overflow-end");
  });

  it("scrolls sideways when the options do not fit, and marks only the edges that hide more", () => {
    mockLayout({ scrollWidth: 600, clientWidth: 200, selectedLeft: 0, selectedWidth: 40 });
    render(<SegmentedControl aria-label="Job" value="all" onChange={vi.fn()} options={many} />);
    const track = screen.getByRole("radiogroup", { name: "Job" });
    expect(track).toHaveAttribute("data-overflow");
    expect(track).not.toHaveAttribute("data-overflow-start");
    expect(track).toHaveAttribute("data-overflow-end");
    track.scrollLeft = 400;
    fireEvent.scroll(track);
    expect(track).toHaveAttribute("data-overflow-start");
    expect(track).not.toHaveAttribute("data-overflow-end");
    track.scrollLeft = 150;
    fireEvent.scroll(track);
    expect(track).toHaveAttribute("data-overflow-start");
    expect(track).toHaveAttribute("data-overflow-end");
  });

  it("brings the selected option into view inside the track, clear of the edge fade, without scrolling the page", () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    const pageScroll = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    mockLayout({ scrollWidth: 600, clientWidth: 200, selectedLeft: 400, selectedWidth: 60 });
    render(<SegmentedControl aria-label="Job" value="navigate" onChange={vi.fn()} options={many} />);
    const track = screen.getByRole("radiogroup", { name: "Job" });
    expect(track.scrollLeft).toBe(400 + 60 - 200 + 24);
    expect(scrollIntoView).not.toHaveBeenCalled();
    expect(pageScroll).not.toHaveBeenCalled();
  });

  it("brings the selected option clear of the fade in a right-to-left track too", () => {
    // There the scroll position runs from 0 to -400, and what lies to the left of the first view has a negative offset.
    mockLayout({ scrollWidth: 600, clientWidth: 200, selectedLeft: -300, selectedWidth: 60 });
    const { rerender } = render(<div dir="rtl"><SegmentedControl aria-label="Job" value="navigate" onChange={vi.fn()} options={many} /></div>);
    const track = screen.getByRole("radiogroup", { name: "Job" });
    expect(track.scrollLeft).toBe(-300 - 24);
    layout = { ...layout, selectedLeft: 140 };
    rerender(<div dir="rtl"><SegmentedControl aria-label="Job" value="all" onChange={vi.fn()} options={many} /></div>);
    expect(track.scrollLeft).toBe(0);
  });

  it("can scroll in the server's markup, where nothing is measured yet", () => {
    const html = renderToString(<SegmentedControl aria-label="Job" value="all" onChange={vi.fn()} options={many} />);
    expect(html).toContain('data-overflow=""');
    mockLayout({ scrollWidth: 200, clientWidth: 200, selectedLeft: 0, selectedWidth: 40 });
    const { container } = render(<SegmentedControl aria-label="Job" value="all" onChange={vi.fn()} options={many} />);
    expect(container.firstElementChild).not.toHaveAttribute("data-overflow");
  });

  it("fades its edges as every other scroller of the Kit, also where the browser has no scroll timelines", () => {
    mockLayout({ scrollWidth: 600, clientWidth: 200, selectedLeft: 100, selectedWidth: 40 });
    vi.stubGlobal("CSS", { supports: () => false });
    render(<SegmentedControl aria-label="Job" value="records" onChange={vi.fn()} options={many} />);
    const track = screen.getByRole("radiogroup", { name: "Job" });
    expect(track).toHaveClass("data-overflow:scroll-fade-x");
    expect(track.style.getPropertyValue("--kit-fade-start")).toBe("0px");
    expect(track.style.getPropertyValue("--kit-fade-end")).toBe("min(400px, 1.5rem)");
    vi.unstubAllGlobals();
  });

  it("draws focus rings inside the track while it scrolls, so the scroll edge cannot clip them", () => {
    render(<SegmentedControl aria-label="Job" value="all" onChange={vi.fn()} options={many} />);
    expect(screen.getByRole("radio", { name: "All" }).className).toContain("group-data-overflow/segments:focus-visible:ring-inset");
  });
});

it("has options of 44px high to press on touch screens, none wider than it is drawn", () => {
  render(<SegmentedControl aria-label="View" value="a" onChange={() => {}} options={[{ value: "a", label: "A" }, { value: "b", label: "B" }]} />);
  for (const option of screen.getAllByRole("radio")) expect(option).toHaveClass("relative", "pointer-coarse:before:bottom-full", "pointer-coarse:after:top-full", "pointer-coarse:after:inset-x-0");
});

it("does not change its own layout to measure it when it starts in the browser", () => {
  const remove = vi.spyOn(Element.prototype, "removeAttribute");
  render(<SegmentedControl aria-label="View" value="a" onChange={() => {}} options={[{ value: "a", label: "A" }, { value: "b", label: "B" }]} />);
  expect(remove.mock.calls.filter(([name]) => name === "data-overflow")).toEqual([]);
  remove.mockRestore();
});
