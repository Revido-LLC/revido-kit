// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./table";

describe("plain Table", () => {
  it("matches the data table header and body surface", () => {
    const { container } = render(<Table><TableHeader><TableRow><TableHead>Name</TableHead></TableRow></TableHeader><TableBody><TableRow><TableCell>Ada</TableCell></TableRow></TableBody></Table>);
    expect(container.querySelector("th")).toHaveClass("bg-background-sunken", "text-2xs", "font-medium", "text-foreground-secondary");
    expect(container.querySelector("tbody tr")).toHaveClass("bg-background", "hover:bg-background-hover");
    expect(container.querySelector("td")).toHaveClass("bg-background");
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
});
