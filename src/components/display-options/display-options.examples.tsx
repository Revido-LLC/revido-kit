import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { ViewControlsDemo } from "../filter-bar/view-controls.demo";
import { DisplayOptions, type DisplayValue } from "./display-options";

const GROUPS = [{ id: "status", label: "Status" }, { id: "assignee", label: "Assignee" }];
const PROPERTIES = [{ id: "priority", label: "Priority" }, { id: "assignee", label: "Assignee" }, { id: "points", label: "Story points" }];
const DEFAULT: DisplayValue = { groupBy: "status", properties: ["priority", "assignee", "points"] };

function Demo({ initial = DEFAULT }: { initial?: DisplayValue }) {
  const [value, setValue] = useState(initial);
  return <DisplayOptions groupOptions={GROUPS} properties={PROPERTIES} value={value} defaultValue={DEFAULT} onChange={setValue} />;
}

export const { meta, examples } = defineExamples(
  {
    component: "DisplayOptions",
    category: "navigation",
    status: "beta",
    description: "How a list looks: grouping, empty groups and visible row properties; a dot marks a customised view.",
    whenToUse: ["The Display control at the end of a view toolbar (lists, boards)."],
    whenNotToUse: ["Ordering — use SortMenu.", "Filtering — use FilterBar.", "App-wide preferences — put them in settings."],
    keyboard: ["Enter / Space — open", "Tab — move through grouping, switches and property pills", "Escape — close"],
    tokens: ["primary-subtle", "primary-text", "secondary", "border"],
    related: ["SortMenu", "FilterBar", "Toolbar"],
    controls: { custom: { type: "boolean", default: false, description: "Start customised" } },
    playground: ({ custom }) => (
      <Demo key={String(custom)} initial={custom ? { groupBy: "assignee", properties: ["priority"] } : DEFAULT} />
    ),
    playgroundCode: () => `<DisplayOptions
  groupOptions={[{ id: "status", label: "Status" }, …]}
  properties={[{ id: "priority", label: "Priority" }, …]}
  value={display}
  defaultValue={DEFAULT_DISPLAY}
  onChange={setDisplay}
/>`,
  },
  [
    {
      name: "Default vs customised",
      description: "The dot and cobalt tint say the view no longer matches its defaults.",
      render: () => (
        <div className="flex items-center gap-3">
          <Demo />
          <Demo initial={{ groupBy: "assignee", properties: ["priority"] }} />
        </div>
      ),
      code: `<DisplayOptions … value={display} defaultValue={DEFAULT_DISPLAY} onChange={setDisplay} />`,
    },
    {
      name: "In the view toolbar",
      description: "Group by assignee, hide properties, show empty groups — the list follows.",
      render: () => <ViewControlsDemo initialDisplay={{ groupBy: "assignee", properties: ["priority", "points"] }} />,
      code: `<DisplayOptions groupOptions={groups} properties={properties} value={display} defaultValue={DEFAULT_DISPLAY} onChange={setDisplay} />`,
    },
  ],
);
