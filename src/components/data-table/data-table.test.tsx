// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createDataTableColumnHelper, DataTable } from "./data-table";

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
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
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
});
