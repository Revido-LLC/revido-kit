import { LayoutGrid, List } from "lucide-react";
import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { FilterButton, FilterChips, type FilterValue } from "../filter-bar/filter-bar";
import { DEMO_FIELDS } from "../filter-bar/view-controls.demo";
import { SearchField } from "../search-field/search-field";
import { DisplayOptions, type DisplayValue } from "../display-options/display-options";
import { ViewToolbar } from "./view-toolbar";

const LAYOUTS = [
  { id: "board", label: "Board", icon: <LayoutGrid /> },
  { id: "list", label: "List", icon: <List /> },
];
const ORDERINGS = [{ id: "updated", label: "Updated" }, { id: "priority", label: "Priority" }];
const DISPLAY_DEFAULT: DisplayValue = { layout: "board", ordering: { field: "updated", direction: "desc" }, properties: [] };

function ListToolbar({ withChips = false }: { withChips?: boolean }) {
  const [query, setQuery] = useState("");
  const [display, setDisplay] = useState<DisplayValue>(DISPLAY_DEFAULT);
  const [filters, setFilters] = useState<FilterValue>(
    withChips ? { status: { operator: "is", values: ["in-progress", "todo"] }, assignee: { operator: "is", values: ["Ana"] } } : {},
  );
  return (
    <ViewToolbar
      aria-label="Task filters"
      className="w-full"
      filters={<FilterChips fields={DEMO_FIELDS} value={filters} onChange={setFilters} />}
      actions={
        <DisplayOptions layouts={LAYOUTS} orderings={ORDERINGS} value={display} defaultValue={DISPLAY_DEFAULT} onChange={setDisplay} />
      }
    >
      <SearchField aria-label="Search tasks" placeholder="Search tasks…" value={query} onChange={setQuery} className="min-w-32 flex-1 basis-48 sm:max-w-sm" />
      <FilterButton fields={DEMO_FIELDS} value={filters} onChange={setFilters} />
    </ViewToolbar>
  );
}

export const { meta, examples } = defineExamples(
  {
    component: "ViewToolbar",
    category: "layout",
    status: "stable",
    description: "The single row under a list page's title bar: search and filters left, view switch and display options right.",
    whenToUse: [
      "Every list or board page — the view switch then sits in the same place everywhere.",
      "Search + Filter (+ active chips) on the left, one DisplayOptions (layout, grouping, ordering) on the right.",
    ],
    whenNotToUse: [
      "Page actions like “New deal” — they belong in the top bar.",
      "Editor formatting rows or icon toolbars that need arrow-key navigation — use Toolbar.",
      "Repeating the item count — that's the count badge next to the title.",
    ],
    tokens: ["size-control-compact"],
    related: ["DisplayOptions", "FilterBar", "SearchField", "Toolbar"],
  },
  [
    {
      name: "List page toolbar",
      description: "Resize the window: active filter chips get their own full-width line; Display stays top-right (icon only below sm).",
      render: () => <ListToolbar withChips />,
      code: `<ViewToolbar
  aria-label="Deal filters"
  filters={<FilterChips fields={fields} value={filters} onChange={setFilters} />}
  actions={<DisplayOptions layouts={layouts} orderings={orderings} value={display} defaultValue={defaults} onChange={setDisplay} />}
>
  <SearchField aria-label="Search deals" value={query} onChange={setQuery} className="min-w-32 flex-1 basis-48 sm:max-w-sm" />
  <FilterButton fields={fields} value={filters} onChange={setFilters} />
</ViewToolbar>`,
    },
    {
      name: "Without filters applied",
      render: () => <ListToolbar />,
      code: `<ViewToolbar aria-label="Task filters" actions={<DisplayOptions layouts={layouts} value={display} defaultValue={defaults} onChange={setDisplay} />}>
  <SearchField aria-label="Search tasks" value={query} onChange={setQuery} />
  <FilterButton fields={fields} value={filters} onChange={setFilters} />
</ViewToolbar>`,
    },
  ],
);
