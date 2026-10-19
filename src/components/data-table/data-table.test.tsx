// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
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
  it("renders headers and rows", () => {
    render(<DataTable aria-label="People" data={DATA} columns={columns} />);
    expect(screen.getByRole("grid", { name: "People" })).toBeTruthy();
    expect(screen.getByText("Ada")).toBeTruthy();
    expect(screen.getByText("Grace")).toBeTruthy();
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
});
