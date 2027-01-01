// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../components/button/button";
import { ExampleMatrix } from "./example-matrix";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("ExampleMatrix", () => {
  it("keeps both axes and every interactive cell in row-major order", () => {
    const onPress = vi.fn();
    render(<ExampleMatrix label="Button variants and sizes" rows={["primary", "outline"]} columns={["sm", "md"]}
      renderCell={(variant, size) => <Button variant={variant as "primary" | "outline"} onPress={() => onPress(variant, size)}>{`${variant} ${size}`}</Button>} />);
    const table = screen.getByRole("table", { name: "Button variants and sizes" });
    const rows = within(table).getAllByRole("row");
    expect(rows).toHaveLength(3);
    expect(within(rows[0]!).getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual(["sm", "md"]);
    expect(within(rows[1]!).getByRole("rowheader")).toHaveTextContent("primary");
    expect(within(rows[2]!).getByRole("rowheader")).toHaveTextContent("outline");
    // An empty corner is a cell, not a header without a name.
    expect(within(table).getAllByRole("cell").filter((cell) => cell.hasChildNodes())).toHaveLength(4);
    fireEvent.click(screen.getByRole("button", { name: "outline md" }));
    expect(onPress).toHaveBeenCalledWith("outline", "md");
  });

  it("uses a shared grid, scrolling container and sticky token-styled row headers", () => {
    const { container } = render(<ExampleMatrix label="Tones" rows={["md"]} columns={["success", "info"]} renderCell={(_, tone) => tone} />);
    expect(container.querySelector('[data-slot="example-matrix"]')).toHaveClass("min-w-0", "overflow-x-auto");
    expect(screen.getByRole("table")).toHaveClass("grid", "w-max", "min-w-full");
    expect(screen.getByRole("table").style.gridTemplateColumns).toBe("max-content repeat(2, minmax(max-content, 1fr))");
    expect(screen.getByRole("rowheader")).toHaveClass("sticky", "start-0", "bg-background-raised", "border-bs", "text-foreground-secondary");
    expect(screen.getAllByRole("cell")[0]).toHaveClass("px-3", "py-2");
    expect(container.querySelector(".flex-wrap")).toBeNull();
  });

  it("is a Tab stop only while it scrolls and holds nothing focusable", () => {
    let measure = () => {};
    vi.stubGlobal("ResizeObserver", class { constructor(callback: () => void) { measure = callback; } observe() {} disconnect() {} });
    const matrix = (cell: (tone: string) => ReactNode) => {
      const { container } = render(<ExampleMatrix label="Tones" rows={["md"]} columns={["success", "info"]} renderCell={(_, tone) => cell(tone)} />);
      return container.querySelector<HTMLElement>('[data-slot="example-matrix"]')!;
    };
    const resize = (element: HTMLElement, scrollWidth: number) => {
      Object.defineProperty(element, "clientWidth", { configurable: true, value: 300 });
      Object.defineProperty(element, "scrollWidth", { configurable: true, value: scrollWidth });
      act(() => measure());
    };
    const text = matrix((tone) => tone);
    resize(text, 300);
    expect(text).not.toHaveAttribute("tabindex");
    resize(text, 600);
    expect(text).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("group", { name: "Tones, scrollable" })).toBe(text);
    const controls = matrix((tone) => <Button>{tone}</Button>);
    resize(controls, 600);
    expect(controls).not.toHaveAttribute("tabindex");
  });

  it("supports descriptive axis labels without changing cell values", () => {
    render(<ExampleMatrix label="Size labels" rowHeading="Size" rows={["sm"]} columns={["md"]} rowLabel={() => "Small"} columnLabel={() => "Medium"} renderCell={(row, column) => `${row}/${column}`} />);
    expect(screen.getByRole("rowheader")).toHaveTextContent("Small");
    expect(screen.getByRole("columnheader", { name: "Medium" })).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Size" })).toBeInTheDocument();
    expect(screen.getAllByRole("cell").at(-1)).toHaveTextContent("sm/md");
  });
});
