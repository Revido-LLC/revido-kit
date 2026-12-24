"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { FilterBar, FilterButton, FilterChips, type FilterField, type FilterValue } from "./filter-bar";
import { DEMO_FIELDS, ViewControlsDemo } from "./view-controls.demo";

function InlineBar({ initial = {}, isDisabled = false }: { initial?: FilterValue; isDisabled?: boolean }) {
  const [value, setValue] = useState<FilterValue>(initial);
  return <FilterBar fields={DEMO_FIELDS} value={value} onChange={setValue} isDisabled={isDisabled} />;
}

function FilterPreview() {
  const [value, setValue] = useState<FilterValue>({});
  return <FilterButton fields={DEMO_FIELDS} value={value} onChange={setValue} />;
}

const ACTIVE: FilterValue = {
  status: { values: ["in-progress", "todo"] },
  assignee: { values: ["Cleo"], operator: "is-not" },
};

const TASK_FIELDS: FilterField[] = [{ id: "status", label: "Status", options: [{ value: "open", label: "Open" }, { value: "done", label: "Done" }] }];

/* Every anatomy sample owns its state so the docs preview really filters and removes. */
function TaskFilterBar() {
  const [value, setValue] = useState<FilterValue>({ status: { values: ["open"] } });
  return <FilterBar fields={TASK_FIELDS} value={value} onChange={setValue} />;
}

function TaskFilterButton() {
  const [value, setValue] = useState<FilterValue>({});
  return <FilterButton fields={TASK_FIELDS} value={value} onChange={setValue} />;
}

function TaskFilterChips() {
  const [value, setValue] = useState<FilterValue>({ status: { values: ["open"] } });
  return <FilterChips fields={TASK_FIELDS} value={value} onChange={setValue} />;
}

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
    controls: {
      withFilters: { type: "boolean", default: true, description: "Start with active filters" },
      isDisabled: { type: "boolean", default: false, description: "A request is pending; all controls are disabled" },
    },
    playground: ({ withFilters, isDisabled }) => <InlineBar key={String(withFilters)} initial={withFilters ? ACTIVE : {}} isDisabled={isDisabled} />,
    playgroundCode: () => `const [filters, setFilters] = useState<FilterValue>({});

<FilterBar fields={fields} value={filters} onChange={setFilters} isDisabled={query.isPending} />`,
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
  <DisplayOptions layouts={layouts} orderings={orderings} value={display} defaultValue={DEFAULT_DISPLAY} onChange={setDisplay} />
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
      description: "Trigger + chips on one wrapping row. The second bar is disabled while a request is pending; open pickers and free-value controls receive the same disabled state.",
      render: () => <div className="flex w-full flex-col gap-4"><InlineBar initial={ACTIVE} /><InlineBar initial={ACTIVE} isDisabled /></div>,
      code: `<FilterBar fields={fields} value={filters} onChange={setFilters} isDisabled={query.isPending} />\n// Custom field: renderValueControl: ({ value, onValueChange, isDisabled }) => <DatePicker ... isDisabled={isDisabled} />`,
    },

    {
      name: "Filter tasks by status",
      description: "Use FilterBar when the button and its applied filters belong on one line.",
      render: () => <TaskFilterBar />,
      code: `<FilterBar
  fields={[
    { id: "status", label: "Status", options: [{ value: "open", label: "Open" }, { value: "done", label: "Done" }] },
  ]}
  value={{ status: { values: ["open"] } }}
  onChange={setFilters}
/>`,
    },
    {
      name: "Filter button for a toolbar",
      description: "Place FilterButton in a crowded toolbar and show the applied filters somewhere else.",
      render: () => <TaskFilterButton />,
      code: `<FilterButton
  fields={[
    { id: "status", label: "Status", options: [{ value: "open", label: "Open" }, { value: "done", label: "Done" }] },
  ]}
  value={{}}
  onChange={setFilters}
/>`,
    },
    {
      name: "Applied filters as chips",
      description: "Render FilterChips under a toolbar so people can change or remove each applied filter.",
      render: () => <TaskFilterChips />,
      code: `<FilterChips
  fields={[
    { id: "status", label: "Status", options: [{ value: "open", label: "Open" }, { value: "done", label: "Done" }] },
  ]}
  value={{ status: { values: ["open"] } }}
  onChange={setFilters}
/>`,
    },
  ],
);
