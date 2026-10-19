"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { Pagination } from "./pagination";

function PaginationDemo({ total, pageSize: initialSize, pageSizeOptions, compact = false }: { total: number; pageSize: number; pageSizeOptions: boolean; compact?: boolean }) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialSize);
  return <Pagination total={total} itemLabel="tasks" page={page} onPageChange={setPage} pageSize={pageSize} onPageSizeChange={setPageSize} pageSizeOptions={pageSizeOptions ? [10, 25, 50] : undefined} compact={compact} />;
}

export const { meta, examples } = defineExamples(
  {
    preview: () => <Pagination total={30} compact itemLabel="tasks" />,
    component: "Pagination",
    category: "navigation",
    status: "stable",
    description: "A shared table and list footer with a range, page numbers and container-aware compact navigation.",
    whenToUse: ["Finite result sets in tables and lists.", "Server pagination with a known total."],
    whenNotToUse: ["Infinite scrolling without a known total."],
    keyboard: ["Tab — focus page controls", "Enter / Space — change pages", "Arrow keys — choose rows per page in the Select"],
    tokens: ["background-active", "foreground-tertiary", "radius-pill", "size-control-compact"],
    related: ["DataTable", "Select", "Button"],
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
      render: () => <PaginationDemo total={120} pageSize={10} pageSizeOptions />,
      code: '<Pagination total={120} page={page} onPageChange={setPage} pageSize={pageSize} onPageSizeChange={setPageSize} pageSizeOptions={[10, 25, 50]} itemLabel="tasks" />',
    },
    {
      name: "Compact",
      render: () => <Pagination total={50} defaultPage={2} compact itemLabel="tasks" />,
      code: '<Pagination total={50} defaultPage={2} compact itemLabel="tasks" />',
    },
    {
      name: "Selection",
      render: () => <SelectionDemo />,
      code: '<Pagination total={50} selectedCount={selected.length} onClearSelection={() => setSelected([])} />',
    },
  ],
);

function SelectionDemo() {
  const [selectedCount, setSelectedCount] = useState(3);
  return <Pagination total={50} selectedCount={selectedCount} onClearSelection={() => setSelectedCount(0)} />;
}
