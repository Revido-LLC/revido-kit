"use client";

import { FilterChips } from "./filter-bar";
import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { FilterBar, FilterButton, type FilterValue } from "./filter-bar";
import { DEMO_FIELDS, ViewControlsDemo } from "./view-controls.demo";

function InlineBar({ initial = {} }: { initial?: FilterValue }) {
  const [value, setValue] = useState<FilterValue>(initial);
  return <FilterBar fields={DEMO_FIELDS} value={value} onChange={setValue} />;
}

function FilterPreview() {
  const [value, setValue] = useState<FilterValue>({});
  return <FilterButton fields={DEMO_FIELDS} value={value} onChange={setValue} />;
}

const ACTIVE: FilterValue = {
  status: { values: ["in-progress", "todo"] },
  assignee: { values: ["Cleo"], operator: "is-not" },
};

export const { meta, examples } = defineExamples(
  {
    preview: () => <FilterPreview />,
    component: "FilterBar",
    category: "navigation",
    status: "stable",
    description: "Linear-style filtering: Filter → field → values; active filters become editable chips with is / is not and Clear filters.",
    whenToUse: [
      "Narrowing a list or board by properties (status, assignee, priority…).",
      "In a view toolbar: FilterButton in the bar, FilterChips on the row below.",
    ],
    whenNotToUse: [
      "Free-text search — use SearchField.",
      "A single on/off condition — use a Switch or segmented Tabs.",
      "Ordering or layout — use SortMenu and DisplayOptions.",
    ],
    keyboard: [
      "Enter / Space on Filter — open the field list (type to search fields and values)",
      "Arrow keys + Enter — choose a field, then toggle values",
      "Backspace in an empty search — back to fields",
      "Escape — close",
    ],
    tokens: ["primary-subtle", "primary-text", "background-raised", "border", "radius-control"],
    related: ["SortMenu", "DisplayOptions", "Toolbar", "Command"],
    subcomponents: ["FilterButton", "FilterChips", "isFilterActive"],
    controls: { withFilters: { type: "boolean", default: true, description: "Start with active filters" } },
    playground: ({ withFilters }) => <InlineBar key={String(withFilters)} initial={withFilters ? ACTIVE : {}} />,
    playgroundCode: () => `const [filters, setFilters] = useState<FilterValue>({});

<FilterBar fields={fields} value={filters} onChange={setFilters} />`,
  },
  [
    {
      name: "View toolbar (filter · sort · display · reset)",
      description:
        "The full pattern on live data. Applied filters show as chips under the bar; a changed sort or display turns its button cobalt; Reset view appears once anything differs from the defaults.",
      render: () => <ViewControlsDemo initialFilters={ACTIVE} />,
      code: `<Toolbar aria-label="View controls">
  <FilterButton fields={fields} value={filters} onChange={setFilters} />
  <SortMenu options={sorts} value={sort} defaultValue={DEFAULT_SORT} onChange={setSort} />
  <ToolbarSeparator />
  <DisplayOptions … value={display} defaultValue={DEFAULT_DISPLAY} onChange={setDisplay} />
</Toolbar>
{modified ? <Button variant="ghost" size="xs" onPress={resetView}><RotateCcw /> Reset view</Button> : null}
<FilterChips fields={fields} value={filters} onChange={setFilters} />`,
    },
    {
      name: "Nothing applied",
      description: "Plain outlined buttons and no chip row: the default view.",
      render: () => <ViewControlsDemo />,
      code: `<FilterButton fields={fields} value={{}} onChange={setFilters} />`,
    },
    {
      name: "Inline bar",
      description: "FilterBar = trigger + chips on one wrapping row, for compact headers.",
      render: () => <InlineBar initial={ACTIVE} />,
      code: `<FilterBar fields={fields} value={filters} onChange={setFilters} />`,
    },

    { name: "Literal anatomy 1", description: "Static component anatomy; bind events in the consuming app.", render: () => (<FilterBar fields={[{ id: "status", label: "Status", options: [{ value: "open", label: "Open" }] }]} value={{}} onChange={() => {}} />), code: "<FilterBar fields={[{ id: \"status\", label: \"Status\", options: [{ value: \"open\", label: \"Open\" }] }]} value={{}} />" },
    { name: "Literal anatomy 2", description: "Static component anatomy; bind events in the consuming app.", render: () => (<FilterButton fields={[{ id: "status", label: "Status", options: [{ value: "open", label: "Open" }] }]} value={{}} onChange={() => {}} />), code: "<FilterButton fields={[{ id: \"status\", label: \"Status\", options: [{ value: \"open\", label: \"Open\" }] }]} value={{}} />" },
    { name: "Literal anatomy 3", description: "Static component anatomy; bind events in the consuming app.", render: () => (<FilterChips fields={[{ id: "status", label: "Status", options: [{ value: "open", label: "Open" }] }]} value={{}} onChange={() => {}} />), code: "<FilterChips fields={[{ id: \"status\", label: \"Status\", options: [{ value: \"open\", label: \"Open\" }] }]} value={{}} />" },
  ],
);
