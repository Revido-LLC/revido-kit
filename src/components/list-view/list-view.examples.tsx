"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { Avatar } from "../avatar/avatar";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { Card, CardAction, CardHeader, CardTitle } from "../card/card";
import { EmptyState } from "../empty-state/empty-state";
import { StatusLabel } from "../status-icon/status-icon";
import { ListRow, ListRowGroup, ListView } from "./list-view";
import { reorderListItems } from "./reorder";

const ITEMS = [
  { id: "1", title: "Wire peek resize cookie", category: "in-progress" as const, assignee: "Rodrigo" },
  { id: "2", title: "DataTable pagination", category: "todo" as const, assignee: "Nora" },
  { id: "3", title: "Shortcut help dialog", category: "done" as const, assignee: "Priya" },
];

function BasicDemo() {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  return (
    <ListView
      aria-label="Tasks"
      items={ITEMS}
      selectedKeys={selected}
      onSelectionChange={(keys) => {
        if (keys === "all") setSelected(new Set(ITEMS.map((i) => i.id)));
        else setSelected(new Set([...keys].map(String)));
      }}
      className="w-full max-w-lg"
    >
      {(item) => (
        <ListRow
          id={item.id}
          title={item.title}
          subtitle={item.assignee}
          trailing={
            <>
              <StatusLabel category={item.category}>{item.category}</StatusLabel>
              <Badge size="sm" tone="neutral">
                {item.assignee}
              </Badge>
            </>
          }
        />
      )}
    </ListView>
  );
}

function SortableDemo({ locked = false }: { locked?: boolean }) {
  const [items, setItems] = useState(ITEMS);
  return (
    <ListView
      aria-label={locked ? "Services (saving)" : "Services"}
      items={items}
      selectionMode="none"
      onReorder={(keys, target, position) => setItems((current) => reorderListItems(current, keys, target, position))}
      isReorderDisabled={locked}
      renderEmptyState={() => <EmptyState density="compact" icon="inbox" title="No services yet" description="Add the first one to put it on the website." />}
      reorderDisabledReason={locked ? "Saving the new order…" : undefined}
      className="w-full max-w-lg"
    >
      {(item) => <ListRow id={item.id} title={item.title} subtitle={item.assignee} />}
    </ListView>
  );
}

export const { meta, examples } = defineExamples(
  {
    preview: () => (
      <ListView aria-label="Tasks" className="w-full">
        <ListRow id="portal" title="Client portal" leading={{ kind: "status", category: "in-progress" }} />
      </ListView>
    ),
    component: "ListView",
    category: "data-display",
    status: "stable",
    description: "Work-item list (GridList) with 36px rows and trailing property slots.",
    whenToUse: [
      "Issue / task / lead lists with inline status and assignee.",
      "Keyboard-navigable selectable rows (J/K in the app layer).",
      "Lists the user puts in order (priority of services, steps) — pass `onReorder`.",
    ],
    whenNotToUse: [
      "Dense multi-column data — use DataTable.",
      "Kanban — use the board patterns.",
    ],
    keyboard: [
      "↑ / ↓ — move between rows",
      "Enter / Space — activate the focused row",
      "Shift+↑ / ↓ — extend selection (multi)",
      "Reorderable lists: press and drag anywhere on a row (grab cursor on hover; touch: long press, so scrolling still works); links, buttons and inputs inside the row never start a drag",
      "Reorderable lists: Tab from a row to its drag handle and move up / move down buttons — Enter moves the row; Tab again leaves the row",
      "Reorderable lists: Enter on the drag handle starts a keyboard drag; ↑ / ↓ choose a place; Enter drops; Escape cancels",
    ],
    tokens: ["h-row", "background-hover", "background-selected", "radius-control", "primary", "size-step-1"],
    related: ["ListRow", "DataTable", "StatusLabel", "Badge", "Peek"],
    subcomponents: ["ListRow", "ListRowGroup"],
    playground: () => <BasicDemo />,
  },
  [
    {
      name: "Divided in a card",
      description: "`divided` rows span the card under its header, with a hairline between them: a dashboard card of recent items.",
      render: () => (
        <Card className="w-full max-w-xl">
          <CardHeader>
            <CardTitle size="large"><h2>Recent shipments</h2></CardTitle>
            <CardAction className="self-center"><Button variant="outline" size="sm">All shipments</Button></CardAction>
          </CardHeader>
          <ListView aria-label="Recent shipments" divided>
            <ListRow id="1" title="Femke Jansen" subtitle="Utrecht · DPD · 05160332889641" trailing={<Badge tone="success">Label created</Badge>} />
            <ListRow id="2" title="Noah Claes" subtitle="Brussels · DHL · 05163494282008" trailing={<Badge tone="success">Label created</Badge>} />
            <ListRow id="3" title="Sem van Dijk" subtitle="Eindhoven · PostNL · 3SBUZ343103635" trailing={<Badge tone="warning">Needs attention</Badge>} />
          </ListView>
        </Card>
      ),
      code: `<Card>
  <CardHeader>
    <CardTitle size="large"><h2>Recent shipments</h2></CardTitle>
    <CardAction><Button variant="outline" size="sm" href="/shipments">All shipments</Button></CardAction>
  </CardHeader>
  <ListView aria-label="Recent shipments" divided>
    <ListRow id="1" title="Femke Jansen" subtitle="Utrecht · DPD" href="/shipments/1" />
  </ListView>
</Card>`,
    },
    {
      name: "Divided groups in a card",
      description: "`ListRowGroup divided` insets the heading like the divided rows and the card header.",
      render: () => (
        <Card className="w-full max-w-xl">
          <CardHeader><CardTitle size="large"><h2>Shipments</h2></CardTitle></CardHeader>
          <ListRowGroup divided label="Needs attention" count={1} />
          <ListView aria-label="Needs attention" divided>
            <ListRow id="1" title="Sem van Dijk" subtitle="Eindhoven · PostNL" trailing={<Badge tone="warning">Needs attention</Badge>} />
          </ListView>
          <ListRowGroup divided label="Label created" count={1} />
          <ListView aria-label="Label created" divided>
            <ListRow id="2" title="Femke Jansen" subtitle="Utrecht · DPD" trailing={<Badge tone="success">Label created</Badge>} />
          </ListView>
        </Card>
      ),
      code: `<Card>
  <CardHeader><CardTitle size="large"><h2>Shipments</h2></CardTitle></CardHeader>
  <ListRowGroup divided label="Needs attention" count={1} />
  <ListView aria-label="Needs attention" divided>…</ListView>
</Card>`,
    },
    {
      name: "Rounded rows in a card",
      description: "`inset=\"inside\"` keeps the fill of a selected row off the line around the card and lines its text up with the card header.",
      render: () => (
        <Card className="w-full max-w-xl">
          <CardHeader><CardTitle size="large"><h2>Requests</h2></CardTitle></CardHeader>
          <ListView aria-label="Requests" inset="inside" defaultSelectedKeys={["1"]}>
            <ListRow id="1" title="Login page shows an error" subtitle="Willow · 14:11" trailing={<Badge tone="info">New</Badge>} />
            <ListRow id="2" title="Add an export to the report" subtitle="Harbor Studio · 09:20" />
          </ListView>
        </Card>
      ),
      code: `<Card>
  <CardHeader><CardTitle size="large"><h2>Requests</h2></CardTitle></CardHeader>
  <ListView aria-label="Requests" inset="inside">…</ListView>
</Card>`,
    },
    { name: "Icon beside first line", description: "A two-line row keeps its leading icon beside the title.", render: () => <ListView aria-label="Projects" className="max-w-sm"><ListRow id="mobile" title="Mobile app" subtitle="Willow · In progress" leading={{ kind: "icon", icon: "folder-kanban" }} /></ListView>, code: '<ListView aria-label="Projects"><ListRow id="mobile" title="Mobile app" subtitle="Willow · In progress" leading={{ kind: "icon", icon: "folder-kanban" }} /></ListView>' },
    {
      name: "People beside the open record",
      description: "`disallowEmptySelection` keeps the open row selected when it is pressed again, for a list beside the record it opens. `leading` takes a semantic visual or an element, such as a larger `Avatar`.",
      render: () => (
        <ListView aria-label="People" className="w-full max-w-sm" selectionMode="single" selectionBehavior="replace" disallowEmptySelection defaultSelectedKeys={["ana"]}>
          <ListRow id="ana" title="Ana Costa" subtitle="QA" leading={<Avatar name="Ana Costa" size="lg" />} />
          <ListRow id="sam" title="Sam Lee" subtitle="Developer" leading={<Avatar name="Sam Lee" size="lg" />} />
        </ListView>
      ),
      code: `<ListView aria-label="People" selectionMode="single" selectionBehavior="replace" disallowEmptySelection
  selectedKeys={[personId]} onSelectionChange={openPerson}>
  <ListRow id="ana" title="Ana Costa" subtitle="QA" leading={<Avatar name="Ana Costa" size="lg" />} />
</ListView>`,
    },
    {
      name: "With property slots",
      description: "Shows with property slots with ListView. Use it for issue / task / lead lists with inline status and assignee.",
      render: () => <BasicDemo />,
      code: `<ListView aria-label="Tasks" items={tasks} selectionMode="single">
  {(item) => (
    <ListRow
      id={item.id}
      title={item.title}
      trailing={<StatusLabel category={item.category}>{item.category}</StatusLabel>}
    />
  )}
</ListView>`,
    },
    {
      name: "Grouped",
      description: "Shows grouped with ListView. Use it for issue / task / lead lists with inline status and assignee.",
      render: () => (
        <div className="flex w-full max-w-lg flex-col gap-3">
          <ListRowGroup label="In progress" count={1} />
          <ListView aria-label="In progress" items={ITEMS.filter((i) => i.category === "in-progress")} renderEmptyState={() => <EmptyState density="inline" icon="inbox" title="Nothing in progress" />}>
            {(item) => (
              <ListRow
                id={item.id}
                title={item.title}
                trailing={<StatusLabel category={item.category}>{item.category}</StatusLabel>}
              />
            )}
          </ListView>
          <ListRowGroup label="Todo" count={1} />
          <ListView aria-label="Todo" items={ITEMS.filter((i) => i.category === "todo")} renderEmptyState={() => <EmptyState density="inline" icon="inbox" title="Nothing to do" />}>
            {(item) => (
              <ListRow
                id={item.id}
                title={item.title}
                trailing={<StatusLabel category={item.category}>{item.category}</StatusLabel>}
              />
            )}
          </ListView>
        </div>
      ),
      code: `<ListRowGroup label="In progress" count={3} />
<ListView aria-label="In progress" items={inProgress}>…</ListView>`,
    },

    {
      name: "Sortable",
      description: "`onReorder` makes every row draggable from anywhere on it (long press on touch), and adds a drag handle and move up / move down buttons; the app only reorders its items. The buttons are the keyboard and screen-reader way.",
      render: () => <SortableDemo />,
      code: `<ListView
  aria-label="Services"
  items={services}
  selectionMode="none"
  onReorder={(keys, target, position) => setServices((items) => reorderListItems(items, keys, target, position))}
>
  {(item) => <ListRow id={item.id} title={item.title} />}
</ListView>`,
    },
    {
      name: "Locked while saving",
      description: "`isReorderDisabled` keeps the handles and buttons visible but disabled; `reorderDisabledReason` tells why.",
      render: () => <SortableDemo locked />,
      code: `<ListView
  aria-label="Services"
  items={services}
  onReorder={save}
  isReorderDisabled={isSaving}
  reorderDisabledReason="Saving the new order…"
>
  {(item) => <ListRow id={item.id} title={item.title} />}
</ListView>`,
    },
    {
      name: "Unpaid invoices",
      description: "Write the rows by hand when a list is short and fixed; pass items when it can change.",
      render: () => (
        <div className="w-full max-w-lg">
          <ListView aria-label="Unpaid invoices">
            <ListRow id="inv-204" title="Harbor Studio" subtitle="INV-204" trailing="Due October 31" />
            <ListRow id="inv-207" title="Fernwood" subtitle="INV-207" trailing="Due November 4" />
          </ListView>
        </div>
      ),
      code: `<ListView aria-label="Unpaid invoices">
  <ListRow id="inv-204" title="Harbor Studio" subtitle="INV-204" trailing="Due October 31" />
  <ListRow id="inv-207" title="Fernwood" subtitle="INV-207" trailing="Due November 4" />
</ListView>`,
    },
  ],
);
