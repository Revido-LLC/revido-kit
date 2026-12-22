"use client";

import { Download, LayoutGrid, List } from "lucide-react";
import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { FilterButton, FilterChips, type FilterValue } from "../filter-bar/filter-bar";
import { DEMO_FIELDS } from "../filter-bar/view-controls.demo";
import { SearchField } from "../search-field/search-field";
import { DisplayOptions, type DisplayChoice, type DisplayValue } from "../display-options/display-options";
import { ViewToolbar } from "./view-toolbar";

const LAYOUTS: DisplayChoice[] = [
  { id: "board", label: "Board", leading: { kind: "icon", icon: <LayoutGrid /> } },
  { id: "list", label: "List", leading: { kind: "icon", icon: <List /> } },
];
const ORDERINGS = [{ id: "updated", label: "Updated" }, { id: "priority", label: "Priority" }];
const DISPLAY_DEFAULT: DisplayValue = { layout: "board", ordering: { field: "updated", direction: "desc" }, properties: [] };

function ListToolbar({ withChips = false, withExport = false }: { withChips?: boolean; withExport?: boolean }) {
  const [query, setQuery] = useState("");
  const [display, setDisplay] = useState<DisplayValue>(DISPLAY_DEFAULT);
  const [filters, setFilters] = useState<FilterValue>(
    withChips ? { status: { operator: "is", values: ["in-progress", "todo"] }, assignee: { operator: "is", values: ["Ana"] } } : {},
  );
  return (
    <ViewToolbar
      aria-label="Task filters"
      className={withExport ? "w-full sm:min-w-(--size-step-160)" : "w-full"}
      filters={<FilterChips fields={DEMO_FIELDS} value={filters} onChange={setFilters} />}
      display={
        <DisplayOptions layouts={LAYOUTS} orderings={ORDERINGS} value={display} defaultValue={DISPLAY_DEFAULT} onChange={setDisplay} />
      }
      actions={withExport ? <Button size="sm" variant="ghost"><Download /> Export</Button> : undefined}
    >
      <SearchField aria-label="Search tasks" placeholder="Search tasks…" value={query} onChange={setQuery} className="min-w-(--size-step-32) flex-1 basis-48 sm:max-w-sm" />
      <FilterButton fields={DEMO_FIELDS} value={filters} onChange={setFilters} />
    </ViewToolbar>
  );
}

function CompactToolbar() {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<FilterValue>({});
  const [display, setDisplay] = useState<DisplayValue>(DISPLAY_DEFAULT);
  return (
    <ViewToolbar aria-label="Task filters" className="w-full flex-nowrap"
      display={<DisplayOptions layouts={LAYOUTS} orderings={ORDERINGS} value={display} defaultValue={DISPLAY_DEFAULT} onChange={setDisplay} />}>
      <SearchField aria-label="Search tasks" placeholder="Search" size="compact" value={query} onChange={setQuery} className="min-w-0 flex-1 basis-0" />
      <FilterButton fields={DEMO_FIELDS} value={filters} onChange={setFilters} />
    </ViewToolbar>
  );
}

export const { meta, examples } = defineExamples(
  {
    preview: () => <CompactToolbar />,
    component: "ViewToolbar",
    keyboard: ["Tab moves through the supplied search, filter, display and action controls. Each child retains its own Enter, Space and arrow-key behaviour."],
    category: "layout",
    status: "stable",
    description: "The single row under a list page's title bar: search, Filter and Display together on the left; optional trailing extras on the right.",
    whenToUse: [
      "Every list or board page — the view switch then sits in the same place everywhere.",
      "Search, Filter and one DisplayOptions (layout, grouping, ordering) as one cluster on the left, with active chips on their own line below.",
      "A toolbar-level extra such as Export goes in `actions` and stays on the end edge.",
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
      description: "Resize the window: active filter chips get their own full-width line; Filter and Display stay side by side on the start (Display is icon only below sm).",
      render: () => <ListToolbar withChips />,
      code: `<ViewToolbar
  aria-label="Deal filters"
  filters={<FilterChips fields={fields} value={filters} onChange={setFilters} />}
  display={<DisplayOptions layouts={layouts} orderings={orderings} value={display} defaultValue={defaults} onChange={setDisplay} />}
>
  <SearchField aria-label="Search deals" value={query} onChange={setQuery} className="min-w-(--size-step-32) flex-1 basis-48 sm:max-w-sm" />
  <FilterButton fields={fields} value={filters} onChange={setFilters} />
</ViewToolbar>`,
    },
    {
      name: "Without filters applied",
      description: "Shows without filters applied with ViewToolbar. Use it for every list or board page — the view switch then sits in the same place everywhere.",
      render: () => <ListToolbar />,
      code: `<ViewToolbar aria-label="Task filters" display={<DisplayOptions layouts={layouts} value={display} defaultValue={defaults} onChange={setDisplay} />}>
  <SearchField aria-label="Search tasks" value={query} onChange={setQuery} />
  <FilterButton fields={fields} value={filters} onChange={setFilters} />
</ViewToolbar>`,
    },
    {
      name: "With a trailing extra",
      description: "`actions` is for toolbar-level extras (Export, Refresh) — they stay on the end while Filter and Display stay together on the left.",
      render: () => <ListToolbar withExport />,
      code: `<ViewToolbar
  aria-label="Task filters"
  display={<DisplayOptions layouts={layouts} value={display} defaultValue={defaults} onChange={setDisplay} />}
  actions={<Button size="sm" variant="ghost"><Download /> Export</Button>}
>
  <SearchField aria-label="Search tasks" value={query} onChange={setQuery} />
  <FilterButton fields={fields} value={filters} onChange={setFilters} />
</ViewToolbar>`,
    },

    {
      name: "Search only",
      description: "Start with a search field and add filters or display options once the list needs them.",
      render: () => (
        <ViewToolbar aria-label="Invoice list controls">
          <SearchField aria-label="Search invoices" placeholder="Search invoices" />
        </ViewToolbar>
      ),
      code: `<ViewToolbar aria-label="Invoice list controls">
  <SearchField aria-label="Search invoices" placeholder="Search invoices" />
</ViewToolbar>`,
    },
  ],
);
