"use client";

import { useState } from "react";
import { Link2 } from "lucide-react";
import { defineExamples } from "../../lib/examples";
import { Disclosure } from "./disclosure";

const DENSITIES = ["default", "compact"] as const;

function TaskList({ density = "default", initialCount = 3, withAdd = true }: { density?: "default" | "compact"; initialCount?: number; withAdd?: boolean }) {
  const [count, setCount] = useState(initialCount);
  return <Disclosure title="Tasks" count={count} density={density} addAction={withAdd ? { label: "Add task", onPress: () => setCount((current) => current + 1), shortcut: "T" } : undefined}>
    {count > 0 ? <ul className="flex flex-col gap-1 text-body text-foreground-secondary">{Array.from({ length: count }, (_, index) => <li key={index}>Task {index + 1}</li>)}</ul> : null}
  </Disclosure>;
}

export const { meta, examples } = defineExamples(
  {
    component: "Disclosure",
    category: "layout",
    status: "stable",
    description: "Collapsible record section with a count chip, independent add and header actions, and placement-based emptiness; empty lists start collapsed.",
    whenToUse: ["Child lists: pass count including zero and addAction for creation.", "Compact groups in a record's property rail; omit count for groups of fields.", "Inside padded content or another Disclosure: pass inset=\"none\" so the container owns the inline padding and levels do not indent again.", "A quiet explanation of the section, visible while collapsed: pass description."],
    whenNotToUse: ["Switching sibling views — use Tabs.", "A single field label — use PropertyField."],
    keyboard: ["Tab — focus the section trigger or an independent action", "Enter / Space — expand or collapse the section; adding to an empty section opens its body"],
    tokens: ["foreground-secondary", "foreground-tertiary", "ring", "radius-control", "size-control-compact", "size-step-2"],
    related: ["Badge", "PropertyGrid", "RecordSection"],
    preview: () => <Disclosure title="Tasks" count={3} density="compact" defaultExpanded={false} className="w-full" addAction={{ label: "Add task", onPress: () => {} }}>
      <p className="text-body text-foreground-secondary">Design the settings panel</p>
    </Disclosure>,
    controls: {
      density: { type: "select", options: DENSITIES, default: "default" },
      count: { type: "number", default: 2, min: 0, max: 100 },
      withActions: { type: "boolean", default: true },
    },
    playground: ({ density, count, withActions }) => <TaskList key={count} density={density as (typeof DENSITIES)[number]} initialCount={count} withAdd={withActions} />,
  },
  [
    {
      name: "Questions for the client",
      description: "Add a count so people know how much is inside before they open the section.",
      render: () => (
        <Disclosure title="Questions for the client" count={2}>
          Which logo goes on the invoice, and who approves the final copy?
        </Disclosure>
      ),
      code: `<Disclosure title="Questions for the client" count={2}>
  Which logo goes on the invoice, and who approves the final copy?
</Disclosure>`,
    },
    { name: "List with count and add",
    description: "Shows list with count and add with Disclosure. Use it for child lists: pass count including zero and addAction for creation.", render: () => <TaskList />, code: `<Disclosure title="Tasks" count={tasks.length} addAction={{ label: "Add task", onPress: addTask, shortcut: "T" }}>
  {taskList}
</Disclosure>` },
    { name: "Collapsed empty default",
    description: "Shows collapsed empty default with Disclosure. Use it for child lists: pass count including zero and addAction for creation.", render: () => <Disclosure title="Dependencies" count={0} emptyIcon={Link2} emptyState="No dependencies yet" addAction={{ label: "Add dependency", onPress: () => {} }}>{null}</Disclosure>, code: `<Disclosure title="Dependencies" count={0} emptyIcon={Link2} emptyState="No dependencies yet" addAction={{ label: "Add dependency", onPress: openDependencyPicker }}>{null}</Disclosure>` },
    { name: "Disabled add with reason",
    description: "Shows disabled add with reason with Disclosure. Use it for child lists: pass count including zero and addAction for creation.", render: () => <Disclosure title="Evidence" count={2} addAction={{ label: "Add evidence", onPress: () => {}, isDisabled: true, disabledReason: "Only QA can add evidence." }}><p className="text-xs text-foreground-secondary">Two screenshots attached</p></Disclosure>, code: `<Disclosure title="Evidence" count={evidence.length} addAction={{ label: "Add evidence", onPress: addEvidence, isDisabled: !canAdd, disabledReason: "Only QA can add evidence." }}>{evidenceList}</Disclosure>` },
    { name: "Expanded empty main", description: "Default density stacks the compact icon, title and secondary action.", render: () => <Disclosure title="Bugs" count={0} defaultExpanded addAction={{ label: "Add bug", onPress: () => {} }}>{null}</Disclosure>, code: `<Disclosure title="Bugs" count={0} defaultExpanded addAction={{ label: "Add bug", onPress: addBug }}>{null}</Disclosure>` },
    { name: "Expanded empty rail", description: "Compact density keeps the rail's muted inline message.", render: () => <Disclosure title="Links" count={0} defaultExpanded density="compact" addAction={{ label: "Add link", onPress: () => {} }}>{null}</Disclosure>, code: `<Disclosure title="Links" count={0} defaultExpanded density="compact" addAction={{ label: "Add link", onPress: addLink }}>{null}</Disclosure>` },
    { name: "Flush in padded content", description: "inset=\"none\" leaves the inline padding to the container: the chevron, the panel and a nested Disclosure all start at the same edge instead of indenting at every level. Vertical rhythm is unchanged.", render: () => <div className="w-(--size-step-96) max-w-full rounded-card border border-border-subtle p-4">
      <Disclosure inset="none" title="Activity" defaultExpanded>
        <p className="text-body text-foreground-secondary">Release notes sent to the client.</p>
        <Disclosure inset="none" title="Entries" density="compact" defaultExpanded><p className="text-xs text-foreground-secondary">Mon · Design approved</p></Disclosure>
      </Disclosure>
    </div>, code: `<div className="p-4">
  <Disclosure inset="none" title="Activity" defaultExpanded>
    <p>Release notes sent to the client.</p>
    <Disclosure inset="none" title="Entries" density="compact" defaultExpanded>{entries}</Disclosure>
  </Disclosure>
</div>` },
    { name: "With description", description: "One quiet line under the title, clamped to two lines. It starts at the title text, stays visible while collapsed and is announced as the trigger's description; the chevron stays on the title's first line when the title wraps.", render: () => <div className="w-(--size-step-96) max-w-full"><Disclosure title="Approvals" count={2} defaultExpanded={false} description="Who signed off, and when. Stays visible while the section is collapsed."><p className="text-body text-foreground-secondary">Petra · Tuesday</p></Disclosure></div>, code: `<Disclosure title="Approvals" count={2} description="Who signed off, and when.">
  {approvals}
</Disclosure>` },
  ],
);
