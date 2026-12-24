"use client";

import { LayoutGrid, List } from "lucide-react";
import { useState } from "react";
import { KitProvider } from "../../providers/kit-provider";
import { defineExamples } from "../../lib/examples";
import { ExampleMatrix } from "../../lib/example-matrix";
import { ViewControlsDemo } from "../filter-bar/view-controls.demo";
import { DisplayOptions, type DisplayValue } from "./display-options";

const GROUPS = [{ id: "status", label: "Status" }, { id: "assignee", label: "Assignee" }];
const PROPERTIES = [{ id: "priority", label: "Priority" }, { id: "assignee", label: "Assignee" }, { id: "points", label: "Story points" }];
const DEFAULT: DisplayValue = { groupBy: "status", properties: ["priority", "assignee", "points"] };

function Demo({ initial = DEFAULT }: { initial?: DisplayValue }) {
  const [value, setValue] = useState(initial);
  return <DisplayOptions groupOptions={GROUPS} properties={PROPERTIES} value={value} defaultValue={DEFAULT} onChange={setValue} />;
}

const FULL_DEFAULT: DisplayValue = {
  layout: "board",
  groupBy: "status",
  ordering: { field: "updated", direction: "desc" },
  properties: ["priority", "assignee"],
  options: [],
};

function DutchDemo() {
  const [value, setValue] = useState<DisplayValue>({ groupBy: "status", properties: [] });
  return (
    <KitProvider motion={false} messages={{ "Display options": "Weergaveopties", "{label}, customised": "{label}, aangepast", "Grouping": "Groepering", "No grouping": "Geen groepering", "Show empty groups": "Lege groepen tonen", "Display properties": "Eigenschappen tonen", "Reset to default": "Standaard herstellen" }}>
      <DisplayOptions label="Weergave" groupOptions={[{ id: "status", label: "Status" }]} value={value} defaultValue={{ properties: [] }} onChange={setValue} />
    </KitProvider>
  );
}

function VisibleProperties() {
  const [value, setValue] = useState<DisplayValue>({ properties: ["owner"] });
  return <DisplayOptions value={value} defaultValue={{ properties: ["owner"] }} properties={[{ id: "owner", label: "Owner" }, { id: "due", label: "Due date" }]} onChange={setValue} />;
}

function FullDemo() {
  const [value, setValue] = useState(FULL_DEFAULT);
  return (
    <DisplayOptions
      layouts={[{ id: "board", label: "Board", leading: { kind: "icon", icon: <LayoutGrid /> } }, { id: "list", label: "List", leading: { kind: "icon", icon: <List /> } }]}
      groupOptions={GROUPS}
      orderings={[{ id: "updated", label: "Updated" }, { id: "created", label: "Created" }, { id: "value", label: "Value" }]}
      properties={PROPERTIES}
      toggles={[{ id: "archived", label: "Show archived" }]}
      value={value}
      defaultValue={FULL_DEFAULT}
      onChange={setValue}
    />
  );
}

export const { meta, examples } = defineExamples(
  {
    component: "DisplayOptions",
    category: "navigation",
    status: "stable",
    description: "Everything about how a list looks in one control: layout (Board / List), grouping, ordering, visible properties and options; a dot marks a customised view.",
    whenToUse: [
      "The single Display control of every list page's ViewToolbar, right next to Filter — layout, grouping and ordering live here, not in separate buttons.",
    ],
    whenNotToUse: ["Filtering — use FilterBar.", "App-wide preferences — put them in settings.", "A view switch that is the page's main control (calendar Day / Week) — use SegmentedControl."],
    keyboard: ["Enter / Space — open", "Tab — move through the layout, the grouping and ordering selects, the direction button, switches and property pills", "Enter / Space on a select — open its options", "Escape — close"],
    tokens: ["primary-subtle", "primary-text", "secondary", "border"],
    related: ["ViewToolbar", "FilterBar", "SegmentedControl"],
    preview: () => <FullDemo />,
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
      name: "Dutch localization",
      description: "Translate the popover name, customised trigger and panel copy as well as the visible label. A partial catalog keeps English defaults for omitted keys.",
      render: () => <DutchDemo />,
      code: `<KitProvider locale="nl-NL" messages={{
  "Display options": "Weergaveopties",
  "{label}, customised": "{label}, aangepast",
  "Grouping": "Groepering",
  "No grouping": "Geen groepering",
  "Reset to default": "Standaard herstellen",
}}>
  <DisplayOptions label="Weergave" value={display} defaultValue={defaults} onChange={setDisplay} />
</KitProvider>`,
    },
    {
      name: "Layout, grouping, ordering and options",
      description: "One Display control for a list page: Board / List across the top, then Grouping, Ordering (with direction), Properties and Options.",
      render: () => <FullDemo />,
      code: `<DisplayOptions
  layouts={[{ id: "board", label: "Board", leading: { kind: "icon", icon: <LayoutGrid /> } }, { id: "list", label: "List", leading: { kind: "icon", icon: <List /> } }]}
  groupOptions={groups}
  orderings={[{ id: "updated", label: "Updated" }, { id: "value", label: "Value" }]}
  properties={properties}
  toggles={[{ id: "archived", label: "Show archived" }]}
  value={display}
  defaultValue={defaults}
  onChange={setDisplay}
/>`,
    },
    {
      name: "Default vs customised",
      description: "The dot and cobalt tint say the view no longer matches its defaults.",
      render: () => (
        <ExampleMatrix label="DisplayOptions states" rows={["Default", "Customised"] as const} columns={["Display"] as const}
          renderCell={(state) => <Demo initial={state === "Default" ? DEFAULT : { groupBy: "assignee", properties: ["priority"] }} />} />
      ),
      code: `<DisplayOptions layouts={layouts} orderings={orderings} value={display} defaultValue={DEFAULT_DISPLAY} onChange={setDisplay} />`,
    },
    {
      name: "In the view toolbar",
      description: "Group by assignee, hide properties, show empty groups — the list follows.",
      render: () => <ViewControlsDemo initialDisplay={{ groupBy: "assignee", properties: ["priority", "points"] }} />,
      code: `<DisplayOptions groupOptions={groups} properties={properties} value={display} defaultValue={DEFAULT_DISPLAY} onChange={setDisplay} />`,
    },

    {
      name: "Show or hide properties",
      description: "Offer only the options your view supports; here people choose which properties each row shows.",
      render: () => <VisibleProperties />,
      code: `<DisplayOptions
  value={{ properties: ["owner"] }}
  defaultValue={{ properties: ["owner"] }}
  properties={[
    { id: "owner", label: "Owner" },
    { id: "due", label: "Due date" },
  ]}
  onChange={setDisplay}
/>`,
    },
  ],
);
