"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { Pagination } from "./pagination";
import { CursorPagination } from "./cursor-pagination";

function PaginationDemo({ total, pageSize: initialSize, pageSizeOptions, compact = false }: { total: number; pageSize: number; pageSizeOptions: boolean; compact?: boolean }) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialSize);
  return <div className="w-(--size-step-144) max-w-full"><Pagination total={total} itemLabel="tasks" page={page} onPageChange={setPage} pageSize={pageSize} onPageSizeChange={setPageSize} pageSizeOptions={pageSizeOptions ? [10, 25, 50] : undefined} compact={compact} /></div>;
}

export const { meta, examples } = defineExamples(
  {
    preview: () => <div className="w-(--size-step-72) max-w-full"><Pagination total={30} compact itemLabel="tasks" /></div>,
    component: "Pagination",
    samples: {
      CursorPagination: `<CursorPagination hasPrevious hasNext summary="21–40 of 96" onPrevious={() => toast("Previous page")} onNext={() => toast("Next page")} />`,
    },
    category: "navigation",
    status: "stable",
    description: "A shared table and list footer with a range, page numbers and container-aware compact navigation.",
    whenToUse: ["Finite result sets in tables and lists.", "Server pagination with a known total."],
    whenNotToUse: ["Infinite scrolling without a known total."],
    keyboard: ["Tab — focus page controls", "Enter / Space — change pages", "Arrow keys — choose rows per page in the Select"],
    tokens: ["background-active", "foreground-tertiary", "radius-button", "size-control-compact"],
    related: ["DataTable", "Select", "Button"],
    subcomponents: ["CursorPagination"],
    controls: {
      total: { type: "number", default: 120, min: 0, max: 500, step: 10 },
      pageSize: { type: "number", default: 10, min: 1, max: 50, step: 1 },
      pageSizeOptions: { type: "boolean", default: true },
      compact: { type: "boolean", default: false },
    },
    playground: (values) => <PaginationDemo key={`${values.total}-${values.pageSize}-${values.pageSizeOptions}-${values.compact}`} {...values} />,
    playgroundCode: ({ total, pageSize, pageSizeOptions, compact }) => `const [pageSize, setPageSize] = useState(${pageSize});
<Pagination total={${total}} pageSize={pageSize} onPageSizeChange={setPageSize} itemLabel="tasks"${pageSizeOptions ? ' pageSizeOptions={[10, 25, 50]}' : ''}${compact ? ' compact' : ''} />`,
  },
  [
    {
      name: "Numbered pages",
      description: "Shows numbered pages with Pagination. Use it for finite result sets in tables and lists.",
      render: () => <PaginationDemo total={120} pageSize={10} pageSizeOptions />,
      code: '<Pagination total={120} page={page} onPageChange={setPage} pageSize={pageSize} onPageSizeChange={setPageSize} pageSizeOptions={[10, 25, 50]} itemLabel="tasks" />',
    },
    {
      name: "Compact",
      description: "Shows compact with Pagination. Use it for finite result sets in tables and lists.",
      render: () => <div className="w-(--size-step-144) max-w-full"><Pagination total={50} defaultPage={2} compact itemLabel="tasks" /></div>,
      code: '<Pagination total={50} defaultPage={2} compact itemLabel="tasks" />',
    },
    {
      name: "Selection",
      description: "Shows selection with Pagination. Use it for finite result sets in tables and lists.",
      render: () => <SelectionDemo />,
      code: '<Pagination total={50} selectedCount={selected.length} onClearSelection={() => setSelected([])} />',
    },
    {
      name: "One URL update",
      description: "Use the atomic callback when page and pageSize share URL state; preserve other query parameters.",
      render: () => <AtomicPaginationDemo />,
      code: `<Pagination total={total} page={page} pageSize={pageSize} pageSizeOptions={[10, 25, 50]}
  onPaginationChange={(next) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", String(next.page));
    params.set("pageSize", String(next.pageSize));
    replaceUrl(params.toString());
  }} />`,
    },
    {
      name: "Cursor windows",
      description: "Only the application knows cursor availability; no page count is inferred. Pending disables both controls.",
      render: () => <div className="flex w-(--size-step-144) max-w-full flex-col gap-4"><CursorPagination hasPrevious={false} hasNext onPrevious={() => {}} onNext={() => {}} summary="20 gaps in this window" /><CursorPagination hasPrevious hasNext isPending onPrevious={() => {}} onNext={() => {}} summary="Loading the next window…" /></div>,
      code: '<CursorPagination hasPrevious={history.length > 0} hasNext={result.hasMore} onPrevious={loadPrevious} onNext={loadNext} isPending={pending} summary={`${rows.length} gaps in this window`} previousLabel="Previous gaps" nextLabel="Next gaps" />',
    },
  ],
);

function SelectionDemo() {
  const [selectedCount, setSelectedCount] = useState(3);
  return <div className="w-(--size-step-144) max-w-full"><Pagination total={50} selectedCount={selectedCount} onClearSelection={() => setSelectedCount(0)} /></div>;
}

function AtomicPaginationDemo() {
  const [pagination, setPagination] = useState({ page: 3, pageSize: 10 });
  return <div className="w-(--size-step-144) max-w-full"><Pagination total={100} {...pagination} onPaginationChange={setPagination} pageSizeOptions={[10, 25, 50]} /></div>;
}
