"use client";

import { useState } from "react";
import { ExampleMatrix } from "../../lib/example-matrix";
import { defineExamples } from "../../lib/examples";
import { ViewControlsDemo } from "../filter-bar/view-controls.demo";
import { SortMenu, type SortValue } from "./sort-menu";

const OPTIONS = [
  { id: "updated", label: "Updated", directionLabels: ["Oldest first", "Newest first"] as [string, string] },
  { id: "priority", label: "Priority", directionLabels: ["Lowest first", "Highest first"] as [string, string] },
  { id: "points", label: "Story points" },
];
const DEFAULT: SortValue = { field: "updated", direction: "desc" };

function Demo({ initial = DEFAULT }: { initial?: SortValue }) {
  const [value, setValue] = useState(initial);
  return <SortMenu options={OPTIONS} value={value} defaultValue={DEFAULT} onChange={setValue} />;
}

function ClientSort() {
  const [value, setValue] = useState<SortValue>({ field: "name", direction: "asc" });
  return <SortMenu options={[{ id: "name", label: "Name" }, { id: "revenue", label: "Revenue" }]} value={value} defaultValue={{ field: "name", direction: "asc" }} onChange={setValue} />;
}

export const { meta, examples } = defineExamples(
  {
    preview: () => <Demo />,
    component: "SortMenu",
    category: "navigation",
    status: "beta",
    description: "Order a list by a field and direction; the button shows the applied sort and offers Reset to default.",
    whenToUse: ["Ordering lists and boards from a view toolbar, next to FilterButton."],
    whenNotToUse: ["List pages with a Display control — ordering lives in DisplayOptions (one control for layout, grouping and ordering).", "Column-header sorting in a data table — the table owns it."],
    keyboard: ["Enter / Space — open", "Arrow keys + Enter — choose field or direction", "Escape — close"],
    tokens: ["primary-subtle", "primary-text"],
    related: ["FilterBar", "DisplayOptions", "Toolbar"],
    controls: { custom: { type: "boolean", default: false, description: "Start with a non-default sort" } },
    playground: ({ custom }) => <Demo key={String(custom)} initial={custom ? { field: "priority", direction: "desc" } : DEFAULT} />,
    playgroundCode: () => `<SortMenu
  options={[{ id: "updated", label: "Updated", directionLabels: ["Oldest first", "Newest first"] }, …]}
  value={sort}
  defaultValue={{ field: "updated", direction: "desc" }}
  onChange={setSort}
/>`,
  },
  [
    {
      name: "Default vs applied",
      description: "A quiet “Sort” on the default order; “Priority ↓” in cobalt once changed.",
      render: () => (
        <ExampleMatrix label="SortMenu states" rows={["Default", "Applied"] as const} columns={["Sort"] as const}
          renderCell={(state) => <Demo initial={state === "Applied" ? { field: "priority", direction: "desc" } : DEFAULT} />} />
      ),
      code: `<SortMenu options={options} value={sort} defaultValue={DEFAULT_SORT} onChange={setSort} />`,
    },
    {
      name: "In the view toolbar",
      description: "Change the order and watch the list and the button follow.",
      render: () => <ViewControlsDemo initialSort={{ field: "priority", direction: "desc" }} />,
      code: `<Toolbar aria-label="View controls">
  <FilterButton fields={fields} value={filters} onChange={setFilters} />
  <SortMenu options={sorts} value={sort} defaultValue={DEFAULT_SORT} onChange={setSort} />
</Toolbar>`,
    },

    {
      name: "Sort clients",
      description: "List only the fields people sort by, and pass the starting order as defaultValue so they can return to it.",
      render: () => <ClientSort />,
      code: `<SortMenu
  options={[
    { id: "name", label: "Name" },
    { id: "revenue", label: "Revenue" },
  ]}
  value={{ field: "name", direction: "asc" }}
  defaultValue={{ field: "name", direction: "asc" }}
  onChange={setSort}
/>`,
    },
  ],
);
