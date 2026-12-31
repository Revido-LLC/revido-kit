// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableTitle } from "./table";

afterEach(cleanup);

describe("plain Table", () => {
  it("matches the data table header and body surface", () => {
    const { container } = render(<Table><TableHeader><TableRow><TableHead>Name</TableHead></TableRow></TableHeader><TableBody><TableRow><TableCell>Ada</TableCell></TableRow></TableBody></Table>);
    expect(container.querySelector("th")).toHaveClass("bg-background-input-subtle", "text-xs", "font-medium", "text-foreground-tertiary", "h-(--size-step-10)");
    expect(container.querySelector("tbody tr")).toHaveClass("bg-background-raised", "hover:bg-background-hover");
    expect(container.querySelector("td")).toHaveClass("bg-background-raised");
  });

  it("aligns cells and headings with align, start by default", () => {
    const { container } = render(<Table><TableHeader><TableRow><TableHead>Name</TableHead><TableHead align="end">Total</TableHead><TableHead align="center">Flag</TableHead></TableRow></TableHeader><TableBody><TableRow><TableCell>Ada</TableCell><TableCell align="end">12</TableCell><TableCell align="center">x</TableCell></TableRow></TableBody></Table>);
    const [name, total, flag] = Array.from(container.querySelectorAll("th"));
    expect(name).toHaveClass("text-start");
    expect(total).toHaveClass("text-end", "tabular-nums");
    expect(flag).toHaveClass("text-center");
    const [first, second, third] = Array.from(container.querySelectorAll("td"));
    expect(first).not.toHaveClass("text-end", "text-center");
    expect(second).toHaveClass("text-end", "tabular-nums");
    expect(third).toHaveClass("text-center");
  });

  it("puts a detail under the title of a row, which keeps the name of the row to the title and the detail", () => {
    render(<table><tbody><tr><td><TableTitle detail="Feature">Accessibility audit</TableTitle></td></tr></tbody></table>);
    const title = screen.getByText("Accessibility audit");
    expect(title.closest('[data-slot="table-title"]')).toContainElement(screen.getByText("Feature"));
    expect(screen.getByRole("cell", { name: "Accessibility audit Feature" })).toBeInTheDocument();
  });
});
