// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DataGrid, type DataGridColumn, type DataGridProps } from "./data-grid";

import { KitProvider } from "../../providers/kit-provider";

afterEach(cleanup);
interface RecordRow { id: string; name: string; notes: string; count: number; checked: boolean }
const buildRow = (index = 1): RecordRow => ({ id: `record-${index}`, name: `Record ${index}`, notes: `Notes ${index}`, count: index, checked: false });
function buildColumns(): DataGridColumn<RecordRow>[] {
  return [
    { id: "name", header: "Name", kind: "text", getValue: (row) => row.name },
    { id: "notes", header: "Notes", kind: "longText", getValue: (row) => row.notes },
    { id: "count", header: "Count", kind: "number", getValue: (row) => row.count },
  ];
}
function setup(props: Partial<DataGridProps<RecordRow>> = {}) {
  return render(<DataGrid aria-label="Records" data={[buildRow(), buildRow(2)]} columns={buildColumns()} onCellCommit={vi.fn().mockResolvedValue(undefined)} {...props} />);
}
function cells(row = 0) { return within(screen.getAllByRole("row")[row + 1]!).getAllByRole("gridcell"); }
function edit(cell: HTMLElement, value: string, key = "Enter") {
  act(() => cell.focus());
  fireEvent.keyDown(cell, { key });
  const input = screen.getByRole("textbox");
  fireEvent.change(input, { target: { value } });
  return input;
}

describe("DataGrid", () => {
  it("localizes loading, saving, saved and failed live announcements", async () => {
    const messages = {
      "Loading {label}": "{label} laden",
      "Saving {column}, row {row}": "{column} opslaan, rij {row}",
      "{column}, row {row} saved": "{column}, rij {row} opgeslagen",
      "{column}, row {row} could not be saved": "{column}, rij {row} mislukt",
      "Could not save": "Opslaan mislukt", "Retry": "Opnieuw proberen",
    };
    const onCellCommit = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(null);
    const renderGrid = (loading = false) => <KitProvider motion={false} messages={messages}><DataGrid aria-label="Taken" data={[buildRow()]} columns={buildColumns()} loading={loading} onCellCommit={onCellCommit} /></KitProvider>;
    const { rerender } = render(renderGrid(true));
    expect(screen.getByRole("status")).toHaveTextContent("Taken laden");
    rerender(renderGrid());
    fireEvent.keyDown(edit(cells()[0]!, "Saved"), { key: "Tab" });
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Name, rij record-1 opgeslagen"));
    fireEvent.keyDown(edit(cells()[0]!, "Failed"), { key: "Tab" });
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Name, rij record-1 mislukt"));
    expect(screen.getByRole("alert")).toHaveTextContent("Opslaan mislukt");
    expect(screen.getByRole("button", { name: "Opnieuw proberen" })).toBeInTheDocument();
  });

  it("localizes selection, resize, editor labels and loading announcements", () => {
    render(<KitProvider motion={false} messages={{ "Select all rows": "Alle rijen selecteren", "Select row {row}": "Rij {row} selecteren", "Resize {label}": "{label} vergroten", "{column}, row {row}": "{column}, rij {row}", "Cancel": "Annuleren", "Save": "Opslaan" }}>
      <DataGrid aria-label="Records" data={[buildRow()]} columns={buildColumns()} onCellCommit={vi.fn()} selectable />
    </KitProvider>);
    expect(screen.getByRole("checkbox", { name: "Alle rijen selecteren" })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Rij record-1 selecteren" })).toBeInTheDocument();
    expect(screen.getByRole("separator", { name: "Name vergroten" })).toBeInTheDocument();
    fireEvent.keyDown(cells()[1]!, { key: "F2" });
    expect(screen.getByRole("textbox", { name: "Name, rij record-1" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Annuleren" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Opslaan" })).toBeInTheDocument();
  });
  it("raises a frozen editor above the following frozen row so its actions remain reachable", () => {
    setup({ frozenColumns: 1 });
    fireEvent.keyDown(cells()[0]!, { key: "F2" });
    expect(cells()[0]).toHaveStyle({ position: "sticky", zIndex: "var(--layer-sticky-header)" });
    expect(cells(1)[0]).toHaveStyle({ zIndex: "var(--layer-sticky)" });
    expect(screen.getAllByRole("row")[0]).toHaveClass("z-sticky-header");
  });
  it("reopens the rolled-back displayed value after successive local saves", async () => {
    const onCellCommit = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error("Offline"));
    setup({ onCellCommit });
    fireEvent.keyDown(edit(cells()[0]!, "Saved locally"), { key: "Tab" });
    await waitFor(() => expect(cells()[0]).not.toHaveAttribute("aria-busy"));
    fireEvent.keyDown(edit(cells()[0]!, "Rejected change"), { key: "Tab" });
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Offline"));
    expect(cells()[0]).toHaveTextContent("Saved locally");
    fireEvent.keyDown(cells()[0]!, { key: "F2" });
    expect(screen.getByRole("textbox")).toHaveValue("Saved locally");
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Escape" });
  });
  it("keeps an editing draft mounted when its row scrolls outside the virtual window", async () => {
    const onCellCommit = vi.fn().mockResolvedValue(undefined);
    const { container } = setup({ data: Array.from({ length: 1000 }, (_, index) => buildRow(index + 1)), height: 132, overscan: 1, onCellCommit });
    const input = edit(cells()[0]!, "Retained draft");
    fireEvent.scroll(container.querySelector('[data-slot="data-grid-scroll"]')!, { target: { scrollTop: 4400 } });
    expect(input).toBeInTheDocument();
    expect(input).toHaveValue("Retained draft");
    expect(screen.getAllByRole("row").length).toBeLessThan(12);
    fireEvent.keyDown(input, { key: "Enter" });
    await waitFor(() => expect(onCellCommit).toHaveBeenCalledWith(expect.objectContaining({ value: "Retained draft" })));
  });
  it("retains a keyboard entry cell after manually scrolling to a distant window", () => {
    const { container } = setup({ data: Array.from({ length: 1000 }, (_, index) => buildRow(index + 1)), height: 132, overscan: 1 });
    fireEvent.scroll(container.querySelector('[data-slot="data-grid-scroll"]')!, { target: { scrollTop: 4400 } });
    const activeCells = container.querySelectorAll('[data-slot="data-grid-cell"][tabindex="0"]');
    expect(activeCells).toHaveLength(1);
    expect(activeCells[0]).toHaveTextContent("Record 100");
  });
  it("exposes spreadsheet coordinates and a single active cell with a visible focus ring", () => {
    const { container } = setup();
    expect(container.querySelector('[data-slot="data-grid"]')).toBeInTheDocument();
    expect(screen.getByRole("grid", { name: "Records" })).toHaveAttribute("aria-rowcount", "3");
    expect(screen.getByRole("grid")).toHaveAttribute("aria-colcount", "3");
    expect(screen.getAllByRole("row")[1]).toHaveAttribute("aria-rowindex", "2");
    expect(cells()[0]).toHaveAttribute("aria-colindex", "1");
    expect(cells()[0]).toHaveAttribute("aria-selected", "true");
    expect(cells()[0]).toHaveAttribute("tabindex", "0");
    expect(cells()[0]).toHaveClass("ring-ring");
    expect(cells()[1]).toHaveAttribute("tabindex", "-1");
    expect(screen.getByRole("grid")).toHaveAccessibleDescription(/Arrow keys move cells/);
  });
  it("navigates all four directions and clamps at grid edges", () => {
    setup();
    act(() => cells()[0]!.focus());
    fireEvent.keyDown(cells()[0]!, { key: "ArrowRight" });
    expect(cells()[1]).toHaveFocus();
    fireEvent.keyDown(cells()[1]!, { key: "ArrowDown" });
    expect(cells(1)[1]).toHaveFocus();
    fireEvent.keyDown(cells(1)[1]!, { key: "ArrowLeft" });
    expect(cells(1)[0]).toHaveFocus();
    fireEvent.keyDown(cells(1)[0]!, { key: "ArrowUp" });
    fireEvent.keyDown(cells()[0]!, { key: "ArrowLeft" });
    expect(cells()[0]).toHaveFocus();
  });
  it.each(["Enter", "F2"])("starts a labelled editor with %s and Escape cancels without saving", (key) => {
    const onCellCommit = vi.fn();
    setup({ onCellCommit });
    const input = edit(cells()[0]!, "Canceled", key);
    expect(input).toHaveAccessibleName("Name, row record-1");
    expect(input).toHaveFocus();
    fireEvent.keyDown(input, { key: "Escape" });
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(cells()[0]).toHaveTextContent("Record 1");
    expect(cells()[0]).toHaveFocus();
    expect(onCellCommit).not.toHaveBeenCalled();
  });
  it("starts text editing with a typed character and saves with Enter moving down", async () => {
    const onCellCommit = vi.fn().mockResolvedValue(undefined);
    setup({ onCellCommit });
    fireEvent.keyDown(cells()[0]!, { key: "x" });
    const input = screen.getByRole("textbox", { name: "Name, row record-1" });
    expect(input).toHaveValue("x");
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onCellCommit).toHaveBeenCalledExactlyOnceWith({ rowId: "record-1", columnId: "name", value: "x", previousValue: "Record 1" });
    expect(cells(1)[0]).toHaveFocus();
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("saved"));
    expect(cells()[0]).toHaveTextContent("x");
  });
  it("commits Tab right and Shift+Tab left while retaining editor arrow keys", async () => {
    const onCellCommit = vi.fn().mockResolvedValue(undefined);
    setup({ onCellCommit });
    const first = edit(cells()[0]!, "Updated");
    fireEvent.keyDown(first, { key: "ArrowRight" });
    expect(first).toHaveFocus();
    fireEvent.keyDown(first, { key: "Tab" });
    expect(cells()[1]).toHaveFocus();
    const second = edit(cells()[1]!, "Changed notes");
    fireEvent.keyDown(second, { key: "Tab", shiftKey: true });
    expect(cells()[0]).toHaveFocus();
    expect(onCellCommit).toHaveBeenCalledTimes(2);
    await waitFor(() => expect(cells()[0]).not.toHaveAttribute("aria-busy"));
  });
  it("shows optimistic pending values, blocks duplicate edits, rolls back and retries a rejected save", async () => {
    let reject!: (reason: Error) => void;
    let resolveRetry!: () => void;
    const onCellCommit = vi.fn().mockImplementationOnce(() => new Promise<void>((_, no) => { reject = no; })).mockImplementationOnce(() => new Promise<void>((yes) => { resolveRetry = yes; }));
    setup({ onCellCommit });
    const input = edit(cells()[0]!, "Optimistic");
    fireEvent.keyDown(input, { key: "Tab" });
    expect(cells()[0]).toHaveTextContent("Optimistic");
    expect(cells()[0]).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("status", { name: "Saving Name, row record-1" })).toBeInTheDocument();
    fireEvent.keyDown(cells()[0]!, { key: "F2" });
    expect(screen.queryByRole("textbox")).toBeNull();
    await act(async () => reject(new Error("Write denied")));
    expect(cells()[0]).toHaveTextContent("Record 1");
    expect(screen.getByRole("alert")).toHaveTextContent("Name, row record-1: Write denied");
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(onCellCommit).toHaveBeenCalledTimes(2);
    expect(onCellCommit.mock.calls[1]).toEqual(onCellCommit.mock.calls[0]);
    expect(cells()[0]).toHaveTextContent("Optimistic");
    await act(async () => resolveRetry());
    expect(screen.queryByRole("alert")).toBeNull();
  });
  it("does not save an unchanged edit", () => {
    const onCellCommit = vi.fn();
    setup({ onCellCommit });
    fireEvent.keyDown(cells()[0]!, { key: "Enter" });
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" });
    expect(onCellCommit).not.toHaveBeenCalled();
    expect(cells(1)[0]).toHaveFocus();
  });
  it("keeps disabled and computed cells navigable and explains restrictions", () => {
    const columns = buildColumns();
    columns[0] = { ...columns[0]!, isDisabled: () => true, disabledReason: "Locked by owner" };
    columns[1] = { id: "notes", header: "Notes", kind: "computed", getValue: (row) => row.notes, readOnlyReason: "Calculated automatically" };
    setup({ columns });
    expect(cells()[0]).toHaveAttribute("aria-disabled", "true");
    expect(cells()[0]).toHaveAccessibleDescription("Locked by owner");
    fireEvent.keyDown(cells()[0]!, { key: "Enter" });
    expect(screen.queryByRole("textbox")).toBeNull();
    fireEvent.keyDown(cells()[0]!, { key: "ArrowRight" });
    expect(cells()[1]).toHaveFocus();
    expect(cells()[1]).toHaveAttribute("aria-readonly", "true");
    expect(cells()[1]).toHaveAccessibleDescription("Calculated automatically");
    fireEvent.keyDown(cells()[1]!, { key: "F2" });
    expect(screen.queryByRole("textbox")).toBeNull();
  });
  it("supports selection and record opening through actions and Ctrl+Enter", () => {
    const onRowOpen = vi.fn();
    const onRowSelectionChange = vi.fn();
    setup({ selectable: true, onRowOpen, onRowSelectionChange });
    fireEvent.click(screen.getByRole("checkbox", { name: "Select row record-1" }));
    expect(onRowSelectionChange).toHaveBeenLastCalledWith(["record-1"]);
    expect(screen.getAllByRole("row")[1]).toHaveAttribute("aria-selected", "true");
    fireEvent.click(screen.getByRole("checkbox", { name: "Select all rows" }));
    expect(onRowSelectionChange).toHaveBeenLastCalledWith(["record-1", "record-2"]);
    fireEvent.click(screen.getByRole("button", { name: "Open row record-1" }));
    fireEvent.keyDown(cells()[1]!, { key: "Enter", ctrlKey: true });
    expect(onRowOpen).toHaveBeenCalledTimes(2);
    expect(onRowOpen).toHaveBeenLastCalledWith(buildRow());
  });
  it("hides columns, resizes with keyboard bounds, and freezes the leading columns", () => {
    const onColumnWidthsChange = vi.fn();
    const { container } = setup({ frozenColumns: 2, onColumnWidthsChange });
    expect(cells()[0]).toHaveStyle({ position: "sticky", insetInlineStart: "0px" });
    expect(cells()[1]).toHaveStyle({ position: "sticky", insetInlineStart: "180px" });
    const resize = screen.getByRole("separator", { name: "Resize Name" });
    fireEvent.keyDown(resize, { key: "ArrowRight" });
    expect(resize).toHaveAttribute("aria-valuenow", "190");
    fireEvent.keyDown(resize, { key: "ArrowLeft", shiftKey: true });
    expect(onColumnWidthsChange).toHaveBeenLastCalledWith({ name: 150 });
    for (let index = 0; index < 10; index++) fireEvent.keyDown(resize, { key: "ArrowLeft", shiftKey: true });
    expect(resize).toHaveAttribute("aria-valuenow", "96");
    fireEvent.click(within(screen.getByRole("group", { name: "Records columns" })).getByRole("checkbox", { name: "Notes" }));
    expect(screen.queryByRole("columnheader", { name: "Notes" })).toBeNull();
    expect(screen.getByRole("grid")).toHaveAttribute("aria-colcount", "2");
    expect(container.querySelector('[role="row"]')).toHaveClass("sticky", "top-0");
  });
  it("windows large row collections while preserving logical row indices", () => {
    const { container } = setup({ data: Array.from({ length: 1000 }, (_, index) => buildRow(index + 1)), height: 132, rowHeight: 44, overscan: 1 });
    expect(screen.getByRole("grid")).toHaveAttribute("aria-rowcount", "1001");
    expect(screen.getAllByRole("row").length).toBeLessThan(10);
    const scroll = container.querySelector('[data-slot="data-grid-scroll"]')!;
    fireEvent.scroll(scroll, { target: { scrollTop: 4400 } });
    expect(screen.getAllByRole("row")[1]).toHaveAttribute("aria-rowindex", "101");
    expect(screen.queryByText("Record 1", { exact: true })).toBeNull();
    expect(screen.getByText("Record 100", { exact: true })).toBeInTheDocument();
  });
  it("renders loading skeletons and a custom empty state", () => {
    const { rerender, container } = setup({ loading: true });
    expect(screen.getByRole("grid")).toHaveAttribute("aria-busy", "true");
    expect(container.querySelector('[data-slot="skeleton"]')).toBeInTheDocument();
    for (const cell of container.querySelectorAll('[role="gridcell"]')) expect(cell).toHaveClass("flex", "items-center");
    expect(screen.queryByRole("textbox")).toBeNull();
    rerender(<DataGrid aria-label="Records" data={[]} columns={buildColumns()} onCellCommit={vi.fn()} emptyState={<p>Create the first record</p>} />);
    expect(screen.getByText("Create the first record")).toBeInTheDocument();
  });
  it.each(["number", "currency", "percent"] as const)("commits typed %s input before Enter unmounts the NumberField", async (kind) => {
    const onCellCommit = vi.fn().mockResolvedValue(undefined);
    const column: DataGridColumn<RecordRow> = { id: "amount", header: "Amount", kind, getValue: () => kind === "percent" ? 0.1 : 10, currency: "USD" };
    setup({ columns: [column], onCellCommit });
    fireEvent.keyDown(cells()[0]!, { key: "F2" });
    const input = screen.getByRole("textbox", { name: "Amount, row record-1" });
    fireEvent.change(input, { target: { value: kind === "percent" ? "25%" : "25" } });
    fireEvent.keyDown(input, { key: "Enter" });
    await waitFor(() => expect(onCellCommit).toHaveBeenCalledWith({ rowId: "record-1", columnId: "amount", previousValue: kind === "percent" ? 0.1 : 10, value: kind === "percent" ? 0.25 : 25 }));
  });
  it("edits checkbox values with a labelled accessible control", async () => {
    const onCellCommit = vi.fn().mockResolvedValue(undefined);
    setup({ columns: [{ id: "done", header: "Done", kind: "checkbox", getValue: (row) => row.checked }], onCellCommit });
    fireEvent.keyDown(cells()[0]!, { key: "Enter" });
    const checkbox = screen.getByRole("checkbox", { name: "Done, row record-1" });
    fireEvent.click(checkbox);
    fireEvent.keyDown(checkbox, { key: "Tab" });
    await waitFor(() => expect(onCellCommit).toHaveBeenCalledWith({ rowId: "record-1", columnId: "done", previousValue: false, value: true }));
  });
  it("edits ISO dates with DatePicker segments", async () => {
    const onCellCommit = vi.fn().mockResolvedValue(undefined);
    setup({ columns: [{ id: "due", header: "Due", kind: "date", getValue: () => "2026-10-09" }], onCellCommit });
    fireEvent.keyDown(cells()[0]!, { key: "F2" });
    const day = screen.getAllByRole("spinbutton").find((segment) => segment.dataset.type === "day")!;
    expect(day).toHaveAccessibleName(/Due, row record-1/);
    fireEvent.keyDown(day, { key: "ArrowUp" });
    fireEvent.keyDown(day, { key: "Tab" });
    await waitFor(() => expect(onCellCommit).toHaveBeenCalledWith({ rowId: "record-1", columnId: "due", previousValue: "2026-10-09", value: "2026-10-10" }));
  });

  it("resizes by pointer and stops resizing after pointer release", () => {
    setup();
    const resize = screen.getByRole("separator", { name: "Resize Name" });
    fireEvent(resize, new MouseEvent("pointerdown", { bubbles: true, clientX: 100 }));
    fireEvent(resize, new MouseEvent("pointermove", { bubbles: true, clientX: 140 }));
    expect(resize).toHaveAttribute("aria-valuenow", "220");
    fireEvent(resize, new MouseEvent("pointerup", { bubbles: true, clientX: 140 }));
    fireEvent(resize, new MouseEvent("pointermove", { bubbles: true, clientX: 200 }));
    expect(resize).toHaveAttribute("aria-valuenow", "220");
  });
  it("marks the column resizer as dragging while the pointer is down", () => {
    setup();
    const resize = screen.getByRole("separator", { name: "Resize Name" });
    expect(resize).not.toHaveAttribute("data-dragging");
    fireEvent(resize, new MouseEvent("pointerdown", { bubbles: true, clientX: 100 }));
    expect(resize).toHaveAttribute("data-dragging", "true");
    expect(resize).toHaveClass("data-[dragging]:bg-primary", "active:bg-primary");
    fireEvent(resize, new MouseEvent("pointerup", { bubbles: true, clientX: 100 }));
    expect(resize).not.toHaveAttribute("data-dragging");
  });
  it("suppresses hover fill on restricted cells and disabled resizers", () => {
    const columns = buildColumns();
    columns[0] = { ...columns[0]!, isDisabled: () => true };
    setup({ columns, isDisabled: true });
    const cell = cells()[0]!;
    expect(cell).toHaveAttribute("aria-disabled", "true");
    expect(cell.className.split(" ")).not.toContain("hover:bg-background-hover");
    expect(cell.className.split(" ")).not.toContain("pressed:bg-background-active");
    const resize = screen.getByRole("separator", { name: "Resize Name" });
    expect(resize).toHaveAttribute("aria-disabled", "true");
    expect(resize).toHaveClass("cursor-not-allowed", "opacity-50");
    expect(resize.className).not.toContain("cursor-col-resize");
    expect(resize.className).not.toContain("hover:bg-border-strong");
  });
  it("gives editor actions pressed and disabled states", () => {
    setup();
    fireEvent.keyDown(cells()[0]!, { key: "F2" });
    const save = screen.getByRole("button", { name: "Save" });
    expect(save).toHaveClass("pressed:bg-background-active", "active:bg-background-active", "disabled:pointer-events-none");
  });
  it("ignores IME composition and global disabled cells", () => {
    const { rerender } = setup();
    fireEvent.keyDown(cells()[0]!, { key: "a", isComposing: true });
    expect(screen.queryByRole("textbox")).toBeNull();
    rerender(<DataGrid aria-label="Records" data={[buildRow()]} columns={buildColumns()} onCellCommit={vi.fn()} isDisabled disabledReason="Sync in progress" />);
    expect(screen.getByRole("grid")).toHaveAttribute("aria-disabled", "true");
    expect(cells()[0]).toHaveAccessibleDescription("Sync in progress");
    fireEvent.keyDown(cells()[0]!, { key: "Enter" });
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("selects a single option through the cell ComboBox and commits its ID", async () => {
    const onCellCommit = vi.fn().mockResolvedValue(undefined);
    setup({ columns: [{ id: "status", header: "Status", kind: "singleSelect", getValue: () => "todo", options: [{ id: "todo", label: "To do" }, { id: "done", label: "Done", tone: "success" }] }], onCellCommit });
    fireEvent.keyDown(cells()[0]!, { key: "Enter" });
    const input = screen.getByRole("combobox", { name: "Status, row record-1" });
    fireEvent.change(input, { target: { value: "Done" } });
    fireEvent.click(screen.getByRole("option", { name: "Done" }));
    fireEvent.keyDown(input, { key: "Tab" });
    await waitFor(() => expect(onCellCommit).toHaveBeenCalledWith({ rowId: "record-1", columnId: "status", previousValue: "todo", value: "done" }));
    expect(cells()[0]).toHaveTextContent("Done");
  });
  it("selects multiple IDs and preserves existing chips", async () => {
    const onCellCommit = vi.fn().mockResolvedValue(undefined);
    setup({ columns: [{ id: "tags", header: "Tags", kind: "multiSelect", getValue: () => ["ada"], options: [{ id: "ada", label: "Ada" }, { id: "grace", label: "Grace" }] }], onCellCommit });
    fireEvent.keyDown(cells()[0]!, { key: "Enter" });
    const input = screen.getByRole("combobox", { name: "Tags, row record-1" });
    fireEvent.change(input, { target: { value: "Grace" } });
    fireEvent.click(screen.getByRole("option", { name: "Grace" }));
    fireEvent.keyDown(input, { key: "Tab" });
    await waitFor(() => expect(onCellCommit).toHaveBeenCalledWith({ rowId: "record-1", columnId: "tags", previousValue: ["ada"], value: ["ada", "grace"] }));
    expect(cells()[0]).toHaveTextContent("AdaGrace");
  });
  it("loads linked records asynchronously and commits records with their remote labels", async () => {
    const onCellCommit = vi.fn().mockResolvedValue(undefined);
    const loadOptions = vi.fn().mockResolvedValue([{ id: "client", label: "Acme Studio" }]);
    setup({ columns: [{ id: "links", header: "Clients", kind: "link", getValue: () => [], loadOptions }], onCellCommit });
    fireEvent.keyDown(cells()[0]!, { key: "Enter" });
    const input = screen.getByRole("combobox", { name: "Clients, row record-1" });
    fireEvent.change(input, { target: { value: "Acme" } });
    fireEvent.click(await screen.findByRole("option", { name: "Acme Studio" }));
    fireEvent.keyDown(input, { key: "Tab" });
    await waitFor(() => expect(onCellCommit).toHaveBeenCalledWith({ rowId: "record-1", columnId: "links", previousValue: [], value: [{ id: "client", label: "Acme Studio" }] }));
    expect(loadOptions).toHaveBeenCalledWith("Acme", expect.any(AbortSignal));
    expect(cells()[0]).toHaveTextContent("Acme Studio");
  });

});
