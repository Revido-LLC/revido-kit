// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Pagination } from "./pagination";
import { meta as paginationMeta } from "./pagination.examples";

afterEach(cleanup);

describe("Pagination", () => {
  it("shows the range, item label and current page in a navigation landmark", () => {
    render(<Pagination total={34} page={2} pageSize={10} itemLabel="tasks" />);
    expect(screen.getByRole("navigation", { name: "Pagination" })).toBeInTheDocument();
    expect(screen.getByText("11–20 of 34 tasks")).toBeInTheDocument();
    const currentPage = screen.getByRole("button", { name: "Page 2" });
    expect(currentPage).toHaveAttribute("aria-current", "page");
    expect(currentPage).toHaveClass(
      "aria-[current=page]:hover:bg-background-active",
      "aria-[current=page]:hover:bg-background-active",
      "aria-[current=page]:pressed:bg-background-active",
    );
    expect(screen.getByRole("button", { name: "Page 1" })).not.toHaveAttribute("aria-current");
    expect(screen.queryByText(/selected/)).not.toBeInTheDocument();
  });

  it.each([
    [1, [1, 2, 3, 4, 5, 12], 1],
    [5, [1, 4, 5, 6, 12], 2],
    [12, [1, 8, 9, 10, 11, 12], 1],
  ])("windows twelve pages at page %s", (page, expected, ellipses) => {
    const { container } = render(<Pagination total={120} page={page} pageSize={10} />);
    const buttons = screen.getAllByRole("button", { name: /^Page \d+$/ });
    expect(buttons.map((button) => Number(button.textContent))).toEqual(expected);
    expect(container.querySelectorAll('[data-slot="pagination-ellipsis"]')).toHaveLength(ellipses);
  });

  it("shows every numbered page for seven pages", () => {
    render(<Pagination total={70} />);
    expect(screen.getAllByRole("button", { name: /^Page \d+$/ })).toHaveLength(7);
  });

  it("navigates uncontrolled pages and disables the ends without emitting invalid pages", () => {
    const onPageChange = vi.fn();
    render(<Pagination total={12} pageSize={10} onPageChange={onPageChange} />);
    const previous = screen.getByRole("button", { name: "Previous page" });
    expect(previous).toBeDisabled();
    expect(previous).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(previous);
    expect(onPageChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(onPageChange).toHaveBeenCalledWith(2);
    expect(screen.getByText("11–12 of 12 rows")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next page" })).toHaveAttribute("aria-disabled", "true");
  });

  it("requests a controlled page without changing it until the owner responds", () => {
    const onPageChange = vi.fn();
    const view = render(<Pagination total={50} page={2} onPageChange={onPageChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Page 4" }));
    expect(onPageChange).toHaveBeenCalledWith(4);
    expect(screen.getByRole("button", { name: "Page 2" })).toHaveAttribute("aria-current", "page");
    view.rerender(<Pagination total={50} page={4} onPageChange={onPageChange} />);
    expect(screen.getByRole("button", { name: "Page 4" })).toHaveAttribute("aria-current", "page");
  });

  it("changes page size using Kit Select and resets the page to one", () => {
    const onPageChange = vi.fn();
    const onPageSizeChange = vi.fn();
    render(<Pagination total={100} defaultPage={3} pageSizeOptions={[10, 25]} onPageChange={onPageChange} onPageSizeChange={onPageSizeChange} />);
    const trigger = screen.getByRole("button", { name: /Rows per page/ });
    expect(trigger).toHaveClass("h-control-height-sm");
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    fireEvent.keyUp(trigger, { key: "ArrowDown" });
    fireEvent.click(within(screen.getByRole("listbox")).getByRole("option", { name: "Rows 25" }));
    expect(onPageSizeChange).toHaveBeenCalledWith(25);
    expect(onPageChange).toHaveBeenCalledWith(1);
    expect(screen.getByText("1–25 of 100 rows")).toBeInTheDocument();
  });

  it("replaces the range with selection and a clear action, including on one page", () => {
    const onClearSelection = vi.fn();
    render(<Pagination total={4} selectedCount={3} onClearSelection={onClearSelection} />);
    expect(screen.queryByText("1–4 of 4 rows")).not.toBeInTheDocument();
    expect(screen.getByText("3 selected")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Clear selection" }));
    expect(onClearSelection).toHaveBeenCalledOnce();
  });

  it("emits an atomic URL-state change for navigation and resizing", () => {
    const onPaginationChange = vi.fn();
    render(<Pagination total={100} page={3} pageSize={10} pageSizeOptions={[10, 25]} onPaginationChange={onPaginationChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(onPaginationChange).toHaveBeenCalledWith({ page: 4, pageSize: 10 });
    onPaginationChange.mockClear();
    const trigger = screen.getByRole("button", { name: /Rows per page/ });
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    fireEvent.keyUp(trigger, { key: "ArrowDown" });
    fireEvent.click(screen.getByRole("option", { name: "Rows 25" }));
    expect(onPaginationChange).toHaveBeenCalledOnce();
    expect(onPaginationChange).toHaveBeenCalledWith({ page: 1, pageSize: 25 });
  });

  it("keeps the size picker available on one page and labels truncated summaries", () => {
    render(<Pagination total={4} pageSize={25} pageSizeOptions={[2, 25]} />);
    expect(screen.getByRole("button", { name: /Rows per page/ })).toBeInTheDocument();
    expect(screen.getByText("1–4 of 4 rows")).toHaveAttribute("title", "1–4 of 4 rows");
  });

  it("hides one-page and empty pagination when nothing is selected", () => {
    const view = render(<Pagination total={4} />);
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
    view.rerender(<Pagination total={0} />);
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  });

  it("clamps out-of-range pages when the result count shrinks", () => {
    render(<Pagination total={34} page={99} />);
    expect(screen.getByText("31–34 of 34 rows")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
  });

  it("offers compact navigation without numbered or size controls", () => {
    render(<Pagination total={50} page={2} compact pageSizeOptions={[10, 25]} />);
    expect(screen.getByText("2 / 5")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Page \d+$/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Rows per page/ })).not.toBeInTheDocument();
    expect(screen.getByRole("navigation")).toHaveClass("flex-nowrap");
  });

  it("switches to compact controls by container width, independently of viewport", () => {
    const { container } = render(<Pagination total={50} page={2} />);
    expect(container.firstChild).toHaveClass("@container/pagination");
    expect(container.querySelector('[data-slot="pagination-pages"]')).toHaveClass("@max-xl/pagination:hidden");
    expect(screen.getByText("2 / 5")).toHaveClass("@xl/pagination:hidden");
  });

  it("documents the state handler needed for an interactive page-size playground", () => {
    const values = { total: 120, pageSize: 10, pageSizeOptions: true, compact: false };
    const code = paginationMeta.playgroundCode?.(values);
    expect(code).toContain("onPageSizeChange={setPageSize}");
    expect(code).toContain("pageSize={pageSize}");
    expect(code).toContain("pageSizeOptions={[10, 25, 50]}");
    render(paginationMeta.playground?.(values, vi.fn()));
    expect(screen.getByText("1–10 of 120 tasks")).toBeInTheDocument();
  });
});
