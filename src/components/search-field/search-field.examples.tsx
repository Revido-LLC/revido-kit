"use client";

import { ExampleMatrix } from "../../lib/example-matrix";
import { defineExamples } from "../../lib/examples";
import { SearchField } from "./search-field";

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
      <SearchField className="w-(--size-step-72)" aria-label="Search" size={size as (typeof SIZES)[number]} placeholder={placeholder} />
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
      name: "With label",
      description: "Shows with label with SearchField. Use it for filtering a list or table in place.",
      render: () => <SearchField className="w-(--size-step-72)" label="Find a client" description="Name, email or KvK number." />,
      code: `<SearchField label="Find a client" description="Name, email or KvK number." />`,
    },
  ],
);
