// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createRef } from "react";
import { KitProvider } from "../../providers/kit-provider";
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
    expect(target).toHaveClass("min-h-(--size-step-4)");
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
    expect(container.querySelector('[data-tone="success"][data-slot="meter-fill"]')).toHaveClass("bg-success", "border-e-2", "border-background");
    expect(container.querySelector('[data-tone="info"][data-slot="meter-fill"]')).toHaveClass("border-e-2", "border-background", "rounded-e-pill");
    expect(container.querySelector('[data-slot="meter-track"]')).toHaveClass("h-(--size-step-2)");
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
    expect(container.querySelector('[data-slot="meter-track"]')).toHaveClass("h-(--size-step-1)");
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

const goal = { value: 110, label: "Target" };
const milestones = [{ id: "m1", value: 130, label: "Milestone 1" }, { id: "m2", value: 150, label: "Milestone 2" }];
const progress: MeterSegment[] = [
  { id: "done", label: "Done", value: 92, tone: "primary" },
  { id: "planned", label: "Planned", value: 24, tone: "primary", variant: "projected" },
];

describe("Meter target, markers and projected segments", () => {
  it("extends the scale past the target instead of throwing", () => {
    render(<Meter label="Goal" value={138} target={goal} markers={milestones} />);
    expect(screen.getByRole("progressbar").getAttribute("aria-valuemax")).toBe("150");
  });
  it("extends the scale to the target, value or segment total when they are the furthest", () => {
    const { rerender } = render(<Meter label="Goal" value={50} target={goal} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuemax", "110");
    rerender(<Meter label="Goal" value={50} target={goal} segments={progress} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuemax", "116");
    rerender(<Meter label="Goal" value={138} target={goal} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuemax", "138");
  });
  it("keeps the overflow guard with an explicit max", () => {
    expect(() => render(<Meter label="Goal" value={120} max={110} target={{ value: 100, label: "T" }} />)).toThrow(RangeError);
    expect(() => render(<Meter label="Goal" value={50} max={100} target={{ value: 100, label: "T" }} segments={[...progress, { id: "x", label: "X", value: 40, tone: "info" }]} />)).toThrow(RangeError);
  });
  it("keeps the default scale of 100 without a target", () => {
    render(<Meter label="Goal" value={40} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuemax", "100");
    expect(screen.getByRole("progressbar").getAttribute("aria-valuetext")).toContain("Not started: 60 of 100 (60%)");
  });
  it("measures percentages against the target", () => {
    render(<Meter label="Goal" value={138} target={goal} />);
    const text = screen.getByRole("progressbar").getAttribute("aria-valuetext")!;
    expect(text.startsWith("125%")).toBe(true);
    expect(text).toContain("Goal: 138 of 110 (125%)");
    expect(screen.getByText("125%")).toBeInTheDocument();
  });
  it("renders target at zero progress", () => {
    const { container } = render(<Meter label="Goal" value={0} target={goal} markers={milestones} />);
    expect(container.querySelector("[data-meter-target]")).toBeTruthy();
    expect(container.querySelectorAll("[data-meter-marker]")).toHaveLength(2);
    const text = screen.getByRole("progressbar").getAttribute("aria-valuetext")!;
    expect(text).toContain("Remaining: 110 of 110");
    fireEvent.mouseEnter(container.querySelector("[data-meter-remainder]")!);
    expect(screen.getByRole("tooltip")).toHaveTextContent("Remaining · 110 of 110 · 100%");
  });
  it("takes the projected and value-of wording from label props", () => {
    const { container } = render(<Meter label="Doel" value={92} target={goal} segments={progress} remainderLabel="Resterend"
      projectedLabel="gepland" valueOfLabel={(value, total) => `${value} van ${total}`} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "84%; Done: 92 van 110 (84%); Planned (gepland): 24 (22%); Resterend: 18 van 110 (16%); Target: 110");
    expect(screen.getByText("Done: 92 van 110")).toBeInTheDocument();
    expect(screen.getByText("Planned (gepland): 24")).toBeInTheDocument();
    fireEvent.mouseEnter(container.querySelector('[data-meter-segment="planned"]')!);
    expect(screen.getByRole("tooltip")).toHaveTextContent("Planned (gepland) · 24 · 22%");
    fireEvent.mouseEnter(container.querySelector('[data-meter-segment="done"]')!);
    expect(screen.getByRole("tooltip")).toHaveTextContent("Done · 92 van 110 · 84%");
    expect(container.textContent).not.toMatch(/projected| of /);
    cleanup();
    const view = render(<Meter label="Doel" value={50} target={goal} remainderLabel="Resterend" valueOfLabel={(value, total) => `${value} van ${total}`} />);
    fireEvent.mouseEnter(view.container.querySelector("[data-meter-remainder]")!);
    expect(screen.getByRole("tooltip")).toHaveTextContent("Resterend · 60 van 110 · 55%");
  });
  it("announces projected segments and excludes them from remaining", () => {
    const { container } = render(<Meter label="Goal" value={92} target={goal} segments={progress} />);
    const text = screen.getByRole("progressbar").getAttribute("aria-valuetext")!;
    expect(text).toBe("84%; Done: 92 of 110 (84%); Planned (projected): 24 (22%); Remaining: 18 of 110 (16%); Target: 110");
    const fill = container.querySelector('[data-variant="projected"]')!;
    expect(fill).toHaveAttribute("data-slot", "meter-fill");
    expect(fill).toHaveClass("bg-primary/25", "ring-1", "ring-inset", "ring-primary");
    expect(container.querySelector('[data-tone="primary"]:not([data-variant])')).toHaveClass("bg-primary");
    fireEvent.mouseEnter(container.querySelector('[data-meter-segment="planned"]')!);
    expect(screen.getByRole("tooltip")).toHaveTextContent("Planned (projected) · 24 · 22%");
  });
  it("draws projected segments after solid ones whatever the input order", () => {
    const { container } = render(<Meter label="Goal" value={92} target={goal} segments={[progress[1]!, progress[0]!]} />);
    expect([...container.querySelectorAll("[data-meter-segment]:not([data-meter-remainder])")].map((node) => node.getAttribute("data-meter-segment"))).toEqual(["done", "planned"]);
  });
  it("lists marks in the value text and places them on the scale", () => {
    const { container } = render(<Meter label="Goal" value={92} target={goal} markers={milestones} />);
    expect(screen.getByRole("progressbar").getAttribute("aria-valuetext")).toContain("Target: 110; Milestone 1: 130; Milestone 2: 150");
    const line = container.querySelector<HTMLElement>("[data-meter-target]")!;
    expect(parseFloat(line.style.left)).toBeCloseTo(110 / 150 * 100);
    expect(line).toHaveAttribute("aria-hidden", "true");
    const ticks = [...container.querySelectorAll<HTMLElement>("[data-meter-marker]")];
    expect(ticks.map((tick) => tick.getAttribute("data-meter-marker"))).toEqual(["m1", "m2"]);
    expect(ticks.map((tick) => parseFloat(tick.style.left))).toEqual([130 / 150 * 100, 100]);
    for (const tick of ticks) expect(tick).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector("[data-meter-target]")!.closest('[role="progressbar"]')).toBeTruthy();
  });
  it("defaults a marker id to its label and sizes marks with the meter", () => {
    const { container, rerender } = render(<Meter label="Goal" value={10} target={goal} markers={[{ value: 120, label: "Stretch" }]} />);
    expect(container.querySelector('[data-meter-marker="Stretch"]')).toHaveClass("h-(--size-step-3)");
    expect(container.querySelector("[data-meter-target]")).toHaveClass("h-(--size-step-4)");
    rerender(<Meter label="Goal" value={10} size="sm" target={goal} markers={[{ value: 120, label: "Stretch" }]} />);
    expect(container.querySelector('[data-meter-marker="Stretch"]')).toHaveClass("h-(--size-step-2)");
    expect(container.querySelector("[data-meter-target]")).toHaveClass("h-(--size-step-3)");
  });
  it("keeps marks without a tooltip", () => {
    const { container } = render(<Meter label="Goal" value={10} tooltip={false} target={goal} markers={milestones} />);
    expect(container.querySelector("[data-meter-target]")).toBeTruthy();
    expect(screen.getByRole("progressbar").getAttribute("aria-valuetext")).toContain("Milestone 2: 150");
  });
  it("toggles data-over-target only past the target", () => {
    const { container, rerender } = render(<Meter label="Goal" value={110} target={goal} />);
    expect(container.querySelector('[data-slot="meter"]')).not.toHaveAttribute("data-over-target");
    rerender(<Meter label="Goal" value={111} target={goal} />);
    expect(container.querySelector('[data-slot="meter"]')).toHaveAttribute("data-over-target");
    rerender(<Meter label="Goal" value={40} />);
    expect(container.querySelector('[data-slot="meter"]')).not.toHaveAttribute("data-over-target");
  });
  it("shows the remainder below the target, omits it at or over it, and honours remainderLabel", () => {
    const { rerender } = render(<Meter label="Goal" value={92} target={goal} />);
    expect(screen.getByRole("progressbar").getAttribute("aria-valuetext")).toContain("Remaining: 18 of 110 (16%)");
    rerender(<Meter label="Goal" value={92} target={goal} remainderLabel="To go" />);
    expect(screen.getByRole("progressbar").getAttribute("aria-valuetext")).toContain("To go: 18 of 110 (16%)");
    expect(screen.getByRole("progressbar").getAttribute("aria-valuetext")).not.toContain("Remaining");
    rerender(<Meter label="Goal" value={110} target={goal} />);
    expect(screen.getByRole("progressbar").getAttribute("aria-valuetext")).not.toMatch(/Remaining|To go/);
    rerender(<Meter label="Goal" value={130} target={goal} />);
    expect(screen.getByRole("progressbar").getAttribute("aria-valuetext")).not.toMatch(/Remaining|To go/);
    rerender(<Meter label="Work" value={40} remainderLabel="Left" />);
    expect(screen.getByRole("progressbar").getAttribute("aria-valuetext")).toContain("Left: 60 of 100 (60%)");
  });
  it("shows the full summary on the unfilled track once the target is met", () => {
    const { container } = render(<Meter label="Goal" value={120} target={goal} markers={milestones} />);
    fireEvent.mouseEnter(container.querySelector("[data-meter-remainder]")!);
    expect(screen.getByRole("tooltip")).toHaveTextContent("Goal: 120 of 110 (109%)");
    expect(screen.getByRole("tooltip")).toHaveTextContent("Milestone 2: 150");
  });
  it.each([
    ["non-finite target", { target: { value: NaN, label: "T" } }],
    ["zero target", { target: { value: 0, label: "T" } }],
    ["non-finite marker", { markers: [{ value: Infinity, label: "M" }] }],
    ["non-positive marker", { markers: [{ value: -1, label: "M" }] }],
    ["marker above an explicit max", { max: 100, markers: [{ value: 101, label: "M" }] }],
    ["target above an explicit max", { max: 100, target: { value: 101, label: "T" } }],
    ["duplicate marker ids", { markers: [{ id: "a", value: 10, label: "A" }, { id: "a", value: 20, label: "B" }] }],
    ["duplicate marker labels", { markers: [{ value: 10, label: "A" }, { value: 20, label: "A" }] }],
    ["marker sharing the target label", { target: goal, markers: [{ value: 20, label: "Target" }] }],
  ])("rejects invalid marks: %s", (_name, props) => {
    expect(() => render(<Meter label="Goal" value={1} {...props} />)).toThrow(RangeError);
  });
  it("formats every number with valueFormat", () => {
    const money = (amount: number) => `€${amount}`;
    const { container } = render(<Meter label="Budget" value={92} target={goal} valueFormat={money} segments={progress} markers={milestones} />);
    expect(screen.getByRole("progressbar").getAttribute("aria-valuetext")).toBe("84%; Done: €92 of €110 (84%); Planned (projected): €24 (22%); Remaining: €18 of €110 (16%); Target: €110; Milestone 1: €130; Milestone 2: €150");
    expect(screen.getByText("Done: €92 of €110")).toBeInTheDocument();
    expect(screen.getByText("Planned (projected): €24")).toBeInTheDocument();
    fireEvent.mouseEnter(container.querySelector('[data-meter-segment="done"]')!);
    expect(screen.getByRole("tooltip")).toHaveTextContent("Done · €92 of €110 · 84%");
  });
  it("uses the provider locale when no valueFormat is given", () => {
    render(<KitProvider locale="nl-NL" motion={false}><Meter label="Balance" value={1234.5} max={2000} /></KitProvider>);
    const text = screen.getByRole("progressbar").getAttribute("aria-valuetext")!;
    expect(text).toContain("1.234,5 of 2.000");
    expect(text).not.toContain("1,234.5");
  });
  it("shows mark labels only when asked", () => {
    const { rerender } = render(<Meter label="Goal" value={92} target={goal} markers={milestones} />);
    for (const label of ["Target", "Milestone 1", "Milestone 2"]) expect(screen.queryByText(label)).toBeNull();
    rerender(<Meter label="Goal" value={92} target={goal} markers={milestones} showMarkLabels />);
    for (const label of ["Target", "Milestone 1", "Milestone 2"]) expect(screen.getByText(label)).toBeInTheDocument();
    expect(screen.getByText("Target").closest("[aria-hidden]")).toHaveAttribute("aria-hidden", "true");
  });
  it("lists marks and projected swatches in the legend", () => {
    render(<Meter label="Goal" value={92} target={goal} markers={milestones} segments={progress} />);
    expect(screen.getByText("Target: 110")).toBeInTheDocument();
    expect(screen.getByText("Milestone 2: 150")).toBeInTheDocument();
    expect(screen.getByText("Planned (projected): 24")).toBeInTheDocument();
    expect(screen.getByRole("list").querySelector(".ring-inset")).toBeTruthy();
  });
  it("opens a keyboard summary that lists the marks and closes it with Escape", () => {
    render(<Meter label="Goal" value={92} target={goal} markers={milestones} segments={progress} />);
    const bar = screen.getByRole("progressbar");
    fireEvent.keyDown(document.body, { key: "Tab" });
    act(() => bar.focus());
    expect(screen.getByRole("tooltip")).toHaveTextContent("Target: 110; Milestone 1: 130; Milestone 2: 150");
    fireEvent.keyDown(bar, { key: "Escape" });
    expect(screen.queryByRole("tooltip")).toBeNull();
  });
});

describe("Meter polish", () => {
  it("hides mark labels that would collide, keeping their ticks and accessible names", () => {
    // jsdom has no layout: give each label a measured box, Milestone 1 overlapping Target.
    const boxes: Record<string, [number, number]> = { Target: [100, 140], "Milestone 1": [130, 190], "Milestone 2": [200, 260] };
    const spy = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      const box = boxes[this.textContent ?? ""];
      return (box ? { left: box[0], right: box[1], width: box[1] - box[0], top: 0, bottom: 16, height: 16, x: box[0], y: 0 } : { left: 0, right: 0, width: 0, top: 0, bottom: 0, height: 0, x: 0, y: 0 }) as DOMRect;
    });
    try {
      const { container } = render(<Meter label="Goal" value={92} target={goal} markers={milestones} showMarkLabels />);
      const label = (text: string) => screen.getByText(text);
      expect(label("Target")).not.toHaveAttribute("data-collides");
      expect(label("Milestone 1")).toHaveAttribute("data-collides", "true");
      expect(label("Milestone 1")).toHaveClass("invisible");
      expect(label("Milestone 2")).not.toHaveAttribute("data-collides");
      expect(label("Milestone 2")).not.toHaveClass("invisible");
      expect(container.querySelector("[data-meter-target]")).toBeTruthy();
      expect(container.querySelectorAll("[data-meter-marker]")).toHaveLength(2);
      expect(screen.getByRole("progressbar").getAttribute("aria-valuetext")).toContain("Milestone 1: 130");
    } finally {
      spy.mockRestore();
    }
  });

  it("keeps the target label when a marker label overlaps it from the left", () => {
    const boxes: Record<string, [number, number]> = { Early: [90, 130], Target: [110, 150] };
    const spy = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      const box = boxes[this.textContent ?? ""] ?? [0, 0];
      return { left: box[0], right: box[1], width: box[1] - box[0], top: 0, bottom: 16, height: 16, x: box[0], y: 0 } as DOMRect;
    });
    try {
      render(<Meter label="Goal" value={50} target={goal} markers={[{ value: 100, label: "Early" }]} showMarkLabels />);
      expect(screen.getByText("Target")).not.toHaveAttribute("data-collides");
      expect(screen.getByText("Early")).toHaveAttribute("data-collides", "true");
    } finally {
      spy.mockRestore();
    }
  });

  it("re-measures when a label changes width, for example after a font loads", () => {
    const observed: Element[] = [];
    let notify: () => void = () => {};
    class FakeResizeObserver {
      constructor(callback: () => void) { notify = callback; }
      observe(element: Element) { observed.push(element); }
      unobserve() {}
      disconnect() {}
    }
    vi.stubGlobal("ResizeObserver", FakeResizeObserver);
    const boxes: Record<string, [number, number]> = { Target: [100, 140], "Milestone 1": [160, 220] };
    const spy = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      const box = boxes[this.textContent ?? ""] ?? [0, 0];
      return { left: box[0], right: box[1], width: box[1] - box[0], top: 0, bottom: 16, height: 16, x: box[0], y: 0 } as DOMRect;
    });
    try {
      render(<Meter label="Goal" value={92} target={goal} markers={[milestones[0]!]} showMarkLabels />);
      const early = screen.getByText("Milestone 1");
      expect(observed).toContain(screen.getByText("Target"));
      expect(observed).toContain(early);
      expect(early).not.toHaveAttribute("data-collides");
      // The label grows wider (its font loaded) without the container resizing.
      boxes["Target"] = [100, 170];
      act(() => notify());
      expect(early).toHaveAttribute("data-collides", "true");
    } finally {
      spy.mockRestore();
      vi.unstubAllGlobals();
    }
  });

  it("shows every mark label when the layout cannot be measured", () => {
    render(<Meter label="Goal" value={92} target={goal} markers={milestones} showMarkLabels />);
    for (const text of ["Target", "Milestone 1", "Milestone 2"]) expect(screen.getByText(text)).not.toHaveAttribute("data-collides");
  });

  it("states the unfilled amount for projected segments without a target", () => {
    const { container } = render(<Meter label="Plan" value={40} segments={[{ id: "done", label: "Done", value: 40, tone: "primary" }, { id: "planned", label: "Planned", value: 30, tone: "primary", variant: "projected" }]} />);
    const remainder = container.querySelector<HTMLElement>("[data-meter-remainder]")!;
    expect(remainder.style.width).toBe("30%");
    expect(screen.getByRole("progressbar").getAttribute("aria-valuetext")).toBe("40%; Done: 40 of 100 (40%); Planned (projected): 30 (30%); Not started: 30 of 100 (30%)");
    fireEvent.mouseEnter(remainder);
    expect(screen.getByRole("tooltip")).toHaveTextContent("Not started · 30 of 100 · 30%");
  });

  it("renders no zero-width remainder target when segments fill the scale up to rounding error", () => {
    // 0.3 + 0.3 + 0.3 + 0.1 sums to 0.9999999999999999, not 1.
    const { container } = render(<Meter label="Split" value={0.6} max={1} segments={[{ id: "a", label: "A", value: 0.3, tone: "success" }, { id: "b", label: "B", value: 0.3, tone: "warning" }, { id: "c", label: "C", value: 0.3, tone: "info" }, { id: "d", label: "D", value: 0.1, tone: "chart-1" }]} />);
    expect(container.querySelector("[data-meter-remainder]")).toBeNull();
    expect(screen.getByRole("progressbar").getAttribute("aria-valuetext")).not.toContain("Not started");
    for (const segment of container.querySelectorAll<HTMLElement>("[data-meter-segment]")) expect(parseFloat(segment.style.width)).toBeGreaterThan(0);
  });
});


describe("Meter scale labels", () => {
  it("shows formatted scale endpoints when requested", () => {
    render(<Meter label="Margin" value={30} max={100} target={{ value: 12, label: "Hurdle" }} showScaleLabels valueFormat={(n) => `${n}%`} />);
    expect(screen.getByText("0%")).toBeInTheDocument();
    expect(screen.getByText("100%")).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Margin" })).toHaveAttribute("aria-valuemax", "100");
  });
  it("does not add scale labels by default", () => {
    const { container } = render(<Meter label="Progress" value={30} />);
    expect(container.querySelector('[data-slot="meter-scale-labels"]')).toBeNull();
  });
});
