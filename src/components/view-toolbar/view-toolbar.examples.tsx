import { LayoutGrid, List, MoreHorizontal } from "lucide-react";
import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { FilterButton, FilterChips, type FilterValue } from "../filter-bar/filter-bar";
import { DEMO_FIELDS } from "../filter-bar/view-controls.demo";
import { SearchField } from "../search-field/search-field";
import { SegmentedControl } from "../segmented-control/segmented-control";
import { ViewToolbar } from "./view-toolbar";

const VIEWS = [
  { value: "board", label: "Board", icon: <LayoutGrid /> },
  { value: "list", label: "List", icon: <List /> },
] as const;

function ListToolbar({ withChips = false }: { withChips?: boolean }) {
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"board" | "list">("board");
  const [filters, setFilters] = useState<FilterValue>(
    withChips ? { status: { operator: "is", values: ["in-progress", "todo"] }, assignee: { operator: "is", values: ["Ana"] } } : {},
  );
  return (
    <ViewToolbar
      aria-label="Task filters"
      className="w-full"
      actions={
        <>
          <SegmentedControl aria-label="Task view" size="sm" hideLabelsBelow="sm" value={view} onChange={setView} options={VIEWS} />
          <Button variant="outline" size="icon-sm" aria-label="View options">
            <MoreHorizontal />
          </Button>
        </>
      }
    >
      <SearchField aria-label="Search tasks" placeholder="Search tasks…" value={query} onChange={setQuery} className="min-w-32 flex-1 basis-48 sm:max-w-sm" />
      <FilterButton fields={DEMO_FIELDS} value={filters} onChange={setFilters} />
      <FilterChips fields={DEMO_FIELDS} value={filters} onChange={setFilters} />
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
      "Search + Filter (+ active chips) on the left, SegmentedControl (hideLabelsBelow=\"sm\") and a ⋯ / display menu on the right.",
    ],
    whenNotToUse: [
      "Page actions like “New deal” — they belong in the top bar.",
      "Editor formatting rows or icon toolbars that need arrow-key navigation — use Toolbar.",
      "Repeating the item count — that's the count badge next to the title.",
    ],
    tokens: ["size-control-compact"],
    related: ["SegmentedControl", "FilterBar", "SearchField", "DisplayOptions", "Toolbar"],
  },
  [
    {
      name: "List page toolbar",
      description: "Resize the window: active filter chips wrap inside the start group; the view switch and ⋯ stay top-right and lose their labels below sm.",
      render: () => <ListToolbar withChips />,
      code: `<ViewToolbar
  aria-label="Deal filters"
  actions={<>
    <SegmentedControl aria-label="Deal view" size="sm" hideLabelsBelow="sm" value={view} onChange={setView} options={views} />
    <Button variant="outline" size="icon-sm" aria-label="View options"><MoreHorizontal /></Button>
  </>}
>
  <SearchField aria-label="Search deals" value={query} onChange={setQuery} className="min-w-32 flex-1 basis-48 sm:max-w-sm" />
  <FilterButton fields={fields} value={filters} onChange={setFilters} />
  <FilterChips fields={fields} value={filters} onChange={setFilters} />
</ViewToolbar>`,
    },
    {
      name: "Without filters applied",
      render: () => <ListToolbar />,
      code: `<ViewToolbar aria-label="Task filters" actions={<SegmentedControl aria-label="Task view" size="sm" hideLabelsBelow="sm" value={view} onChange={setView} options={views} />}>
  <SearchField aria-label="Search tasks" value={query} onChange={setQuery} />
  <FilterButton fields={fields} value={filters} onChange={setFilters} />
</ViewToolbar>`,
    },
  ],
);
