// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DataTable } from "./data-table";

type R = { id: string; name: string };
const rows: R[] = [{ id: "a", name: "A" }, { id: "b", name: "B" }];
const columns = [{ accessorKey: "name", header: "Name" }, { accessorKey: "id", header: "Id" }, { id: "x", header: "X", cell: () => "x" }] as never;

// React Aria builds keyless placeholder cells for a footer row shorter than the
// column count; every DataTable shape must render without a React key warning.
describe("DataTable renders without React key warnings", () => {
  for (const [label, props] of [
    ["plain", {}],
    ["selectable", { selectable: true }],
    ["loading", { loading: true }],
    ["footer", { footer: [{ content: "Total" }] }],
    ["footer-full", { footer: [{ content: "Total", colSpan: 3 }] }],
    ["footer-selectable-full", { selectable: true, footer: [{ content: "Total", colSpan: 3 }] }],
    ["firstColumnWidth", { firstColumnWidth: "14rem" }],
    ["sticky", { stickyFirstColumn: true, stickyHeader: true }],
    ["sorting", { sorting: [{ id: "name", desc: false }] }],
    ["rowAction", { onRowAction: () => {} }],
    ["group+details", { renderGroupHeader: (r: R) => r.name, renderRowDetails: (r: R) => r.name }],
  ] as const) {
    it(label, () => {
      const spy = vi.spyOn(console, "error").mockImplementation(() => {});
      render(<DataTable aria-label="T" data={rows} columns={columns} {...(props as object)} />);
      const keyWarnings = spy.mock.calls.filter((c) => String(c[0]).includes("unique \"key\""));
      spy.mockRestore();
      expect(keyWarnings.length, label).toBe(0);
    });
  }
});

// Every DataTable shape must render without React console.error output (keys, controlled
// state, invalid props): one regression here fails the whole table for consumers.
describe("DataTable renders without React console errors", () => {
  for (const [label, props] of [
    ["selectable", { selectable: true }],
    ["loading", { selectable: true, loading: true }],
    ["grouped", { renderGroupHeader: (row: R) => row.name, renderRowDetails: (row: R) => row.name }],
    ["footer", { selectable: true, footer: [{ content: "Total" }] }],
    ["selectable+grouped+footer", { selectable: true, renderGroupHeader: (row: R) => row.name, renderRowDetails: (row: R) => row.name, footer: [{ content: "Total" }] }],
  ] as const) {
    it(label, () => {
      const spy = vi.spyOn(console, "error").mockImplementation(() => {});
      try {
        render(<DataTable aria-label="T" data={rows} columns={columns} {...(props as object)} />);
        expect(spy.mock.calls, label).toEqual([]);
      } finally {
        spy.mockRestore();
      }
    });
  }
});
