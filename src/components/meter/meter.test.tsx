// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { createRef } from "react";
import { Meter, type MeterSegment } from "./meter";

const segments: MeterSegment[] = [
  { id: "deployed", label: "Deployed", value: 4, tone: "success" },
  { id: "claimed", label: "Claimed", value: 2, tone: "warning" },
  { id: "progress", label: "In progress", value: 15, tone: "info" },
];
afterEach(cleanup);

describe("Meter", () => {
  it("forwards a wrapper ref and DOM attributes for layout and descriptions", () => {
    const ref = createRef<HTMLDivElement>();
    render(<Meter label="Upload" value={50} ref={ref} id="upload-meter" data-testid="upload-meter" />);
    expect(ref.current).toBe(screen.getByTestId("upload-meter"));
    expect(ref.current).toHaveAttribute("id", "upload-meter");
    expect(screen.getByRole("progressbar", { name: "Upload" })).toHaveAttribute("aria-valuenow", "50");
  });
  it("announces the full breakdown even when the header and legend are hidden", () => {
    render(<Meter label="Features" value={6} max={26} valueText="6 delivered" segments={segments} showHeader={false} showLegend={false} />);
    const bar = screen.getByRole("progressbar", { name: "Features" });
    expect(bar).toHaveAttribute("aria-valuenow", "6");
    expect(bar).toHaveAttribute("aria-valuemax", "26");
    expect(bar).toHaveAttribute("aria-valuetext", "6 delivered; Deployed: 4 of 26 (15%); Claimed: 2 of 26 (8%); In progress: 15 of 26 (58%); Not started: 5 of 26 (19%)");
    expect(bar).toHaveAttribute("tabindex", "0");
    expect(screen.queryByRole("list")).toBeNull();
    expect(screen.queryByText("Features")).toBeNull();
  });

  it.each([
    ["deployed", "Deployed · 4 of 26 · 15%"],
    ["claimed", "Claimed · 2 of 26 · 8%"],
    ["progress", "In progress · 15 of 26 · 58%"],
    ["remainder", "Not started · 5 of 26 · 19%"],
  ])("shows the %s breakdown on hover", (id, text) => {
    const { container } = render(<Meter label="Features" value={6} max={26} segments={segments} />);
    const target = container.querySelector(`[data-meter-segment="${id}"]`)!;
    expect(target).toHaveClass("min-h-4");
    fireEvent.mouseEnter(target);
    expect(screen.getByRole("tooltip")).toHaveTextContent(text);
    fireEvent.mouseLeave(screen.getByRole("progressbar"));
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("opens one full breakdown on keyboard focus, retains it after hover and dismisses with Escape", () => {
    const { container } = render(<Meter label="Features" value={6} max={26} segments={segments} />);
    const bar = screen.getByRole("progressbar");
    fireEvent.keyDown(document.body, { key: "Tab" });
    act(() => bar.focus());
    expect(screen.getAllByRole("tooltip")).toHaveLength(1);
    expect(bar).toHaveAttribute("data-focus-visible", "true");
    for (const label of ["Deployed", "Claimed", "In progress", "Not started"]) expect(screen.getByRole("tooltip")).toHaveTextContent(label);
    fireEvent.mouseEnter(container.querySelector('[data-meter-segment="claimed"]')!);
    fireEvent.mouseLeave(bar);
    expect(screen.getByRole("tooltip")).toHaveTextContent("In progress");
    fireEvent.keyDown(bar, { key: "Escape" });
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("makes the interactive bar's hover, press, focus and open states visible", () => {
    const { container } = render(<Meter label="Features" value={6} max={26} segments={segments} />);
    const bar = screen.getByRole("progressbar");
    expect(bar).toHaveClass("cursor-pointer", "hover:bg-background-hover", "pressed:bg-background-active", "focus-visible:ring-3", "focus-visible:ring-ring/35");
    expect(bar).not.toHaveClass("bg-background-hover");
    fireEvent.mouseEnter(container.querySelector('[data-meter-segment="claimed"]')!);
    expect(screen.getByRole("tooltip")).toHaveTextContent("Claimed · 2 of 26 · 8%");
    expect(bar).toHaveClass("bg-background-hover");
    fireEvent.mouseLeave(bar);
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(bar).not.toHaveClass("bg-background-hover");
    fireEvent.keyDown(document.body, { key: "Tab" });
    act(() => bar.focus());
    expect(bar).toHaveFocus();
    expect(screen.getByRole("tooltip")).toBeInTheDocument();
    expect(bar).toHaveClass("bg-background-hover");
    fireEvent.keyDown(bar, { key: "Escape" });
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(bar).not.toHaveClass("bg-background-hover");
  });

  it("opens a segment on tap and closes it on a second tap", () => {
    const { container } = render(<Meter label="Features" value={6} max={26} segments={segments} />);
    const target = container.querySelector('[data-meter-segment="progress"]')!;
    fireEvent.click(target);
    expect(screen.getByRole("tooltip")).toHaveTextContent("In progress · 15 of 26 · 58%");
    fireEvent.click(target);
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("keeps the tapped segment when touch focus arrives before the emulated click", () => {
    const { container } = render(<Meter label="Features" value={6} max={26} segments={segments} />);
    const target = container.querySelector('[data-meter-segment="progress"]')!;
    const pointer = new Event("pointerdown", { bubbles: true });
    Object.defineProperty(pointer, "pointerType", { value: "touch" });
    fireEvent(target, pointer);
    fireEvent.focus(screen.getByRole("progressbar"));
    expect(screen.queryByRole("tooltip")).toBeNull();
    fireEvent.touchStart(target);
    fireEvent.touchEnd(target);
    fireEvent.focus(screen.getByRole("progressbar"));
    expect(screen.getByRole("tooltip")).toHaveTextContent("In progress · 15 of 26 · 58%");
    fireEvent.click(target);
    fireEvent.mouseLeave(screen.getByRole("progressbar"));
    fireEvent.focus(screen.getByRole("progressbar"));
    expect(screen.getByRole("tooltip")).toHaveTextContent("In progress · 15 of 26 · 58%");
    fireEvent.touchStart(target);
    fireEvent.touchEnd(target);
    fireEvent.click(target);
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("uses semantic fills, surface gaps, neutral legend text and bounded widths", () => {
    const { container } = render(<Meter label="Features" value={6} max={26} segments={segments} />);
    expect(container.querySelector('[data-tone="success"][data-slot="meter-fill"]')).toHaveClass("bg-success", "border-r-2", "border-background");
    expect(container.querySelector('[data-tone="info"][data-slot="meter-fill"]')).toHaveClass("border-r-2", "border-background", "rounded-r-pill");
    expect(container.querySelector('[data-slot="meter-track"]')).toHaveClass("h-2");
    expect(screen.getByRole("list")).toHaveClass("text-foreground-tertiary");
    expect(screen.getByText("In progress: 15 of 26")).toBeInTheDocument();
    expect(container.innerHTML).not.toMatch(/(?:bg|text)-(?:red|blue|green|amber|gray)-\d/);
    const widths = [...container.querySelectorAll<HTMLElement>("[data-meter-segment]")].map((node) => parseFloat(node.style.width));
    expect(widths.reduce((sum, width) => sum + width, 0)).toBeCloseTo(100);
  });

  it("keeps a caller's remainder ID distinct from the implicit empty remainder", () => {
    render(<Meter label="Work" value={3} max={10} segments={[{ id: "remainder", label: "Queued", value: 3, tone: "warning" }]} />);
    const bar = screen.getByRole("progressbar");
    const queued = bar.querySelector('[data-meter-segment="remainder"]:not([data-meter-remainder])')!;
    expect(queued.querySelector('[data-slot="meter-fill"]')).toHaveClass("bg-warning");
    fireEvent.mouseEnter(queued);
    expect(screen.getByRole("tooltip")).toHaveTextContent("Queued · 3 of 10 · 30%");
    fireEvent.mouseEnter(bar.querySelector('[data-meter-remainder]')!);
    expect(screen.getByRole("tooltip")).toHaveTextContent("Not started · 7 of 10 · 70%");
  });

  it("supports single, empty and small meters with wrapping headers and supporting content", () => {
    const { container } = render(<Meter label="A long upload label" value={0} size="sm" details="5 failed" trailing={<span>Retry available</span>} />);
    expect(container.querySelector('[data-slot="meter-track"]')).toHaveClass("h-1");
    expect(screen.getByText("A long upload label")).toHaveClass("whitespace-normal");
    expect(screen.getByText("5 failed")).toBeInTheDocument();
    expect(screen.getByText("Retry available")).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "0%; A long upload label: 0 of 100 (0%); Not started: 100 of 100 (100%)");
  });

  it("can disable the hover layer", () => {
    render(<Meter label="Quiet" value={50} tooltip={false} />);
    const bar = screen.getByRole("progressbar");
    expect(bar).not.toHaveAttribute("tabindex");
    for (const token of ["cursor-pointer", "hover:bg-background-hover", "pressed:bg-background-active", "focus-visible:ring-3", "focus-visible:ring-ring/35"]) expect(bar).not.toHaveClass(token);
    fireEvent.mouseEnter(bar);
    expect(screen.queryByRole("tooltip")).toBeNull();
    fireEvent.click(bar.querySelector('[data-meter-segment="value"]')!);
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(bar).not.toHaveClass("bg-background-hover");
  });

  it("keeps long labels readable in narrow headers, legends and tooltips", () => {
    const longLabel = "SupercalifragilisticexpialidociousSupercalifragilisticexpialidocious";
    const { container } = render(<Meter label={longLabel} value={1} max={3} segments={[{ id: "long", label: longLabel, value: 1, tone: "info" }]} />);
    expect(screen.getByText(longLabel)).toHaveClass("wrap-anywhere");
    expect(screen.getByText(`${longLabel}: 1 of 3`)).toHaveClass("min-w-0", "wrap-anywhere");
    fireEvent.mouseEnter(container.querySelector('[data-meter-segment="long"]')!);
    expect(screen.getByRole("tooltip")).toHaveClass("pointer-events-none", "wrap-anywhere");
    expect(screen.getByRole("tooltip")).toHaveTextContent(`${longLabel} · 1 of 3 · 33%`);
  });

  it("restores keyboard detail after a cancelled touch gesture", () => {
    const { container } = render(<Meter label="Features" value={6} max={26} segments={segments} />);
    const target = container.querySelector('[data-meter-segment="progress"]')!;
    fireEvent.touchStart(target);
    fireEvent.touchCancel(target);
    fireEvent.focus(screen.getByRole("progressbar"));
    expect(screen.getByRole("tooltip")).toHaveTextContent("Deployed: 4 of 26");
    expect(screen.getByRole("tooltip")).toHaveTextContent("Not started: 5 of 26");
  });

  it.each([
    { value: -1 }, { value: 101 }, { value: NaN }, { value: Infinity },
    { value: 1, max: 0 }, { value: 1, max: -1 }, { value: 1, max: Infinity },
    { value: 1, segments: [{ id: "bad", label: "Bad", value: -1, tone: "info" as const }] },
    { value: 1, segments: [{ id: "bad", label: "Bad", value: NaN, tone: "info" as const }] },
    { value: 1, max: 20, segments },
    { value: 1, segments: [segments[0]!, segments[0]!] },
  ])("rejects invalid or overflowing data: %j", (props) => {
    expect(() => render(<Meter label="Invalid" {...props} />)).toThrow(RangeError);
  });
});
