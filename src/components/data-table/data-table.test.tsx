// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../button/button";
import { createDataTableColumnHelper, DataTable } from "./data-table";
import { meta as dataTableMeta } from "./data-table.examples";
import { KitProvider } from "../../providers/kit-provider";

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
    expect(second).toHaveClass("sticky", "bg-background-raised");
    expect(within(second.closest("tr")!).getByRole("checkbox")).toBeEnabled();
  });
  it("keeps row hover and pressed fills for interactive, enabled rows only", () => {
    const view = render(<DataTable aria-label="People" data={DATA} columns={columns} />);
    let row = screen.getByRole("rowheader", { name: "Ada" }).closest("tr")!;
    expect(row).not.toHaveClass("hover:bg-background-hover");
    expect(row).not.toHaveAttribute("data-interactive");
    view.rerender(<DataTable aria-label="People" data={DATA} columns={columns} onRowAction={() => {}} />);
    row = screen.getByRole("rowheader", { name: "Ada" }).closest("tr")!;
    expect(row).toHaveClass("hover:bg-background-hover", "cursor-pointer");
    expect(row).toHaveAttribute("data-interactive", "true");
    view.rerender(<DataTable aria-label="People" data={DATA} columns={columns} onRowAction={() => {}} isRowDisabled={() => true} />);
    row = screen.getByRole("rowheader", { name: "Ada" }).closest("tr")!;
    expect(row).not.toHaveClass("hover:bg-background-hover");
    expect(row).not.toHaveAttribute("data-interactive");
  });
  it("gives sortable headers hover and pressed feedback with a chevron shift", () => {
    render(<DataTable aria-label="People" data={DATA} columns={columns} />);
    const button = screen.getByRole("button", { name: "Name" });
    expect(button).toHaveClass("hover:text-foreground", "pressed:opacity-75", "transition-colors", "duration-(--duration-fast)");
    // The arrow is always there, so a sortable column can be told from the others without a pointer.
    expect(button.querySelector("svg")).toHaveClass("text-foreground-quaternary", "group-hover/sort:text-foreground-secondary");
    expect(button.querySelector("svg")!.getAttribute("class")).not.toMatch(/opacity-0/);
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
    expect(total).toHaveClass("sticky", "bottom-0", "z-sticky-corner", "bg-background-raised");
    expect(total).toHaveStyle({ insetInlineStart: "0px" });
    expect(screen.getByRole("gridcell", { name: "Research" })).toHaveClass("sticky", "bottom-0", "z-sticky", "bg-background-raised");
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
    expect(screen.getByRole("columnheader", { name: "Role" })).toHaveClass("top-0", "bg-background-input-subtle");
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
  describe("selection checkbox name", () => {
    // React Aria names a row checkbox from its aria-label plus the row's first-column text, so the
    // accessible name a screen reader announces is "<Select {row}> <first cell>". Header "Select All" is React Aria's own.
    it("names each row checkbox from its id when getRowLabel is omitted", () => {
      render(<DataTable aria-label="People" data={DATA} columns={columns} selectable />);
      for (const name of ["Select 1 Ada", "Select 2 Grace", "Select 3 Alan"]) expect(screen.getByRole("checkbox", { name })).toBeInTheDocument();
    });

    it("names each row checkbox from getRowLabel, never from the technical id", () => {
      const data: Row[] = [{ id: "3f2a9c1e-5b7d:EUR", name: "Ada", role: "Engineer" }, { id: "9d41c0aa-77e2:USD", name: "Grace", role: "Lead" }];
      render(<DataTable aria-label="People" data={data} columns={columns} selectable getRowLabel={(row) => `${row.role} contract`} />);
      expect(screen.getByRole("checkbox", { name: "Select Engineer contract Ada" })).toBeInTheDocument();
      expect(screen.getByRole("checkbox", { name: "Select Lead contract Grace" })).toBeInTheDocument();
      expect(screen.queryByRole("checkbox", { name: /EUR|USD|3f2a|9d41/ })).toBeNull();
    });

    it("falls back to the row id when getRowLabel returns an empty or blank string", () => {
      const labels: Record<string, string> = { "1": "", "2": "   ", "3": "Research lead" };
      render(<DataTable aria-label="People" data={DATA} columns={columns} selectable getRowLabel={(row) => labels[row.id]!} />);
      for (const name of ["Select 1 Ada", "Select 2 Grace", "Select Research lead Alan"]) expect(screen.getByRole("checkbox", { name })).toBeInTheDocument();
    });

    it("still keys selection by row id when the checkbox is named by getRowLabel", () => {
      const onRowSelectionChange = vi.fn();
      render(<DataTable aria-label="People" data={DATA} columns={columns} selectable rowSelection={{}} onRowSelectionChange={onRowSelectionChange} getRowLabel={(row) => `${row.role} contract`} />);
      fireEvent.click(screen.getByRole("checkbox", { name: "Select Lead contract Grace" }));
      expect(onRowSelectionChange).toHaveBeenLastCalledWith({ "2": true });
    });

    it("fills {row} of a localized Select {row} message with the label", () => {
      render(<KitProvider motion={false} messages={{ "Select {row}": "Rij {row} selecteren" }}><DataTable aria-label="Mensen" data={DATA} columns={columns} selectable getRowLabel={(row) => `${row.role} contract`} /></KitProvider>);
      expect(screen.getByRole("checkbox", { name: "Rij Engineer contract selecteren Ada" })).toBeInTheDocument();
    });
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
    // No "0–0 of 0" pager under an empty state.
    expect(screen.queryByRole("navigation", { name: "Pagination" })).toBeNull();
  });


  it("fixes or bounds columns per id and truncates text past the cap", () => {
    render(<DataTable aria-label="People" data={DATA} columns={columns} columnWidths={{ name: "10rem", role: { minWidth: "6rem", maxWidth: "12rem" } }} />);
    expect(screen.getByRole("columnheader", { name: /Name/ })).toHaveStyle({ width: "10rem", minWidth: "10rem", maxWidth: "10rem" });
    expect(screen.getByRole("columnheader", { name: "Role" })).toHaveStyle({ minWidth: "6rem", maxWidth: "12rem" });
    expect(screen.getByText("Ada")).toHaveClass("truncate");
    expect(screen.getByText("Ada")).toHaveStyle({ maxWidth: "calc(10rem - 1.5rem)" });
    expect(screen.getByText("Engineer")).toHaveStyle({ maxWidth: "calc(12rem - 1.5rem)" });
  });

  it("keeps column sizing unchanged without columnWidths", () => {
    render(<DataTable aria-label="People" data={DATA} columns={columns} />);
    expect(screen.getByRole("columnheader", { name: "Role" }).getAttribute("style")).toBeNull();
    expect(screen.getByText("Engineer")).not.toHaveClass("truncate");
  });

  it("applies columnWidths to loading cells and over firstColumnWidth", () => {
    const { container } = render(<DataTable aria-label="People" data={DATA} columns={columns} loading firstColumnWidth="12rem" columnWidths={{ name: "8rem", role: "9rem" }} />);
    const cells = [...container.querySelectorAll('[data-slot="data-table-loading-row"]')[0]!.querySelectorAll("td")];
    expect(cells[0]).toHaveStyle({ width: "8rem" });
    expect(cells[1]).toHaveStyle({ width: "9rem" });
  });

  it("hides the footer selection summary on request without touching selection", () => {
    const onChange = vi.fn();
    const { rerender } = render(<DataTable aria-label="People" data={DATA} columns={columns} selectable pageSize={2} rowSelection={{ "1": true }} onRowSelectionChange={onChange} />);
    expect(screen.getByText("1 selected")).toBeTruthy();
    rerender(<DataTable aria-label="People" data={DATA} columns={columns} selectable pageSize={2} rowSelection={{ "1": true }} onRowSelectionChange={onChange} hideSelectionSummary />);
    expect(screen.queryByText("1 selected")).toBeNull();
    expect(screen.getAllByRole("checkbox", { name: /Select Ada|Select 1/ })[0]).toBeChecked();
  });

  it("sorts text as people read it, dates by time and an empty value last", () => {
    type Item = { id: string; name: string | null; due: Date | null };
    const item = createDataTableColumnHelper<Item>();
    const items: Item[] = ([["Zebra", 3], ["Task 10", 1], ["apple", 2], ["Task 2", 4], ["Éclair", null], [null, 5]] as const)
      .map(([name, day], index) => ({ id: String(index), name, due: day && new Date(2026, 0, day) }));
    const itemColumns = item.columns([item.accessor("name", { header: "Name" }), item.accessor("due", { header: "Due", cell: ({ getValue }) => getValue()?.getDate() ?? "none" })]);
    const cells = (role: "rowheader" | "gridcell") => screen.getAllByRole(role).map((cell) => cell.textContent);
    const { rerender } = render(<DataTable aria-label="Items" data={items} columns={itemColumns} sorting={[{ id: "name", desc: false }]} />);
    expect(cells("rowheader")).toEqual(["apple", "Éclair", "Task 2", "Task 10", "Zebra", ""]);
    rerender(<DataTable aria-label="Items" data={items} columns={itemColumns} sorting={[{ id: "due", desc: false }]} />);
    expect(cells("gridcell")).toEqual(["1", "2", "3", "4", "5", "none"]);
  });

  it("pins the first data header and cells only when requested and truncates full text", () => {
    const view = render(<DataTable aria-label="People" data={DATA} columns={columns} stickyFirstColumn firstColumnWidth="12rem" />);
    const header = screen.getByRole("columnheader", { name: /Name/ });
    const cell = screen.getByRole("rowheader", { name: "Ada" });
    expect(header).toHaveClass("sticky", "bg-background-input-subtle");
    expect(header).toHaveStyle({ insetInlineStart: "0px", width: "12rem", minWidth: "12rem" });
    expect(cell).toHaveClass("sticky", "bg-background-raised");
    expect(cell).toHaveStyle({ insetInlineStart: "0px" });
    expect(screen.getByText("Ada")).toHaveClass("truncate");
    expect(screen.getByText("Ada")).toHaveAttribute("title", "Ada");
    expect(screen.getByText("Ada")).toHaveStyle({ maxWidth: "calc(12rem - 1.5rem)" });
    expect(screen.getByRole("gridcell", { name: "Engineer" })).not.toHaveClass("sticky");
    expect(screen.getByRole("gridcell", { name: "Engineer" })).toHaveClass("whitespace-nowrap");
    expect(screen.getByRole("columnheader", { name: "Role" })).toHaveClass("whitespace-nowrap");
    expect(screen.getByRole("grid", { name: "People" })).toHaveClass("bg-background-raised");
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

    it("keeps the table surface contract with a footer", () => {
      const view = render(<DataTable aria-label="People" data={[{ id: "ada", name: "Ada" }]} columns={[{ accessorKey: "name", header: "Name" }]} footer={[{ content: "All" }]} />);
      expect(view.container.querySelector("thead th")).toHaveClass("bg-background-input-subtle", "text-xs", "font-medium", "text-foreground-tertiary");
      expect(view.container.querySelector("tbody tr")).toHaveClass("bg-background-raised");
      expect(view.container.querySelector("tfoot td")).toHaveClass("bg-background-raised", "text-xs");
    });

    it("preserves sticky and loading behavior with the new surfaces", () => {
      const people = [{ id: "ada", name: "Ada", role: "Engineer" }];
      const columns = [{ accessorKey: "name", header: "Name" }, { accessorKey: "role", header: "Role" }];
      const sticky = render(<DataTable aria-label="People" data={people} columns={columns} stickyHeader stickyFirstColumn selectable />);
      expect(sticky.container.querySelector("thead th")).toHaveClass("sticky", "bg-background-input-subtle");
      expect(sticky.container.querySelector("tbody tr")).toHaveClass("bg-background-raised");
      sticky.rerender(<DataTable aria-label="People" data={people} columns={columns} stickyHeader stickyFirstColumn selectable loading loadingRows={2} />);
      expect(sticky.container.querySelectorAll('[data-slot="data-table-loading-row"]')).toHaveLength(2);
      expect(sticky.container.querySelector("thead th")).toHaveClass("bg-background-input-subtle");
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

  describe("maxHeight", () => {
    it("bounds the scroll area with an inline max-height and no classes", () => {
      const { container } = render(<DataTable aria-label="People" data={DATA} columns={columns} maxHeight="calc(100dvh - 12rem)" />);
      const scroll = container.querySelector('[data-slot="data-table-scroll"]') as HTMLElement;
      expect(scroll.style.maxHeight).toBe("calc(100dvh - 12rem)");
      expect(scroll.className).not.toMatch(/max-h/);
    });

    it("pins header and footer by default, with opaque footer cells", () => {
      const { container } = render(<DataTable aria-label="People" data={DATA} columns={columns} maxHeight="20rem" hidePagination footer={[{ content: "Total" }, { content: "5" }]} />);
      expect(screen.getByRole("columnheader", { name: "Name" })).toHaveClass("sticky", "top-0", "z-sticky");
      for (const cell of container.querySelectorAll('[data-slot="data-table-footer"] td')) {
        expect(cell).toHaveClass("sticky", "bottom-0", "z-sticky", "bg-background-raised");
      }
    });

    it("lets explicit false opt out and leaves tables without maxHeight unpinned", () => {
      const { container, rerender } = render(<DataTable aria-label="People" data={DATA} columns={columns} maxHeight="20rem" stickyHeader={false} stickyFooter={false} footer={[{ content: "Total" }]} />);
      expect(screen.getByRole("columnheader", { name: "Name" })).not.toHaveClass("sticky");
      expect(container.querySelector('[data-slot="data-table-footer"] td')).not.toHaveClass("sticky");
      rerender(<DataTable aria-label="People" data={DATA} columns={columns} footer={[{ content: "Total" }]} />);
      expect(screen.getByRole("columnheader", { name: "Name" })).not.toHaveClass("sticky");
      expect((container.querySelector('[data-slot="data-table-scroll"]') as HTMLElement).style.maxHeight).toBe("");
    });

    it("keeps pagination outside the scroll area", () => {
      const { container } = render(<DataTable aria-label="People" data={DATA} columns={columns} maxHeight="20rem" pageSize={2} />);
      const scroll = container.querySelector('[data-slot="data-table-scroll"]') as HTMLElement;
      const pagination = container.querySelector('[data-slot="pagination"]');
      expect(pagination).not.toBeNull();
      expect(scroll.contains(pagination)).toBe(false);
    });
  });

  describe("narrower than 32rem", () => {
    type Work = { id: string; title: string; kind: string; role: string; points: number };
    const work = createDataTableColumnHelper<Work>();
    const WORK: Work[] = [{ id: "a", title: "Audit", kind: "Feature", role: "QA", points: 5 }, { id: "b", title: "Docs", kind: "Task", role: "Owner", points: 2 }];
    const all = work.columns([
      work.accessor("title", { header: "Title" }), work.accessor("kind", { header: "Type" }), work.accessor("role", { header: "Role", enableSorting: false }),
      work.accessor("points", { header: "Points" }), work.display({ id: "actions", cell: () => <Button aria-label="More">…</Button> }),
    ]);
    const root = () => document.querySelector('[data-slot="data-table"]')!;
    const places = () => [...document.querySelectorAll('tbody tr:first-child [data-narrow]')].map((cell) => [cell.getAttribute("data-narrow"), cell.getAttribute("data-label")]);

    it("stacks three or more columns, with the actions beside the title and a name before a number", () => {
      render(<DataTable aria-label="Work" data={WORK} columns={all} columnAlign={{ points: "end" }} />);
      expect(root()).toHaveAttribute("data-stacked");
      expect(places()).toEqual([["title", null], ["meta", null], ["meta", null], ["meta", "Points"], ["end", null]]);
    });

    it("puts each value where narrowColumns says, and a second end value under the first", () => {
      render(<DataTable aria-label="Work" data={WORK} columns={all.slice(0, 4)} narrowColumns={{ kind: "end", role: "end", points: "hidden" }} />);
      expect(places().map(([place]) => place)).toEqual(["title", "end", "endBelow", "hidden"]);
      cleanup();
      render(<DataTable aria-label="Work" data={WORK} columns={all.slice(0, 4)} narrowColumns={{ kind: "labelled" }} />);
      expect(places()[1]).toEqual(["meta", "Type"]);
    });

    it("reads the name of a column from a header that is a component, also for the sort menu", () => {
      const columns = work.columns([
        work.accessor("title", { header: "Title" }), work.accessor("kind", { header: "Type" }),
        work.accessor("points", { header: () => <span>Story points</span> }),
        work.display({ id: "actions", header: "Actions", cell: () => <Button aria-label="More">…</Button> }),
      ]);
      render(<DataTable aria-label="Work" data={WORK} columns={columns} columnAlign={{ points: "end", actions: "end" }} />);
      expect(places()).toEqual([["title", null], ["meta", null], ["meta", "Story points"], ["end", null]]);
      fireEvent.click(within(document.querySelector<HTMLElement>('[data-slot="data-table-narrow-bar"]')!).getByRole("button", { hidden: true }));
      expect(screen.getByRole("menuitemradio", { name: "Story points" })).toBeInTheDocument();
    });

    it("puts values where they belong in the page the server sends", () => {
      const columns = work.columns([
        work.display({ id: "expand", cell: () => <Button aria-label="Open">›</Button> }), work.display({ id: "name", header: () => <span>Name</span>, cell: ({ row }) => row.original.title }),
        work.accessor("kind", { header: "Type" }), work.accessor("points", { header: () => <span>Points</span> }),
      ]);
      const html = renderToString(<DataTable aria-label="Work" data={WORK.slice(0, 1)} columns={columns} />);
      expect([...html.matchAll(/data-narrow="(\w+)"/g)].map((match) => match[1])).toEqual(["lead", "title", "meta", "meta"]);
    });

    it("keeps an icon and an expand button before the title, which also names the row", () => {
      const columns = work.columns([
        work.display({ id: "expand", header: () => <span className="sr-only" />, cell: () => <Button aria-label="Open">›</Button> }),
        work.display({ id: "icon", cell: () => <svg /> }),
        work.accessor("title", { header: () => <b>Title</b> }), work.accessor("kind", { header: "Type" }),
        work.display({ id: "parts", header: "Parts", cell: () => <div>3 parts</div> }),
      ]);
      const { rerender } = render(<DataTable aria-label="Work" data={WORK} columns={columns} />);
      expect(places().map(([place]) => place)).toEqual(["lead", "lead", "title", "meta", "meta"]);
      expect(screen.getAllByRole("rowheader").map((cell) => cell.textContent)).toEqual(["Audit", "Docs"]);
      rerender(<DataTable aria-label="Work" data={WORK} columns={columns} narrowColumns={{ kind: "title", icon: "hidden", title: "labelled" }} />);
      expect(places()).toEqual([["lead", null], ["hidden", null], ["meta", "Title"], ["title", null], ["meta", null]]);
    });

    it("keeps its columns with two of them, with narrowLayout scroll, and with a sticky first column", () => {
      const { rerender } = render(<DataTable aria-label="Work" data={WORK} columns={all.slice(0, 2)} />);
      expect(root()).not.toHaveAttribute("data-stacked");
      rerender(<DataTable aria-label="Work" data={WORK} columns={all} narrowLayout="scroll" />);
      expect(root()).not.toHaveAttribute("data-stacked");
      rerender(<DataTable aria-label="Work" data={WORK} columns={all} stickyFirstColumn />);
      expect(root()).not.toHaveAttribute("data-stacked");
      rerender(<DataTable aria-label="Work" data={WORK} columns={all} stickyFirstColumn narrowLayout="stack" />);
      expect(root()).toHaveAttribute("data-stacked");
    });

    it("gives an actions column its place by its id, wherever it stands", () => {
      const more = { cell: () => <Button aria-label="More">…</Button> };
      const first = work.columns([work.display({ id: "actions", header: "Actions", ...more }), work.accessor("title", { header: "Title" }), work.accessor("kind", { header: "Type" })]);
      render(<DataTable aria-label="Work" data={WORK} columns={first} />);
      expect(places()).toEqual([["end", null], ["title", null], ["meta", null]]);
      expect(screen.getAllByRole("rowheader").map((cell) => cell.textContent)).toEqual(["Audit", "Docs"]);
      cleanup();
      const middle = work.columns([work.accessor("title", { header: "Title" }), work.display({ id: "menu", ...more }), work.accessor("kind", { header: "Type" })]);
      render(<DataTable aria-label="Work" data={WORK} columns={middle} />);
      expect(places()).toEqual([["title", null], ["end", null], ["meta", null]]);
    });

    it.each([
      ["transactions", false], ["reactions", false], ["shippingOptions", false], ["submenu", false],
      ["actions", true], ["action", true], ["Options", true], ["rowMenu", true], ["row_actions", true], ["row-menu", true], ["rowOptions", true], ["more options", true], ["CRMActions", true],
    ])("reads the id %s by its whole words", (id, isActions) => {
      const more = work.columns([work.accessor("title", { header: "Title" }), work.display({ id, header: "Shown", cell: () => <Button aria-label="More">…</Button> }), work.accessor("kind", { header: "Type" })]);
      render(<DataTable aria-label="Work" data={WORK} columns={more} />);
      expect(places()[1]![0]).toBe(isActions ? "end" : "meta");
    });

    it("measures its cells only while it is narrow, and reads all of them before it marks one", async () => {
      const log: string[] = [];
      let width = 1000;
      let resize: () => void = () => {};
      vi.stubGlobal("ResizeObserver", class { constructor(report: ResizeObserverCallback) { resize = () => report([], this as never); } observe() {} unobserve() {} disconnect() {} });
      const spies = [
        vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(() => width),
        vi.spyOn(Element.prototype, "getClientRects").mockReturnValue([{}] as unknown as DOMRectList),
        vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) { if (this.closest("tbody [data-slot=data-table-value]")) log.push("read"); return { width: 0, height: 0 } as DOMRect; }),
        vi.spyOn(Element.prototype, "toggleAttribute").mockImplementation(function (this: Element, name: string) { log.push("write"); this.setAttribute(name, ""); return true; }),
      ];
      const columns = work.columns([work.accessor("title", { header: "Title" }), work.display({ id: "a", header: "A", cell: () => <span><i /></span> }), work.display({ id: "b", header: "B", cell: () => <span><i /></span> })]);
      const { rerender } = render(<DataTable aria-label="Work" data={WORK} columns={columns} />);
      rerender(<DataTable aria-label="Work" data={WORK} columns={columns} />);
      await act(async () => {});
      expect(log).toEqual([]);
      width = 400;
      await act(async () => resize());
      expect(log.filter((entry) => entry === "write")).toHaveLength(WORK.length * 2);
      expect(log.lastIndexOf("read")).toBeLessThan(log.indexOf("write"));
      expect(document.querySelectorAll("tbody [data-empty]")).toHaveLength(WORK.length * 2);
      for (const spy of spies) spy.mockRestore();
      vi.unstubAllGlobals();
    });

    it("marks a value that shows nothing, so no dot stands for it, and not one that shows something without text", async () => {
      const onScreen = vi.spyOn(Element.prototype, "getClientRects").mockReturnValue([{}] as unknown as DOMRectList);
      const size = vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) { return { width: this.classList.contains("dot") ? 8 : 0, height: 8 } as DOMRect; });
      const width = vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(400);
      const columns = work.columns([
        work.accessor("title", { header: "Title" }), work.display({ id: "none", header: "None", cell: () => <span><i /></span> }),
        work.display({ id: "icon", header: "Icon", cell: () => <span><svg /></span> }), work.display({ id: "dot", header: "Dot", cell: () => <span className="dot" /> }),
      ]);
      const { rerender } = render(<DataTable aria-label="Work" data={WORK.slice(0, 1)} columns={columns} />);
      const marked = () => [...document.querySelectorAll("tbody [data-slot=data-table-value]")].map((value) => value.hasAttribute("data-empty"));
      await act(async () => {});
      expect(marked()).toEqual([false, true, false, false]);
      rerender(<DataTable aria-label="Work" data={WORK.slice(0, 1)} columns={columns.map((column, index) => index === 1 ? { ...column, cell: () => <span>Now a value</span> } : column) as typeof columns} />);
      await act(async () => {});
      expect(marked()).toEqual([false, false, false, false]);
      onScreen.mockRestore();
      width.mockRestore();
      size.mockRestore();
    });

    it("sorts and selects from the bar above the rows", () => {
      const onRowSelectionChange = vi.fn();
      render(<DataTable aria-label="Work" data={WORK} columns={all} selectable onRowSelectionChange={onRowSelectionChange} />);
      const bar = document.querySelector<HTMLElement>('[data-slot="data-table-narrow-bar"]')!;
      const sort = within(bar).getByRole("button", { hidden: true });
      fireEvent.click(sort);
      // A column that cannot be sorted is not offered.
      expect(screen.getAllByRole("menuitemradio").map((item) => item.textContent)).toEqual(expect.arrayContaining(["Title", "Type", "Points"]));
      expect(screen.queryByRole("menuitemradio", { name: "Role" })).toBeNull();
      fireEvent.click(screen.getByRole("menuitemradio", { name: "Points" }));
      expect(screen.getAllByRole("rowheader").map((cell) => cell.textContent)).toEqual(["Docs", "Audit"]);
      fireEvent.click(within(bar).getByRole("checkbox", { hidden: true }));
      expect(onRowSelectionChange).toHaveBeenLastCalledWith({ a: true, b: true });
    });
  });

  it("starts every cell at the top with verticalAlign, the checkbox too", () => {
    const { rerender } = render(<DataTable aria-label="People" data={DATA} columns={columns} selectable />);
    const cells = () => [...screen.getAllByRole("row")[1]!.children];
    for (const cell of cells()) expect(cell).not.toHaveClass("align-top");
    rerender(<DataTable aria-label="People" data={DATA} columns={columns} selectable verticalAlign="top" />);
    for (const cell of cells()) expect(cell).toHaveClass("align-top");
  });

  it("starts group headings where the cells start", () => {
    const { container } = render(<DataTable aria-label="People" data={DATA} columns={columns} renderGroupHeader={(row) => row.role} />);
    const heading = container.querySelector('[data-slot="data-table-group"] td')!;
    expect(heading).toHaveClass("px-4", "card-flush:px-(--card-inset)", "bg-muted");
    expect(screen.getByRole("rowheader", { name: "Ada" })).toHaveClass("px-4", "card-flush:ps-(--card-inset)");
  });

  it("names the rows by the title column, and by what is going on while loading", () => {
    const { rerender } = render(<DataTable aria-label="People" data={DATA} columns={columns} narrowColumns={{ role: "title" }} />);
    expect(screen.getByRole("rowheader", { name: "Engineer" })).toBeInTheDocument();
    expect(screen.queryByRole("rowheader", { name: "Ada" })).toBeNull();
    rerender(<DataTable aria-label="People" data={DATA} columns={columns} loading loadingRows={2} />);
    expect(screen.getAllByRole("rowheader", { name: "Loading" })).toHaveLength(2);
  });
});

describe("column headers that show nothing", () => {
  const name = helper.accessor("name", { header: "Name" });
  const named = (columns: Parameters<typeof helper.columns>[0]) => {
    render(<DataTable aria-label="People" data={DATA} columns={helper.columns(columns)} />);
    return screen.getAllByRole("columnheader");
  };
  it("name the actions of a row", () => {
    const headers = named([name, helper.display({ id: "actions", cell: () => <Button>Edit</Button> })]);
    expect(headers[1]).toHaveAccessibleName("Actions");
    expect(within(headers[1]!).getByText("Actions")).toHaveClass("sr-only");
  });
  it("name an empty text or a component that renders nothing", () => {
    const headers = named([helper.display({ id: "select", header: () => null, cell: () => <input type="checkbox" aria-label="Pick" /> }), name, helper.display({ id: "open", header: "", cell: () => <Button>Open</Button> })]);
    expect(headers[0]).toHaveAccessibleName("Selection");
    expect(headers[2]).toHaveAccessibleName("Actions");
  });
  it("leave a header of the app alone", () => {
    const headers = named([name, helper.display({ id: "actions", header: () => <span className="sr-only">Row tools</span>, cell: () => null })]);
    expect(headers[1]).toHaveAccessibleName("Row tools");
  });
});

it("has no hidden scroll area in the header of a stacked table", () => {
  render(<DataTable aria-label="People" data={DATA} columns={helper.columns([...columns, helper.accessor("id", { header: "Id" })])} />);
  const header = screen.getByRole("columnheader", { name: "Name" }).closest("thead")!;
  // Out of sight the header holds nothing to focus, so it may not scroll either.
  expect(header).not.toHaveClass("stacked:[&>tr]:overflow-x-auto");
  expect(header).toHaveClass("stacked:focus-within:[&>tr]:overflow-x-auto");
});
