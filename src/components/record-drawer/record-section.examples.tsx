"use client";

import { useState } from "react";
import { ListChecks } from "lucide-react";
import { defineExamples } from "../../lib/examples";
import { RecordSection } from "./record-section";

function ListExample({ placement = "main", empty = false, defaultExpanded }: { placement?: "main" | "rail"; empty?: boolean; defaultExpanded?: boolean }) {
  const [count, setCount] = useState(empty ? 0 : 2);
  return <RecordSection title="Tasks" count={count} emptyIcon={ListChecks} placement={placement} defaultExpanded={defaultExpanded} addAction={{ label: "Add task", onPress: () => setCount((value) => value + 1), shortcut: "T" }}>
    {count ? <ul className="flex flex-col gap-1 text-body text-foreground-secondary">{Array.from({ length: count }, (_, index) => <li key={index}>Task {index + 1}</li>)}</ul> : null}
  </RecordSection>;
}

export const { meta, examples } = defineExamples(
  {
    component: "RecordSection", category: "layout", status: "stable",
    description: "Collapsible RecordDrawer list or rail group. Drawer placement is inferred through wrappers and fragments; nested sections indent one step.",
    whenToUse: ["Record child lists: always pass count, including zero, and use addAction for creation.", "Property rail groups inside RecordDrawer inherit compact placement; omit count for groups of fields. Use placement only outside the drawer.", "The drawer owns section edges and dividers; nest a RecordSection inside another section body for one indentation step."],
    whenNotToUse: ["Switching views — use Tabs.", "Standalone groups outside a record — use Disclosure."],
    keyboard: ["Enter / Space — toggle the heading or activate an independent add button", "Tab — move between the heading and actions"],
    tokens: ["border-subtle", "foreground-tertiary", "ring"], related: ["RecordDrawer", "Disclosure", "PropertyField"],
    preview: () => <ListExample placement="rail" defaultExpanded={false} />,
  },
  [
    { name: "List with count and add",
    description: "Shows list with count and add with RecordSection. Use it for record child lists: always pass count, including zero, and use addAction for creation.", render: () => <ListExample />, code: `<RecordSection title="Tasks" count={tasks.length} addAction={{ label: "Add task", onPress: addTask }}>{taskList}</RecordSection>` },
    { name: "Collapsed empty default",
    description: "Shows collapsed empty default with RecordSection. Use it for record child lists: always pass count, including zero, and use addAction for creation.", render: () => <ListExample empty />, code: `<RecordSection title="Tasks" count={0} emptyIcon={ListChecks} emptyState="No tasks yet" addAction={{ label: "Add task", onPress: addTask }}>{null}</RecordSection>` },
    { name: "Expanded empty main", description: "Main placement stacks a centered compact icon, title and secondary action.", render: () => <ListExample empty defaultExpanded />, code: `<RecordSection title="Tasks" count={0} defaultExpanded addAction={{ label: "Add task", onPress: addTask }}>{null}</RecordSection>` },
    { name: "Expanded empty rail", description: "Rail placement keeps one muted line and only the header add action.", render: () => <ListExample empty defaultExpanded placement="rail" />, code: `<RecordSection placement="rail" title="Tasks" count={0} defaultExpanded addAction={{ label: "Add task", onPress: addTask }}>{null}</RecordSection>` },
    { name: "Disabled creation with reason",
    description: "Shows disabled creation with reason with RecordSection. Use it for record child lists: always pass count, including zero, and use addAction for creation.", render: () => <RecordSection title="Evidence" count={0} addAction={{ label: "Add evidence", onPress: () => {}, isDisabled: true, disabledReason: "Only QA can add evidence." }}>{null}</RecordSection>, code: `<RecordSection title="Evidence" count={0} addAction={{ label: "Add evidence", onPress: addEvidence, isDisabled: !canAdd, disabledReason: "Only QA can add evidence." }}>{null}</RecordSection>` },
  ],
);
