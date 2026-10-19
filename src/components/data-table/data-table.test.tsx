// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../button/button";
import { createDataTableColumnHelper, DataTable } from "./data-table";
import { meta as dataTableMeta } from "./data-table.examples";

afterEach(cleanup);

type Row = { id: string; name: string; role: string };

const helper = createDataTableColumnHelper<Row>();
const columns = helper.columns([
  helper.accessor("name", { header: "Name", enableSorting: true }),
  helper.accessor("role", { header: "Role" }),
]);

const DATA: Row[] = [
  { id: "1", name: "Ada", role: "Engineer" },
  { id: "2", name: "Grace", role: "Lead" },
  { id: "3", name: "Alan", role: "Research" },
];

describe("DataTable", () => {
  it("forwards row press modifiers and the row element without changing row-only actions", () => {
    const onRowPress = vi.fn();
    render(<DataTable aria-label="People" data={DATA} columns={columns} onRowPress={onRowPress} />);
    const row = screen.getByRole("rowheader", { name: "Ada" }).closest("tr")!;
    fireEvent.click(row, { metaKey: true, shiftKey: true, altKey: true, ctrlKey: true });
    expect(onRowPress).toHaveBeenCalledExactlyOnceWith(DATA[0], expect.objectContaining({
      currentTarget: row, target: row, metaKey: true, shiftKey: true, altKey: true, ctrlKey: true,
    }));
  });

  it("supports keyboard row presses while disabled rows and cell controls stay independent", () => {
    const onRowPress = vi.fn();
    const inspect = vi.fn();
    const actionColumns = helper.columns([
      helper.accessor("name", { header: "Name" }),
      helper.display({ id: "inspect", header: "Inspect", cell: () => <Button onPress={inspect}>Inspect</Button> }),
    ]);
    render(<DataTable aria-label="People" data={DATA} columns={actionColumns} onRowPress={onRowPress} isRowDisabled={row => row.id === "2"} />);
    const row = screen.getByRole("rowheader", { name: "Ada" }).closest("tr")!;
    row.focus();
    fireEvent.keyDown(row, { key: "Enter", shiftKey: true });
    fireEvent.keyUp(row, { key: "Enter", shiftKey: true });
    expect(onRowPress).toHaveBeenCalledExactlyOnceWith(DATA[0], expect.objectContaining({ currentTarget: row, pointerType: "keyboard", shiftKey: true }));
    onRowPress.mockClear();
    fireEvent.click(within(row).getByRole("button", { name: "Inspect" }));
    expect(inspect).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("rowheader", { name: "Grace" }).closest("tr")!);
    expect(onRowPress).not.toHaveBeenCalled();
  });

  it("forwards a press on a data cell with the containing row as the trigger", () => {
    const onRowPress = vi.fn();
    render(<DataTable aria-label="People" data={DATA} columns={columns} onRowPress={onRowPress} />);
    const cell = screen.getByRole("gridcell", { name: "Engineer" });
    fireEvent.click(cell, { ctrlKey: true });
    expect(onRowPress).toHaveBeenCalledExactlyOnceWith(DATA[0], expect.objectContaining({ currentTarget: cell.closest("tr"), ctrlKey: true }));
  });

  it("pins a designated data row at the bottom and keeps its first cell aligned", () => {
    render(<DataTable aria-label="People" data={DATA} columns={columns} stickyHeader stickyFirstColumn stickyBottomRowId="3" />);
    const total = screen.getByRole("rowheader", { name: "Alan" });
    expect(total).toHaveClass("sticky", "bottom-0", "z-30", "bg-background");
    expect(total).toHaveStyle({ left: "0px" });
    expect(screen.getByRole("gridcell", { name: "Research" })).toHaveClass("sticky", "bottom-0", "z-20", "bg-background");
    expect(screen.getByRole("rowheader", { name: "Ada" })).not.toHaveClass("bottom-0");
  });

  it("separates row and column collection keys while callbacks retain domain IDs", () => {
    const onRowAction = vi.fn(), onRowSelectionChange = vi.fn();
    const view = render(<DataTable aria-label="Collision" data={[{ id: "name", name: "Name row", role: "Lead" }]} columns={columns} selectable rowSelection={{ name: true }} onRowSelectionChange={onRowSelectionChange} onRowAction={onRowAction} />);
    expect(screen.getByRole("rowheader", { name: "Name row" })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: /^Select name/ })).toBeChecked();
    fireEvent.click(screen.getByRole("checkbox", { name: /^Select name/ }));
    expect(onRowSelectionChange).toHaveBeenLastCalledWith({});
    view.unmount();
    render(<DataTable aria-label="Collision" data={[{ id: "name", name: "Name row", role: "Lead" }]} columns={columns} onRowAction={onRowAction} />);
    fireEvent.click(screen.getByRole("rowheader", { name: "Name row" }));
    expect(onRowAction).toHaveBeenCalledWith({ id: "name", name: "Name row", role: "Lead" });
  });
  it("renders JSON literal columns and rows without a column helper", () => {
    render(<DataTable aria-label="Literal people" data={[{ id: "ada", name: "Ada" }]} columns={[{ accessorKey: "name", header: "Name" }]} />);
    expect(screen.getByRole("grid", { name: "Literal people" })).toBeInTheDocument();
    expect(screen.getByRole("rowheader", { name: "Ada" })).toBeInTheDocument();
  });

  it("reflects controlled sorting and reports a human sorting change", () => {
    const onSortingChange = vi.fn();
    const view = render(<DataTable aria-label="People" data={DATA} columns={columns} sorting={[{ id: "name", desc: false }]} onSortingChange={onSortingChange} />);
    expect(screen.getAllByRole("rowheader").map((cell) => cell.textContent)).toEqual(["Ada", "Alan", "Grace"]);
    fireEvent.click(screen.getByRole("button", { name: "Name" }));
    expect(onSortingChange).toHaveBeenCalledWith([{ id: "name", desc: true }]);
    view.rerender(<DataTable aria-label="People" data={DATA} columns={columns} sorting={[{ id: "name", desc: true }]} onSortingChange={onSortingChange} />);
    expect(screen.getAllByRole("rowheader").map((cell) => cell.textContent)).toEqual(["Grace", "Alan", "Ada"]);
  });
  it("preserves Shift-click multi-column sorting through React Aria press events", () => {
    const onSortingChange = vi.fn();
    render(<DataTable aria-label="People" data={DATA} columns={columns} onSortingChange={onSortingChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Name" }));
    fireEvent.click(screen.getByRole("button", { name: "Role" }), { shiftKey: true });
    expect(onSortingChange).toHaveBeenLastCalledWith([{ id: "name", desc: false }, { id: "role", desc: false }]);
  });
  it("renders headers and rows", () => {
    render(<DataTable aria-label="People" data={DATA} columns={columns} />);
    expect(screen.getByRole("grid", { name: "People" })).toBeTruthy();
    expect(screen.getByText("Ada")).toBeTruthy();
    expect(screen.getByText("Grace")).toBeTruthy();
  });

  it("preserves server ordering while reporting accessible controlled sort changes", () => {
    const onSortingChange = vi.fn();
    render(<DataTable aria-label="Server people" data={DATA} columns={columns} manualSorting sorting={[{ id: "name", desc: false }]} onSortingChange={onSortingChange} />);
    expect(screen.getAllByRole("rowheader").map((cell) => cell.textContent)).toEqual(["Ada", "Grace", "Alan"]);
    expect(screen.getByRole("columnheader", { name: "Name" })).toHaveAttribute("aria-sort", "ascending");
    fireEvent.click(screen.getByRole("button", { name: "Name" }));
    expect(onSortingChange).toHaveBeenCalledOnce();
    expect(onSortingChange).toHaveBeenCalledWith([{ id: "name", desc: true }]);
    expect(screen.getAllByRole("rowheader").map((cell) => cell.textContent)).toEqual(["Ada", "Grace", "Alan"]);
  });

  it("does not slice a server page again and waits for controlled pagination", () => {
    const onPaginationChange = vi.fn();
    const view = render(<DataTable aria-label="Server people" data={DATA.slice(1)} columns={columns} manualPagination total={12} pagination={{ pageIndex: 2, pageSize: 2 }} onPaginationChange={onPaginationChange} />);
    expect(screen.getByText("Grace")).toBeInTheDocument();
    expect(screen.getByText("Alan")).toBeInTheDocument();
    expect(screen.getByText("5–6 of 12 rows")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(onPaginationChange).toHaveBeenCalledOnce();
    expect(onPaginationChange).toHaveBeenCalledWith({ pageIndex: 3, pageSize: 2 });
    expect(screen.getByText("5–6 of 12 rows")).toBeInTheDocument();
    view.rerender(<DataTable aria-label="Server people" data={DATA.slice(1)} columns={columns} manualPagination total={12} pagination={{ pageIndex: 3, pageSize: 2 }} onPaginationChange={onPaginationChange} />);
    expect(screen.getByText("7–8 of 12 rows")).toBeInTheDocument();
  });

  it("reports one controlled pagination update when size changes", () => {
    const onPaginationChange = vi.fn();
    render(<DataTable aria-label="People" data={DATA} columns={columns} pagination={{ pageIndex: 1, pageSize: 1 }} onPaginationChange={onPaginationChange} pageSizeOptions={[1, 2]} />);
    const trigger = screen.getByRole("button", { name: /Rows per page/ });
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    fireEvent.keyUp(trigger, { key: "ArrowDown" });
    fireEvent.click(screen.getByRole("option", { name: "Rows 2" }));
    expect(onPaginationChange).toHaveBeenCalledOnce();
    expect(onPaginationChange).toHaveBeenCalledWith({ pageIndex: 0, pageSize: 2 });
    expect(screen.getByText("2–2 of 3 rows")).toBeInTheDocument();
  });

  it("renders loading rows matching columns without exposing stale data or empty state", () => {
    const { container } = render(<DataTable aria-label="People" data={DATA} columns={columns} loading loadingRows={2} selectable emptyState={<p>No people</p>} />);
    expect(screen.getByRole("grid", { name: "People" }).closest('[data-slot="data-table"]')).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Loading People");
    expect(container.querySelectorAll('[data-slot="data-table-loading-row"]')).toHaveLength(2);
    expect(container.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(6);
    expect(screen.queryByText("Ada")).not.toBeInTheDocument();
    expect(screen.queryByText("No people")).not.toBeInTheDocument();
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Name" })).not.toBeInTheDocument();
  });

  it("keeps empty table headers and can omit the shared footer", () => {
    const view = render(<DataTable aria-label="People" data={[]} columns={columns} />);
    expect(screen.getByRole("columnheader", { name: "Name" })).toBeInTheDocument();
    expect(screen.getByText("No rows")).toBeInTheDocument();
    view.rerender(<DataTable aria-label="People" data={DATA} columns={columns} pageSize={1} hidePagination />);
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  });

  it("pins headers vertically with a separately configurable scroll area", () => {
    const { container } = render(<DataTable aria-label="People" data={DATA} columns={columns} stickyHeader stickyFirstColumn selectable scrollClassName="max-h-80" />);
    expect(container.querySelector('[data-slot="data-table-scroll"]')).toHaveClass("max-h-80", "overflow-auto");
    expect(screen.getAllByRole("columnheader")[0]).toHaveClass("sticky", "top-0", "z-30");
    expect(screen.getByRole("columnheader", { name: "Name" })).toHaveClass("top-0", "z-30");
    expect(screen.getByRole("columnheader", { name: "Role" })).toHaveClass("top-0", "bg-muted");
  });

  it("activates a row with React Aria without turning independent cell buttons into row actions", () => {
    const onRowAction = vi.fn();
    const cellAction = vi.fn();
    const actionColumns = helper.columns([
      helper.accessor("name", { header: "Name" }),
      helper.display({ id: "actions", header: "Actions", cell: () => <Button onPress={cellAction}>Inspect</Button> }),
    ]);
    render(<DataTable aria-label="People" data={DATA.slice(0, 1)} columns={actionColumns} onRowAction={onRowAction} />);
    fireEvent.click(screen.getByRole("rowheader", { name: "Ada" }));
    expect(onRowAction).toHaveBeenCalledWith(DATA[0]);
    onRowAction.mockClear();
    fireEvent.click(screen.getByRole("button", { name: "Inspect" }));
    expect(cellAction).toHaveBeenCalledOnce();
    expect(onRowAction).not.toHaveBeenCalled();
  });

  it("paginates when pageSize is set", () => {
    render(<DataTable aria-label="People" data={DATA} columns={columns} pageSize={2} />);
    expect(screen.getByText("Ada")).toBeTruthy();
    expect(screen.queryByText("Alan")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByText("Alan")).toBeTruthy();
  });

  it("toggles selection when selectable", () => {
    const onRowSelectionChange = vi.fn();
    render(
      <DataTable
        aria-label="People"
        data={DATA}
        columns={columns}
        selectable
        rowSelection={{}}
        onRowSelectionChange={onRowSelectionChange}
      />,
    );
    fireEvent.click(screen.getByLabelText(/^Select 1/));
    expect(onRowSelectionChange).toHaveBeenCalled();
  });
  it("preserves controlled selections from another server page", () => {
    const onRowSelectionChange = vi.fn();
    render(<DataTable aria-label="People" data={DATA.slice(0, 1)} columns={columns} selectable rowSelection={{ previous: true }} onRowSelectionChange={onRowSelectionChange} manualPagination total={10} />);
    fireEvent.click(screen.getByLabelText("Select 1"));
    expect(onRowSelectionChange).toHaveBeenCalledWith({ previous: true, "1": true });
  });

  it("shows emptyState when there is no data", () => {
    render(
      <DataTable aria-label="People" data={[]} columns={columns} emptyState={<p>Nothing here</p>} />,
    );
    expect(screen.getByText("Nothing here")).toBeTruthy();
  });

  it("pins the first data header and cells only when requested and truncates full text", () => {
    const view = render(<DataTable aria-label="People" data={DATA} columns={columns} stickyFirstColumn firstColumnWidth="12rem" />);
    const header = screen.getByRole("columnheader", { name: /Name/ });
    const cell = screen.getByRole("rowheader", { name: "Ada" });
    expect(header).toHaveClass("sticky", "bg-muted");
    expect(header).toHaveStyle({ left: "0px", width: "12rem", minWidth: "12rem" });
    expect(cell).toHaveClass("sticky", "bg-background");
    expect(cell).toHaveStyle({ left: "0px" });
    expect(screen.getByText("Ada")).toHaveClass("truncate");
    expect(screen.getByText("Ada")).toHaveAttribute("title", "Ada");
    expect(screen.getByText("Ada")).toHaveStyle({ maxWidth: "calc(12rem - 1.5rem)" });
    expect(screen.getByRole("gridcell", { name: "Engineer" })).not.toHaveClass("sticky");
    expect(screen.getByRole("gridcell", { name: "Engineer" })).toHaveClass("whitespace-nowrap");
    expect(screen.getByRole("columnheader", { name: "Role" })).toHaveClass("whitespace-nowrap");
    expect(screen.getByRole("grid", { name: "People" })).toHaveClass("bg-background");
    view.rerender(<DataTable aria-label="People" data={DATA} columns={columns} />);
    expect(screen.getByRole("columnheader", { name: /Name/ })).not.toHaveClass("sticky");
    expect(screen.getByRole("rowheader", { name: "Ada" })).not.toHaveClass("sticky");
  });

  it("pins selection cells and offsets the first data cells by the checkbox width", () => {
    render(<DataTable aria-label="People" data={DATA} columns={columns} stickyFirstColumn selectable />);
    const selectionHeader = screen.getAllByRole("columnheader")[0];
    const selectionCell = screen.getByLabelText("Select 1").closest("td");
    expect(selectionHeader).toHaveClass("sticky");
    expect(selectionHeader).toHaveStyle({ left: "0px", width: "2.5rem" });
    expect(selectionCell).toHaveClass("sticky");
    expect(selectionCell).toHaveStyle({ left: "0px" });
    expect(screen.getByRole("columnheader", { name: /Name/ })).toHaveStyle({ left: "2.5rem" });
    expect(screen.getByRole("rowheader", { name: "Ada" })).toHaveStyle({ left: "2.5rem" });
  });

  it("shows the trailing divider only while horizontally scrolled", () => {
    const { container } = render(<DataTable aria-label="People" data={DATA} columns={columns} stickyFirstColumn />);
    const scroller = container.querySelector('[data-slot="data-table-scroll"]')!;
    const header = screen.getByRole("columnheader", { name: /Name/ });
    expect(header).not.toHaveAttribute("data-sticky-shadow");
    fireEvent.scroll(scroller, { target: { scrollLeft: 80 } });
    expect(header).toHaveAttribute("data-sticky-shadow", "true");
    expect(screen.getByRole("rowheader", { name: "Ada" })).toHaveAttribute("data-sticky-shadow", "true");
    fireEvent.scroll(scroller, { target: { scrollLeft: 0 } });
    expect(header).not.toHaveAttribute("data-sticky-shadow");
  });

  it("uses a selection summary in the pager and clears selection across pages", () => {
    render(<DataTable aria-label="People" data={DATA} columns={columns} selectable pageSize={2} itemLabel="people" />);
    expect(screen.getByText("1–2 of 3 people")).toBeInTheDocument();
    expect(screen.queryByText(/0 .*selected/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("Select 1"));
    expect(screen.getByText("1 selected")).toBeInTheDocument();
    expect(screen.queryByText("1–2 of 3 people")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByText("1 selected")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Clear selection" }));
    expect(screen.getByText("3–3 of 3 people")).toBeInTheDocument();
  });

  it("updates a changed pageSize prop and clamps the page after data shrinks", () => {
    const view = render(<DataTable aria-label="People" data={DATA} columns={columns} pageSize={2} />);
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    view.rerender(<DataTable aria-label="People" data={DATA} columns={columns} pageSize={1} />);
    expect(screen.getByText("Ada")).toBeInTheDocument();
    expect(screen.queryByText("Grace")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Page 3" }));
    view.rerender(<DataTable aria-label="People" data={DATA.slice(0, 2)} columns={columns} pageSize={1} />);
    expect(screen.getByText("Grace")).toBeInTheDocument();
    expect(screen.getByText("2–2 of 2 rows")).toBeInTheDocument();
  });

  it("resets to the first page when the page-size picker changes", () => {
    render(<DataTable aria-label="People" data={DATA} columns={columns} pageSize={1} pageSizeOptions={[1, 2]} />);
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    const trigger = screen.getByRole("button", { name: /Rows per page/ });
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    fireEvent.keyUp(trigger, { key: "ArrowDown" });
    fireEvent.click(screen.getByRole("option", { name: "Rows 2" }));
    expect(screen.getByText("Ada")).toBeInTheDocument();
    expect(screen.getByText("Grace")).toBeInTheDocument();
    expect(screen.queryByText("Alan")).not.toBeInTheDocument();
    expect(screen.getByText("1–2 of 3 rows")).toBeInTheDocument();
  });

  it("generates an array-valued page-size option snippet for the playground toggle", () => {
    const code = dataTableMeta.playgroundCode?.({ stickyFirstColumn: true, pageSizeOptions: true });
    expect(code).toContain("pageSizeOptions={[2, 3, 5]}");
    expect(code).toContain("stickyFirstColumn");
    expect(dataTableMeta.playgroundCode?.({ stickyFirstColumn: false, pageSizeOptions: false })).not.toContain("pageSizeOptions=");
  });

  it("spans group/detail rows across every column and keeps their controls independent", () => {
    const onRowAction = vi.fn();
    const inspectDetail = vi.fn();
    const onRowSelectionChange = vi.fn();
    const renderGroupHeader = vi.fn((row: Row, previous: Row | undefined) => previous?.role !== row.role ? row.role : null);
    const view = render(<DataTable aria-label="Grouped people" data={DATA} columns={columns} selectable onRowAction={onRowAction} onRowSelectionChange={onRowSelectionChange}
      renderGroupHeader={renderGroupHeader} renderRowDetails={(row) => row.id === "1" ? <Button onPress={inspectDetail}>Inspect detail</Button> : null} />);
    expect(view.container.querySelectorAll('[data-slot="data-table-group"]')).toHaveLength(3);
    expect(view.container.querySelector('[data-slot="data-table-group"] td')).toHaveAttribute("colspan", "3");
    expect(view.container.querySelector('[data-slot="data-table-details"] td')).toHaveAttribute("colspan", "3");
    expect(renderGroupHeader).toHaveBeenCalledWith(DATA[0], undefined);
    expect(renderGroupHeader).toHaveBeenCalledWith(DATA[1], DATA[0]);
    fireEvent.click(screen.getByRole("button", { name: "Inspect detail" }));
    expect(inspectDetail).toHaveBeenCalledOnce();
    expect(onRowAction).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("checkbox", { name: "Select All" }));
    expect(onRowSelectionChange).toHaveBeenLastCalledWith({ "1": true, "2": true, "3": true });
    view.rerender(<DataTable aria-label="Grouped people" data={DATA} columns={columns} renderGroupHeader={() => null} renderRowDetails={() => null} />);
    expect(view.container.querySelector('[data-slot="data-table-group"]')).not.toBeInTheDocument();
    expect(view.container.querySelector('[data-slot="data-table-details"]')).not.toBeInTheDocument();
  });

  it("preserves row metadata and aligns a spanning totals row without selecting auxiliary rows", () => {
    const onRowSelectionChange = vi.fn();
    render(<DataTable aria-label="Reconciliation" data={DATA} columns={columns} selectable onRowSelectionChange={onRowSelectionChange}
      rowDataAttributes={(row) => ({ "data-testid": `person-${row.id}`, "data-person": row.id, "data-ready": row.role === "Lead" })}
      footer={[{ content: "All entries", colSpan: 2 }, { content: "3 people" }]} footerDataAttributes={{ "data-testid": "reconciliation-total" }} />);
    expect(screen.getByTestId("person-2")).toHaveAttribute("data-person", "2");
    expect(screen.getByTestId("person-2")).toHaveAttribute("data-ready", "true");
    expect(screen.getByTestId("person-1")).toHaveAttribute("data-ready", "false");
    expect(screen.getByTestId("reconciliation-total").querySelector("td")).toHaveAttribute("colspan", "2");
    expect(screen.getByTestId("reconciliation-total")).toHaveTextContent("All entries3 people");
    fireEvent.click(screen.getByRole("checkbox", { name: "Select All" }));
    expect(onRowSelectionChange).toHaveBeenLastCalledWith({ "1": true, "2": true, "3": true });
  });
});
