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
function lineRows(): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>('[data-slot="breakdown-line"]')];
}
function groupAt(index: number): HTMLElement {
  const row = lineRows()[index];
  if (!row) throw new Error(`No line at ${index}`);
  return row;
}

const result = { id: "r", label: "Balance", value: "−18" };

describe("Breakdown", () => {
  it("names a group around a plain dl whose line wrappers carry no role", () => {
    const { container } = render(<Breakdown aria-label="Calc" lines={lines} result={result} />);
    // ARIA in HTML: a div grouping dt/dd inside dl may only be role none/presentation, and a dl has no
    // role that takes a name, so the name sits on a wrapping group.
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute("data-slot", "breakdown");
    expect(screen.getByRole("group", { name: "Calc" })).toBe(root);
    expect(screen.getAllByRole("group")).toHaveLength(1);
    const list = root.querySelector("dl")!;
    expect(list.parentElement).toBe(root);
    expect(list).not.toHaveAttribute("aria-label");
    expect(list).not.toHaveAttribute("role");
    const rows = lineRows();
    expect(rows).toHaveLength(3);
    for (const row of rows) {
      expect(row.parentElement).toBe(list);
      expect(row).not.toHaveAttribute("role");
    }
    expect(rows.map((row) => row.querySelector('[data-slot="breakdown-label"]')!.textContent)).toEqual([
      "Delivered", "Goal22 working days × 5", "Balance",
    ]);
    expect(rows[2]).toBe(list.lastElementChild);
  });

  it("speaks operators with operatorLabels when given", () => {
    render(<Breakdown aria-label="Berekening" operatorLabels={{ minus: "min", result: "is" }} lines={[
      { id: "a", label: "Geleverd", value: "92" },
      { id: "b", label: "Doel", operator: "minus", value: "110" },
      { id: "c", label: "Over", operator: "plus", value: "30" },
    ]} result={result} />);
    const words = lineRows().map((row) => row.querySelector("dd")!.textContent);
    expect(words).toEqual(["92", "min 110", "plus 30", "is −18"]);
  });

  it("skips the unknown-id warning where process is not defined", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubGlobal("process", undefined);
    try {
      expect(() => render(<Breakdown aria-label="Calc" subtotalAfter={["zzz"]} lines={lines} />)).not.toThrow();
    } finally {
      vi.unstubAllGlobals();
    }
    expect(warn).not.toHaveBeenCalled();
  });

  it("speaks operators as words and the result as equals", () => {
    render(<Breakdown aria-label="Calc" lines={[
      { id: "a", label: "Delivered", value: "92" },
      { id: "b", label: "Goal", operator: "minus", value: "110" },
      { id: "c", label: "Carry", operator: "plus", value: "30" },
      { id: "d", label: "Rate", operator: "times", value: "2" },
      { id: "e", label: "Split", operator: "divide", value: "4" },
    ]} result={result} />);
    const words = lineRows().map((row) => row.querySelector("dd")!.textContent);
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

  it("end-aligns tabular values with logical classes and keeps label before detail", () => {
    const { container } = render(<Breakdown aria-label="Calc" lines={lines} />);
    const second = groupAt(1);
    expect(second.querySelector("dd")).toHaveClass("justify-end", "tabular-nums", "text-end");
    expect(second.querySelector("dd")).not.toHaveClass("text-right");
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
    expect(top.querySelector('[data-slot="breakdown-label"]')).not.toHaveClass("ps-4");
    // Logical padding: the indent sits on the reading-start side in right-to-left layouts too.
    expect(nested.querySelector('[data-slot="breakdown-label"]')).toHaveClass("ps-4");
    expect(nested.querySelector('[data-slot="breakdown-label"]')).not.toHaveClass("pl-4");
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

  it("forwards ref and DOM props to the named root and merges className last", () => {
    const ref = createRef<HTMLDivElement>();
    render(<Breakdown ref={ref} aria-label="Calc" data-testid="bd" className="custom" lines={lines} />);
    expect(ref.current).toBe(screen.getByTestId("bd"));
    expect(ref.current).toBe(screen.getByRole("group", { name: "Calc" }));
    expect(ref.current).toHaveClass("min-w-0", "custom");
    expect(ref.current!.querySelector("dl")).toHaveClass("grid");
  });
});
