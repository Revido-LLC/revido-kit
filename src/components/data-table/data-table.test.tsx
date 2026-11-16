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
  it("supports readable striped rows without losing sticky cells", () => {
    render(<DataTable aria-label="People" data={DATA} columns={columns} density="comfortable" striped stickyFirstColumn selectable />);
    const first = screen.getByRole("rowheader", { name: "Ada" });
    const second = screen.getByRole("rowheader", { name: "Grace" });
    expect(first.closest("tr")).toHaveClass("h-(--size-step-12)");
    expect(first.closest("tr")).not.toHaveAttribute("data-striped");
    expect(second.closest("tr")).toHaveAttribute("data-striped", "true");
    expect(second).toHaveClass("sticky", "before:bg-muted/30");
    expect(within(second.closest("tr")!).getByRole("checkbox")).toBeEnabled();
  });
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
    expect(total).toHaveClass("sticky", "bottom-0", "z-sticky-corner", "bg-background");
    expect(total).toHaveStyle({ insetInlineStart: "0px" });
    expect(screen.getByRole("gridcell", { name: "Research" })).toHaveClass("sticky", "bottom-0", "z-sticky", "bg-background");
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
    const { container } = render(<DataTable aria-label="People" data={DATA} columns={columns} stickyHeader stickyFirstColumn selectable scrollClassName="max-h-(--size-step-80)" />);
    expect(container.querySelector('[data-slot="data-table-scroll"]')).toHaveClass("max-h-(--size-step-80)", "overflow-auto");
    expect(screen.getAllByRole("columnheader")[0]).toHaveClass("sticky", "top-0", "z-sticky-corner");
    expect(screen.getByRole("columnheader", { name: "Name" })).toHaveClass("top-0", "z-sticky-corner");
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
    expect(header).toHaveStyle({ insetInlineStart: "0px", width: "12rem", minWidth: "12rem" });
    expect(cell).toHaveClass("sticky", "bg-background");
    expect(cell).toHaveStyle({ insetInlineStart: "0px" });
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
    expect(selectionHeader).toHaveStyle({ insetInlineStart: "0px", width: "2.5rem" });
    expect(selectionCell).toHaveClass("sticky");
    expect(selectionCell).toHaveStyle({ insetInlineStart: "0px" });
    expect(screen.getByRole("columnheader", { name: /Name/ })).toHaveStyle({ insetInlineStart: "2.5rem" });
    expect(screen.getByRole("rowheader", { name: "Ada" })).toHaveStyle({ insetInlineStart: "2.5rem" });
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
  describe("column alignment and sticky footer", () => {
    type Money = { id: string; name: string; amount: number };
    const MONEY: Money[] = [{ id: "1", name: "A", amount: 5 }];
    const moneyColumns = [{ accessorKey: "name", header: "Name" }, { accessorKey: "amount", header: "Amount", enableSorting: true }];

    it("end-aligns header, cells and skeletons for end columns with logical classes (RTL-safe)", () => {
      const view = render(<DataTable aria-label="T" data={MONEY} columns={moneyColumns} columnAlign={{ amount: "end" }} />);
      expect(screen.getByRole("columnheader", { name: /Amount/ })).toHaveClass("text-end");
      expect(screen.getByRole("columnheader", { name: /Amount/ })).not.toHaveClass("text-start");
      expect(screen.getByRole("columnheader", { name: /Name/ })).toHaveClass("text-start");
      expect(screen.getByRole("gridcell", { name: "5" })).toHaveClass("text-end", "tabular-nums");
      expect(screen.getByRole("rowheader", { name: "A" })).not.toHaveClass("text-end");
      view.rerender(<DataTable aria-label="T" data={MONEY} columns={moneyColumns} columnAlign={{ amount: "end" }} loading loadingRows={1} />);
      const [nameCell, amountCell] = view.container.querySelectorAll('[data-slot="data-table-loading-row"] td');
      expect(amountCell).toHaveClass("text-end");
      expect(amountCell!.firstElementChild).toHaveClass("inline-block", "w-2/3");
      expect(nameCell).not.toHaveClass("text-end");
      expect(nameCell!.firstElementChild).toHaveClass("w-full");
      // No physical left/right alignment anywhere, so right-to-left pages mirror correctly.
      expect(view.container.innerHTML).not.toMatch(/\b(text-left|text-right|ml-auto|mr-auto)\b/);
    });

    it("keeps sorting working and puts the chevron on the inner side of an end header", () => {
      const onSortingChange = vi.fn();
      render(<DataTable aria-label="T" data={MONEY} columns={moneyColumns} columnAlign={{ amount: "end" }} onSortingChange={onSortingChange} />);
      const button = screen.getByRole("button", { name: "Amount" });
      expect(button).toHaveClass("flex-row-reverse");
      expect(button.lastElementChild?.tagName.toLowerCase()).toBe("svg");
      fireEvent.click(button);
      expect(onSortingChange).toHaveBeenCalledWith([{ id: "amount", desc: true }]);
    });

    it("leaves start-aligned sort buttons in reading order", () => {
      render(<DataTable aria-label="T" data={MONEY} columns={moneyColumns} />);
      expect(screen.getByRole("button", { name: "Amount" })).not.toHaveClass("flex-row-reverse");
    });

    it("defaults footer cell alignment to the first covered column and lets an explicit value win", () => {
      const view = render(<DataTable aria-label="T" data={MONEY} columns={moneyColumns} columnAlign={{ amount: "end" }} footer={[{ content: "Total" }, { content: "5" }]} />);
      const [label, total] = view.container.querySelectorAll('[data-slot="data-table-footer"] td');
      expect(label).not.toHaveClass("text-end");
      expect(total).toHaveClass("text-end");
      view.rerender(<DataTable aria-label="T" data={MONEY} columns={moneyColumns} columnAlign={{ amount: "end" }} footer={[{ content: "Total", align: "end" }, { content: "5", align: "start" }]} />);
      const [explicitEnd, explicitStart] = view.container.querySelectorAll('[data-slot="data-table-footer"] td');
      expect(explicitEnd).toHaveClass("text-end");
      expect(explicitStart).not.toHaveClass("text-end");
    });

    it("uses the first covered column for spanning footer cells, selection column included", () => {
      const view = render(<DataTable aria-label="T" data={MONEY} columns={moneyColumns} selectable columnAlign={{ name: "end" }} footer={[{ content: "Select", colSpan: 1 }, { content: "Name", colSpan: 1 }, { content: "5" }]} />);
      const cells = view.container.querySelectorAll('[data-slot="data-table-footer"] td');
      expect([...cells].map((cell) => cell.classList.contains("text-end"))).toEqual([false, true, false]);
    });

    it("pins the footer and raises the corner above it with the first column", () => {
      const view = render(<DataTable aria-label="T" data={MONEY} columns={moneyColumns} stickyFirstColumn stickyFooter footer={[{ content: "Total" }, { content: "5" }]} />);
      const [first, second] = view.container.querySelectorAll('[data-slot="data-table-footer"] td');
      expect(first).toHaveClass("sticky", "bottom-0", "z-sticky-corner");
      expect(first).toHaveStyle({ insetInlineStart: "0px" });
      expect(second).toHaveClass("sticky", "bottom-0", "z-sticky");
      expect(second).not.toHaveClass("z-sticky-corner");
      view.rerender(<DataTable aria-label="T" data={MONEY} columns={moneyColumns} stickyFooter footer={[{ content: "Total" }, { content: "5" }]} />);
      expect(view.container.querySelector('[data-slot="data-table-footer"] td')).toHaveClass("sticky", "bottom-0", "z-sticky");
      view.rerender(<DataTable aria-label="T" data={MONEY} columns={moneyColumns} footer={[{ content: "Total" }, { content: "5" }]} />);
      expect(view.container.querySelector('[data-slot="data-table-footer"] td')).not.toHaveClass("sticky");
    });

    it("leaves the rendered classes unchanged without the new props", () => {
      const view = render(<DataTable aria-label="People" data={[{ id: "ada", name: "Ada", role: "Engineer" }, { id: "grace", name: "Grace", role: "Lead" }]} columns={[{ accessorKey: "name", header: "Name", enableSorting: true }, { accessorKey: "role", header: "Role" }]} footer={[{ content: "All", colSpan: 2 }]} />);
      const classes = [...view.container.querySelectorAll("[class]")].map((element) => `${element.tagName.toLowerCase()}: ${element.getAttribute("class")}`);
      expect(classes).toEqual([
        // Captured before columnAlign/stickyFooter existed.
        "div: flex min-w-0 flex-col gap-3",
        "div: isolate overflow-auto rounded-card border border-border scrollbar-subtle",
        "table: w-full border-separate border-spacing-0 bg-background text-body",
        "thead: bg-muted",
        "th: h-row border-b border-border bg-muted px-3 text-start text-xs font-medium whitespace-nowrap text-foreground-secondary", "button: inline-flex cursor-pointer items-center gap-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/35", "svg: lucide lucide-chevrons-up-down size-(--size-step-3-5) text-foreground-quaternary",
        "th: h-row border-b border-border bg-muted px-3 text-start text-xs font-medium whitespace-nowrap text-foreground-secondary", "button: inline-flex cursor-pointer items-center gap-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/35", "svg: lucide lucide-chevrons-up-down size-(--size-step-3-5) text-foreground-quaternary",
        "tbody: react-aria-TableBody",
        "tr: group/row h-row outline-none transition-colors duration-(--duration-fast) ease-standard motion-reduce:transition-none hover:bg-background-hover focus-visible:bg-background-hover selected:bg-background-selected", "td: border-b border-border-subtle px-3 text-foreground", "td: border-b border-border-subtle px-3 text-foreground",
        "tr: group/row h-row outline-none transition-colors duration-(--duration-fast) ease-standard motion-reduce:transition-none hover:bg-background-hover focus-visible:bg-background-hover selected:bg-background-selected", "td: border-b border-border-subtle px-3 text-foreground", "td: border-b border-border-subtle px-3 text-foreground",
        "tfoot: react-aria-TableFooter",
        "tr: react-aria-Row",
        "td: border-t border-border bg-muted px-3 py-2 text-xs font-medium text-foreground",
      ]);
    });

    it("leaves the sticky, selectable and loading classes unchanged without the new props", () => {
      const people = [{ id: "ada", name: "Ada", role: "Engineer" }, { id: "grace", name: "Grace", role: "Lead" }];
      const peopleColumns = [{ accessorKey: "name", header: "Name", enableSorting: true }, { accessorKey: "role", header: "Role" }];
      const classesOf = (container: HTMLElement) => [...container.querySelectorAll("[class]")].map((element) => `${element.tagName.toLowerCase()}: ${element.getAttribute("class")}`);
      const sticky = render(<DataTable aria-label="People" data={people} columns={peopleColumns} stickyHeader stickyFirstColumn selectable footer={[{ content: "All", colSpan: 3 }]} />);
      // Captured from the pre-columnAlign/stickyFooter source (1c58aa21b) with the same props.
      expect(classesOf(sticky.container)).toEqual([
        "div: flex min-w-0 flex-col gap-3",
        "div: isolate overflow-auto rounded-card border border-border scrollbar-subtle",
        "table: w-full border-separate border-spacing-0 bg-background text-body",
        "thead: bg-muted",
        "th: h-row w-(--size-step-10) border-b border-border px-2 bg-muted start-0 sticky top-0 z-sticky-corner",
        "label: flex items-center justify-center",
        "span: inline-flex size-(--size-step-4) shrink-0 items-center justify-center rounded-sm border-[1.5px] transition-[background-color,border-color,box-shadow] duration-(--duration-fast) ease-standard border-border-strong bg-background shadow-[0_1px_1px_oklch(0.2_0.02_75/0.06)]",
        "th: h-row border-b border-border bg-muted px-3 text-start text-xs font-medium whitespace-nowrap text-foreground-secondary sticky top-0 z-sticky-corner",
        "button: inline-flex cursor-pointer items-center gap-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/35",
        "svg: lucide lucide-chevrons-up-down size-(--size-step-3-5) text-foreground-quaternary",
        "th: h-row border-b border-border bg-muted px-3 text-start text-xs font-medium whitespace-nowrap text-foreground-secondary sticky top-0 z-sticky",
        "button: inline-flex cursor-pointer items-center gap-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/35",
        "svg: lucide lucide-chevrons-up-down size-(--size-step-3-5) text-foreground-quaternary",
        "tbody: react-aria-TableBody",
        "tr: group/row h-row outline-none transition-colors duration-(--duration-fast) ease-standard motion-reduce:transition-none hover:bg-background-hover focus-visible:bg-background-hover selected:bg-background-selected",
        "td: w-(--size-step-10) border-b border-border-subtle px-2 sticky isolate z-sticky bg-background before:pointer-events-none before:absolute before:inset-0 before:-z-raised group-hover/row:before:bg-background-hover group-focus-visible/row:before:bg-background-hover group-selected/row:before:bg-background-selected",
        "label: flex items-center justify-center",
        "span: inline-flex size-(--size-step-4) shrink-0 items-center justify-center rounded-sm border-[1.5px] transition-[background-color,border-color,box-shadow] duration-(--duration-fast) ease-standard border-border-strong bg-background shadow-[0_1px_1px_oklch(0.2_0.02_75/0.06)]",
        "td: border-b border-border-subtle px-3 text-foreground whitespace-nowrap sticky isolate z-sticky bg-background before:pointer-events-none before:absolute before:inset-0 before:-z-raised group-hover/row:before:bg-background-hover group-focus-visible/row:before:bg-background-hover group-selected/row:before:bg-background-selected",
        "div: truncate",
        "td: border-b border-border-subtle px-3 text-foreground whitespace-nowrap",
        "tr: group/row h-row outline-none transition-colors duration-(--duration-fast) ease-standard motion-reduce:transition-none hover:bg-background-hover focus-visible:bg-background-hover selected:bg-background-selected",
        "td: w-(--size-step-10) border-b border-border-subtle px-2 sticky isolate z-sticky bg-background before:pointer-events-none before:absolute before:inset-0 before:-z-raised group-hover/row:before:bg-background-hover group-focus-visible/row:before:bg-background-hover group-selected/row:before:bg-background-selected",
        "label: flex items-center justify-center",
        "span: inline-flex size-(--size-step-4) shrink-0 items-center justify-center rounded-sm border-[1.5px] transition-[background-color,border-color,box-shadow] duration-(--duration-fast) ease-standard border-border-strong bg-background shadow-[0_1px_1px_oklch(0.2_0.02_75/0.06)]",
        "td: border-b border-border-subtle px-3 text-foreground whitespace-nowrap sticky isolate z-sticky bg-background before:pointer-events-none before:absolute before:inset-0 before:-z-raised group-hover/row:before:bg-background-hover group-focus-visible/row:before:bg-background-hover group-selected/row:before:bg-background-selected",
        "div: truncate",
        "td: border-b border-border-subtle px-3 text-foreground whitespace-nowrap",
        "tfoot: react-aria-TableFooter",
        "tr: react-aria-Row",
        "td: border-t border-border bg-muted px-3 py-2 text-xs font-medium text-foreground",
      ]);
      sticky.unmount();
      const loading = render(<DataTable aria-label="People" data={people} columns={peopleColumns} stickyHeader stickyFirstColumn selectable loading loadingRows={2} />);
      expect(classesOf(loading.container)).toEqual([
        "div: flex min-w-0 flex-col gap-3",
        "span: sr-only",
        "div: isolate overflow-auto rounded-card border border-border scrollbar-subtle",
        "table: w-full border-separate border-spacing-0 bg-background text-body",
        "thead: bg-muted",
        "th: h-row w-(--size-step-10) border-b border-border px-2 bg-muted start-0 sticky top-0 z-sticky-corner",
        "label: flex items-center justify-center",
        "span: inline-flex size-(--size-step-4) shrink-0 items-center justify-center rounded-sm border-[1.5px] transition-[background-color,border-color,box-shadow] duration-(--duration-fast) ease-standard border-border-strong bg-background opacity-50 shadow-none",
        "th: h-row border-b border-border bg-muted px-3 text-start text-xs font-medium whitespace-nowrap text-foreground-secondary sticky top-0 z-sticky-corner",
        "th: h-row border-b border-border bg-muted px-3 text-start text-xs font-medium whitespace-nowrap text-foreground-secondary sticky top-0 z-sticky",
        "tbody: react-aria-TableBody",
        "tr: h-row",
        "td: border-b border-border-subtle px-2 sticky isolate z-sticky bg-background before:pointer-events-none before:absolute before:inset-0 before:-z-raised group-hover/row:before:bg-background-hover group-focus-visible/row:before:bg-background-hover group-selected/row:before:bg-background-selected",
        "div: animate-pulse rounded-control bg-background-active motion-reduce:animate-none size-(--size-step-4)",
        "td: border-b border-border-subtle px-3 sticky isolate z-sticky bg-background before:pointer-events-none before:absolute before:inset-0 before:-z-raised group-hover/row:before:bg-background-hover group-focus-visible/row:before:bg-background-hover group-selected/row:before:bg-background-selected",
        "div: animate-pulse rounded-control bg-background-active motion-reduce:animate-none h-(--size-step-3-5) w-full min-w-(--size-step-16)",
        "td: border-b border-border-subtle px-3",
        "div: animate-pulse rounded-control bg-background-active motion-reduce:animate-none h-(--size-step-3-5) w-full min-w-(--size-step-16)",
        "tr: h-row",
        "td: border-b border-border-subtle px-2 sticky isolate z-sticky bg-background before:pointer-events-none before:absolute before:inset-0 before:-z-raised group-hover/row:before:bg-background-hover group-focus-visible/row:before:bg-background-hover group-selected/row:before:bg-background-selected",
        "div: animate-pulse rounded-control bg-background-active motion-reduce:animate-none size-(--size-step-4)",
        "td: border-b border-border-subtle px-3 sticky isolate z-sticky bg-background before:pointer-events-none before:absolute before:inset-0 before:-z-raised group-hover/row:before:bg-background-hover group-focus-visible/row:before:bg-background-hover group-selected/row:before:bg-background-selected",
        "div: animate-pulse rounded-control bg-background-active motion-reduce:animate-none h-(--size-step-3-5) w-full min-w-(--size-step-16)",
        "td: border-b border-border-subtle px-3",
        "div: animate-pulse rounded-control bg-background-active motion-reduce:animate-none h-(--size-step-3-5) w-full min-w-(--size-step-16)",
      ]);
    });

    it("pins the footer cell under the first data column next to the selection cell", () => {
      const view = render(<DataTable aria-label="T" data={MONEY} columns={moneyColumns} selectable stickyFirstColumn stickyFooter footer={[{ content: "" }, { content: "Total" }, { content: "5" }]} />);
      const [selection, first, rest] = view.container.querySelectorAll<HTMLElement>('[data-slot="data-table-footer"] td');
      expect(selection).toHaveClass("sticky", "bottom-0", "z-sticky-corner");
      expect(selection).toHaveStyle({ insetInlineStart: "0px" });
      expect(first).toHaveClass("sticky", "bottom-0", "z-sticky-corner");
      expect(first).toHaveStyle({ insetInlineStart: "2.5rem" });
      expect(rest).toHaveClass("sticky", "bottom-0", "z-sticky");
      expect(rest).not.toHaveClass("z-sticky-corner");
      expect(rest!.style.insetInlineStart).toBe("");
    });

    it("pins one spanning footer cell over the selection and first data column", () => {
      const view = render(<DataTable aria-label="T" data={MONEY} columns={moneyColumns} selectable stickyFirstColumn stickyFooter footer={[{ content: "Total", colSpan: 2 }, { content: "5" }]} />);
      const [label, rest] = view.container.querySelectorAll<HTMLElement>('[data-slot="data-table-footer"] td');
      expect(label).toHaveClass("z-sticky-corner");
      expect(label).toHaveStyle({ insetInlineStart: "0px" });
      expect(rest).not.toHaveClass("z-sticky-corner");
      expect(rest!.style.insetInlineStart).toBe("");
    });

    it("pins a footer cell only when it fits within the pinned columns", () => {
      // Selectable: the pinned columns are the selection and the first data column (2 columns).
      const wide = render(<DataTable aria-label="T" data={MONEY} columns={moneyColumns} selectable stickyFirstColumn stickyFooter footer={[{ content: "Total", colSpan: 3 }]} />);
      const wideCell = wide.container.querySelector<HTMLElement>('[data-slot="data-table-footer"] td')!;
      expect(wideCell).toHaveClass("sticky", "bottom-0");
      expect(wideCell).not.toHaveClass("z-sticky-corner");
      expect(wideCell.style.insetInlineStart).toBe("");
      fireEvent.scroll(wide.container.querySelector('[data-slot="data-table-scroll"]')!, { target: { scrollLeft: 80 } });
      expect(wideCell).not.toHaveAttribute("data-sticky-shadow");
      wide.unmount();

      // Not selectable: only the first data column is pinned, so a cell spanning two columns is not.
      const threeColumns = [...moneyColumns, { accessorKey: "id", header: "Id" }];
      const spanning = render(<DataTable aria-label="T" data={MONEY} columns={threeColumns} stickyFirstColumn stickyFooter footer={[{ content: "Total", colSpan: 2 }, { content: "5" }]} />);
      const [spanningCell] = spanning.container.querySelectorAll<HTMLElement>('[data-slot="data-table-footer"] td');
      expect(spanningCell).not.toHaveClass("z-sticky-corner");
      expect(spanningCell!.style.insetInlineStart).toBe("");
      spanning.unmount();

      const single = render(<DataTable aria-label="T" data={MONEY} columns={threeColumns} stickyFirstColumn stickyFooter footer={[{ content: "Total" }, { content: "5" }, { content: "6" }]} />);
      const [singleCell] = single.container.querySelectorAll<HTMLElement>('[data-slot="data-table-footer"] td');
      expect(singleCell).toHaveClass("z-sticky-corner");
      expect(singleCell).toHaveStyle({ insetInlineStart: "0px" });
    });

    it("shows the trailing divider on the pinned footer cell while horizontally scrolled", () => {
      const view = render(<DataTable aria-label="T" data={MONEY} columns={moneyColumns} selectable stickyFirstColumn stickyFooter footer={[{ content: "" }, { content: "Total" }, { content: "5" }]} />);
      const [selection, first, rest] = view.container.querySelectorAll<HTMLElement>('[data-slot="data-table-footer"] td');
      expect(first).not.toHaveAttribute("data-sticky-shadow");
      fireEvent.scroll(view.container.querySelector('[data-slot="data-table-scroll"]')!, { target: { scrollLeft: 80 } });
      expect(first).toHaveAttribute("data-sticky-shadow", "true");
      expect(selection).not.toHaveAttribute("data-sticky-shadow");
      expect(rest).not.toHaveAttribute("data-sticky-shadow");
    });
  });
});
