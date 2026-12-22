// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KitProvider } from "../../providers/kit-provider";
import { DataTable, type RowSelectionState } from ".";

afterEach(cleanup);

const data = Array.from({ length: 6 }, (_, index) => ({ id: `r${index}`, name: `Row ${index}` }));
const columns = [{ id: "name", accessorKey: "name", header: "Name" }] as never;
const toggleAll = () => fireEvent.click(screen.getAllByRole("checkbox")[0]!);

describe("DataTable select all", () => {
  it("skips rows that cannot be selected", () => {
    const onChange = vi.fn();
    render(<DataTable aria-label="Rows" selectable data={data} columns={columns} isRowDisabled={(row: { id: string }) => row.id === "r1"} onRowSelectionChange={onChange} />);
    toggleAll();
    expect(Object.keys(onChange.mock.lastCall![0])).toEqual(["r0", "r2", "r3", "r4", "r5"]);
  });

  it("selects the page people can see, not hidden pages", () => {
    const onChange = vi.fn();
    render(<DataTable aria-label="Rows" selectable data={data} columns={columns} pageSize={2} onRowSelectionChange={onChange} />);
    toggleAll();
    expect(onChange.mock.lastCall![0]).toEqual({ r0: true, r1: true });
  });

  it("keeps selections from other pages, both when selecting and clearing", () => {
    const onChange = vi.fn();
    const table = (rowSelection: RowSelectionState) => <DataTable aria-label="Rows" selectable manualPagination total={20} pagination={{ pageIndex: 1, pageSize: 6 }} data={data} columns={columns} rowSelection={rowSelection} onRowSelectionChange={onChange} />;
    const { rerender } = render(table({ elsewhere: true }));
    toggleAll();
    const selected = onChange.mock.lastCall![0];
    expect(selected).toMatchObject({ elsewhere: true, r0: true, r5: true });
    rerender(table(selected));
    toggleAll();
    expect(onChange.mock.lastCall![0]).toEqual({ elsewhere: true });
  });

  it("translates the empty state", () => {
    render(<KitProvider motion={false} messages={{ "No rows": "Geen rijen" }}><DataTable aria-label="Rows" data={[]} columns={columns} /></KitProvider>);
    expect(screen.getByText("Geen rijen")).toBeVisible();
  });
});
