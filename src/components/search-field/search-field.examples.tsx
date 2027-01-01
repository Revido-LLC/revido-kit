"use client";

import { ExampleMatrix } from "../../lib/example-matrix";
import { defineExamples } from "../../lib/examples";
import { useState } from "react";
import { FilterButton, type FilterValue } from "../filter-bar/filter-bar";
import { DEMO_FIELDS } from "../filter-bar/view-controls.demo";
import { SegmentedControl } from "../segmented-control/segmented-control";
import { Select } from "../select/select";
import { SearchField } from "./search-field";

const TOOLBAR_SCOPES = [{ id: "open", label: "All open orders" }, { id: "late", label: "Late orders" }];
const TOOLBAR_TABS = [{ value: "all", label: "All" }, { value: "mine", label: "Mine" }] as const;

function MatchedToolbar() {
  const [tab, setTab] = useState<"all" | "mine">("all");
  const [filters, setFilters] = useState<FilterValue>({});
  return (
    <div role="toolbar" aria-label="Orders toolbar" className="flex flex-wrap items-center gap-2">
      <Select shape="button" aria-label="Order scope" className="w-(--size-step-56)" items={TOOLBAR_SCOPES} defaultSelectedKey="open" />
      <SegmentedControl aria-label="Owner" value={tab} onChange={setTab} options={TOOLBAR_TABS} />
      <SearchField shape="button" aria-label="Search orders" placeholder="Search orders" className="w-(--size-step-56)" />
      <FilterButton size="md" fields={DEMO_FIELDS} value={filters} onChange={setFilters} />
    </div>
  );
}

const SIZES = ["md", "compact"] as const;

export const { meta, examples } = defineExamples(
  {
    preview: () => <SearchField className="w-full" aria-label="Search tasks" placeholder="Search tasks" size="compact" defaultValue="invoice" />,
    component: "SearchField",
    category: "forms",
    status: "stable",
    description: "Search input with a leading magnifier and a clear button; Escape clears, Enter submits.",
    whenToUse: ["Filtering a list or table in place.", "Searching within a module."],
    whenNotToUse: ["Picking one record from a set — use ComboBox.", "Global search — use the ⌘K command menu."],
    keyboard: ["Escape — clear", "Enter — submit"],
    tokens: ["background-raised", "input", "foreground-tertiary", "ring", "radius-control", "size-control"],
    related: ["ComboBox", "Input"],
    controls: {
      size: { type: "select", options: SIZES, default: "md" },
      placeholder: { type: "text", default: "Search tasks" },
    },
    playground: ({ size, placeholder }) => (
      <SearchField className="w-(--size-step-72) max-w-full" aria-label="Search" size={size as (typeof SIZES)[number]} placeholder={placeholder} />
    ),
  },
  [
    {
      name: "Toolbar filter",
      description: "Shows toolbar filter with SearchField. Use it for filtering a list or table in place.",
      render: () => <SearchField className="w-(--size-step-64)" aria-label="Search tasks" placeholder="Search tasks" defaultValue="invoice" />,
      code: `<SearchField aria-label="Search tasks" placeholder="Search tasks" value={query} onChange={setQuery} />`,
    },
    {
      name: "Sizes",
      description: "Shows sizes with SearchField. Use it for filtering a list or table in place.",
      render: () => (
        <ExampleMatrix label="SearchField sizes" rows={SIZES} columns={["Search"] as const}
          renderCell={(size) => <SearchField className="w-(--size-step-64)" aria-label={`Search ${size}`} size={size} />} />
      ),
      code: `<SearchField aria-label="Search" size="compact" />`,
    },
    {
      name: "Toolbar with matching corners",
      description: "Set shape=\"button\" on fields that sit beside SegmentedControl, FilterButton and Buttons, so every control in the toolbar shares the theme's button radius and one height (fields and FilterButton at md, SegmentedControl sm; both 32px). Forms keep the default control radius.",
      render: () => <MatchedToolbar />,
      code: `<div role="toolbar" aria-label="Orders toolbar" className="flex items-center gap-2">
  <Select shape="button" aria-label="Order scope" items={scopes} defaultSelectedKey="open" />
  <SegmentedControl aria-label="Owner" value={tab} onChange={setTab} options={tabs} />
  <SearchField shape="button" aria-label="Search orders" />
  <FilterButton size="md" fields={fields} value={filters} onChange={setFilters} />
</div>`,
    },
    {
      name: "With label",
      description: "Shows with label with SearchField. Use it for filtering a list or table in place.",
      render: () => <SearchField className="w-(--size-step-72) max-w-full" label="Find a client" description="Name, email or KvK number." />,
      code: `<SearchField label="Find a client" description="Name, email or KvK number." />`,
    },
  ],
);
