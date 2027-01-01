"use client";

import { Check, UserRound } from "lucide-react";
import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { Avatar } from "../avatar/avatar";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import { InlineAddRow } from "../inline-add-row/inline-add-row";
import { personOption, priorityOptions } from "../option/option";
import { ProgressPill } from "../progress-pill/progress-pill";
import { PropertySelect } from "../property/property-select";
import { WorkItemList, WorkItemRow } from "./work-item";

function TasksDemo({ compact = true, actionsAlwaysVisible = true }: { compact?: boolean; actionsAlwaysVisible?: boolean }) {
  const [items, setItems] = useState([{ id: "ACME-APP-13", name: "Analytics widgets" }, { id: "ACME-APP-14", name: "Export dashboard" }]);
  const [opened, setOpened] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>("started");
  const [priority, setPriority] = useState<string | null>("high");
  const [assignee, setAssignee] = useState<string | null>("ana");
  return <div className="w-full flex flex-col gap-2">
    <WorkItemList aria-label="Feature tasks" compact={compact}>
      {items.map((item, index) => <WorkItemRow key={item.id} item={item} identifier={item.id} onOpen={() => setOpened(item.name)} onNameChange={(id, name) => setItems((current) => current.map((row) => row.id === id ? { ...row, name } : row))}
        leading={<PropertySelect label="Status" presentation="icon" size="xs" value={status} onChange={setStatus} options={[{ id: "started", label: "Started", leading: { kind: "status", category: "in-progress", progress: 0.25 } }, { id: "done", label: "Done", leading: { kind: "status", category: "done" } }]} />}
        metadata={<>{!index && <ProgressPill variant="ghost" value={40} />}<span>3–5 SP</span></>}
        actionsAlwaysVisible={actionsAlwaysVisible} actions={<>
          <PropertySelect label="Priority" presentation="icon" size="xs" value={priority} onChange={setPriority} options={priorityOptions()} />
          <PropertySelect label="Assignee" presentation="icon" size="xs" icon={<Icon as={UserRound} size="sm" />} value={assignee} onChange={setAssignee} options={[personOption({ id: "ana", name: "Ana Costa", role: "QA" }), personOption({ id: "grace", name: "Grace Hopper", role: "Developer" })]} searchable allowNone noneLabel="Unassigned" />
          <Button variant="ghost" size="icon-xs" aria-label={`Complete ${item.name}`} onPress={() => setStatus("done")}><Icon as={Check} size="xs" /></Button>
        </>} />)}
      <InlineAddRow label="Add task" compact={compact} onCreate={(name) => setItems((current) => [...current, { id: `ACME-APP-${current.length + 13}`, name }])} onOpenFullForm={() => setOpened("Full task form")} />
    </WorkItemList>
    {opened && <p role="status" className="text-xs text-foreground-tertiary">Opened: {opened}</p>}
  </div>;
}

/** One tree that shows all of them. */
const WORK_ITEM_ROW_SAMPLE = `<WorkItemList aria-label="Tasks">
  <WorkItemRow item={{ id: "1", name: "Write the release notes" }} identifier="WEB-1" leading={{ kind: "status", category: "in-progress" }} />
</WorkItemList>`;

export const { meta, examples } = defineExamples(
  {
    component: "WorkItemRow",
    samples: {
      WorkItemRow: WORK_ITEM_ROW_SAMPLE,
      WorkItemList: WORK_ITEM_ROW_SAMPLE,
    },
    subcomponents: ["WorkItemList"],
    category: "data-display",
    status: "stable",
    description: "Related work items with fixed estimate, progress, status, assignee and priority columns, inline rename and independent controls.",
    whenToUse: ["Child tasks, features, bugs or dependency records inside a record section.", "Compact collections that open canonical records and allow quick edits."],
    whenNotToUse: ["Selectable collections: use ListView.", "Sortable multi-column admin data: use DataTable."],
    keyboard: ["↑/↓, Home/End move between record buttons in WorkItemList.", "Enter/Space opens the record; Tab reaches sibling controls.", "F2 or pencil renames; Enter/blur saves, Escape cancels."],
    tokens: ["background-hover", "foreground-tertiary", "radius-control", "h-control", "h-row"],
    related: ["InlineAddRow", "Option", "StatusIcon", "Avatar", "ProgressPill", "PropertySelect"],
    controls: { compact: { type: "boolean", default: true }, actionsAlwaysVisible: { type: "boolean", default: true } },
    preview: () => <WorkItemRow item={{ id: "13", name: "Analytics widgets" }} compact leading={{ kind: "status", category: "in-progress" }} identifier="APP-13" />,
    playground: (props) => <TasksDemo {...props} />,
  },
  [
    { name: "Densities",
    description: "Shows densities with WorkItemRow. Use it for child tasks, features, bugs or dependency records inside a record section.", render: () => <div className="flex flex-col gap-4"><TasksDemo compact /><TasksDemo compact={false} /></div>, code: `<WorkItemList aria-label="Tasks" compact>
  <WorkItemRow item={task} identifier={task.display_id} onOpen={openTask}
    onNameChange={renameTask} leading={<PropertySelect label="Status" presentation="icon" size="xs" {...statusProps} />}
    metadata={<ProgressPill variant="ghost" value={40} />} actions={quickIconControls} actionsAlwaysVisible />
  <InlineAddRow label="Add task" onCreate={createTask} />
</WorkItemList>` },
    { name: "Read-only summary",
    description: "Shows read-only summary with WorkItemRow. Use it for child tasks, features, bugs or dependency records inside a record section.", render: () => <WorkItemList aria-label="Feature summary" compact><WorkItemRow item={{ id: "1", name: "Reporting API" }} identifier="APP-1" leading={{ kind: "status", category: "done" }} metadata={<><span>8 SP</span><Avatar size="xs" name="Ana Costa" /><Badge size="sm" tone="success">Done</Badge></>} /></WorkItemList>, code: `<WorkItemList aria-label="Feature summary" compact>
  <WorkItemRow item={feature} identifier="APP-1" leading={{ kind: "status", category: "done" }}
    metadata={<Badge size="sm" tone="success">Done</Badge>} />
</WorkItemList>` },
    { name: "Always-visible quick actions",
    description: "Shows always-visible quick actions with WorkItemRow. Use it for child tasks, features, bugs or dependency records inside a record section.", render: () => <TasksDemo actionsAlwaysVisible />, code: `<WorkItemRow item={task} onOpen={openTask}
  leading={<PropertySelect label="Status" presentation="icon" size="xs" {...statusProps} />}
  actions={<><PropertySelect label="Priority" presentation="icon" size="xs" {...priorityProps} />
    <PropertySelect label="Assignee" presentation="icon" size="xs" {...assigneeProps} /></>}
  actionsAlwaysVisible />` },
  ],
);
