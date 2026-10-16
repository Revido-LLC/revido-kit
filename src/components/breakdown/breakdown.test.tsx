// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Breakdown, type BreakdownLine } from "./breakdown";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const lines: BreakdownLine[] = [
  { id: "a", label: "Delivered", value: "92" },
  { id: "b", label: "Goal", operator: "minus", value: "110", detail: "22 working days × 5" },
];
function groupAt(index: number): HTMLElement {
  const group = screen.getAllByRole("group")[index];
  if (!group) throw new Error(`No group at ${index}`);
  return group;
}

const result = { id: "r", label: "Balance", value: "−18" };

describe("Breakdown", () => {
  it("renders a labelled dl with one group per line and the result last", () => {
    const { container } = render(<Breakdown aria-label="Calc" lines={lines} result={result} />);
    const root = container.querySelector("dl")!;
    expect(root).toHaveAttribute("data-slot", "breakdown");
    expect(screen.getByLabelText("Calc")).toBe(root);
    const groups = screen.getAllByRole("group");
    expect(groups).toHaveLength(3);
    expect(groups.map((group) => group.querySelector('[data-slot="breakdown-label"]')!.textContent)).toEqual([
      "Delivered", "Goal22 working days × 5", "Balance",
    ]);
    expect(groups[2]).toBe(root.lastElementChild);
  });

  it("speaks operators as words and the result as equals", () => {
    render(<Breakdown aria-label="Calc" lines={[
      { id: "a", label: "Delivered", value: "92" },
      { id: "b", label: "Goal", operator: "minus", value: "110" },
      { id: "c", label: "Carry", operator: "plus", value: "30" },
      { id: "d", label: "Rate", operator: "times", value: "2" },
      { id: "e", label: "Split", operator: "divide", value: "4" },
    ]} result={result} />);
    const words = screen.getAllByRole("group").map((group) => group.querySelector("dd")!.textContent);
    expect(words[0]).toBe("92");
    expect(words[1]).toMatch(/^minus/);
    expect(words[2]).toMatch(/^plus/);
    expect(words[3]).toMatch(/^times/);
    expect(words[4]).toMatch(/^divided by/);
    expect(words[5]).toMatch(/^equals/);
  });

  it("hides operator glyphs from assistive technology", () => {
    const { container } = render(<Breakdown aria-label="Calc" lines={lines} result={result} />);
    const glyphs = [...container.querySelectorAll('[data-slot="breakdown-operator"]')];
    expect(glyphs.map((glyph) => glyph.textContent)).toEqual(["", "−", "="]);
    for (const glyph of glyphs) expect(glyph).toHaveAttribute("aria-hidden", "true");
  });

  it("right-aligns tabular values and keeps label before detail", () => {
    const { container } = render(<Breakdown aria-label="Calc" lines={lines} />);
    const second = groupAt(1);
    expect(second.querySelector("dd")).toHaveClass("justify-end", "tabular-nums", "text-right");
    const dt = second.querySelector("dt")!;
    expect(dt.textContent).toBe("−Goal22 working days × 5");
    expect(container.querySelector('[data-slot="breakdown-detail"]')!.previousElementSibling!.textContent).toBe("Goal");
  });

  it("indents level 1 and mutes muted lines", () => {
    render(<Breakdown aria-label="Calc" lines={[
      { id: "a", label: "Working days", value: "22" },
      { id: "b", label: "Days off", operator: "minus", value: "2", level: 1 },
      { id: "c", label: "Cap room", value: "60", muted: true },
    ]} />);
    const [top, nested, muted] = [groupAt(0), groupAt(1), groupAt(2)];
    expect(top.querySelector('[data-slot="breakdown-label"]')).not.toHaveClass("pl-4");
    expect(nested.querySelector('[data-slot="breakdown-label"]')).toHaveClass("pl-4");
    expect(muted).toHaveAttribute("data-muted", "true");
    expect(muted.querySelector("dd")).toHaveClass("text-foreground-tertiary");
    expect(top).not.toHaveAttribute("data-muted");
  });

  it("draws subtotal rules only after listed ids and warns once on unknown ids", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(<Breakdown aria-label="Calc" subtotalAfter={["a", "zzz"]} lines={lines} result={result} />);
    const [a, b, r] = [groupAt(0), groupAt(1), groupAt(2)];
    expect(a).toHaveClass("border-b", "border-border-subtle");
    expect(b).not.toHaveClass("border-b");
    expect(r).toHaveClass("border-t", "border-border", "font-semibold");
    expect(warn).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls[0]?.[0])).toContain("zzz");
  });

  it("throws on duplicate ids, including the result id", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Breakdown aria-label="x" lines={[{ id: "a", label: "A", value: 1 }, { id: "a", label: "B", value: 2 }]} />)).toThrow(/duplicate/i);
    cleanup();
    expect(() => render(<Breakdown aria-label="x" lines={[{ id: "a", label: "A", value: 1 }]} result={{ id: "a", label: "R", value: 1 }} />)).toThrow(/duplicate/i);
  });

  it("keeps links inside detail focusable", () => {
    render(<Breakdown aria-label="Calc" lines={[{ id: "a", label: "Rate", value: "10", detail: <a href="/rates">Rate card</a> }]} />);
    const link = screen.getByRole("link", { name: "Rate card" });
    link.focus();
    expect(link).toHaveFocus();
  });

  it("uses compact row height for compact density", () => {
    render(<Breakdown aria-label="Calc" density="compact" lines={lines} result={result} />);
    for (const index of [0, 1, 2]) {
      const dd = groupAt(index).querySelector("dd");
      expect(dd).toHaveClass("min-h-control-compact");
      expect(dd).not.toHaveClass("min-h-row");
    }
  });

  it("keeps the value on the label's first line at narrow widths", () => {
    render(<Breakdown aria-label="Calc" lines={lines} />);
    const group = groupAt(1);
    expect(group.querySelector("dd")).toHaveClass("self-start", "whitespace-nowrap");
    expect(group.querySelector('[data-slot="breakdown-label"]')).toHaveClass("min-w-0");
    expect(group.querySelector('[data-slot="breakdown-detail"]')).toHaveClass("break-words");
  });

  it("forwards ref and DOM props and merges className last", () => {
    const ref = createRef<HTMLDListElement>();
    render(<Breakdown ref={ref} aria-label="Calc" data-testid="bd" className="custom" lines={lines} />);
    expect(ref.current).toBe(screen.getByTestId("bd"));
    expect(ref.current).toHaveClass("grid", "custom");
  });
});
