"use client";

import { KanbanCardFooter, KanbanCardHeader, KanbanCardMenuButton, KanbanCardTag, KanbanCardTags } from "./kanban-card";
import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { ExampleMatrix } from "../../lib/example-matrix";
import { Badge } from "../badge/badge";
import { Page, PageContent } from "../page/page";
import { KanbanBoard, KanbanColumn, KanbanEmptyState } from "./kanban";
import { KanbanCard, KanbanCardTitle, WorkItemKanbanCard } from "./kanban-card";

function BoardExample() {
  const [selected, setSelected] = useState(false);
  return <div className="flex h-(--size-step-80) w-full flex-col rounded-card border border-border bg-background">
    <PageContent><Page bleed fill>
      <div className="text-body font-medium">Project delivery</div>
      <KanbanBoard aria-label="Project delivery">
        <KanbanColumn name="Todo" count={1} secondaryCount={{ value: 3, label: "3 features in Todo modules" }} addAction={{ label: "Add to Todo" }}>
          <WorkItemKanbanCard displayId="ACME-12" title="Client portal" priority={<Badge tone="warning" size="sm">High</Badge>}
            client="Acme" points="3 SP" isSelected={selected} tabIndex={0} onClick={() => setSelected(!selected)} />
        </KanbanColumn>
        <KanbanColumn name="Doing" count={0} statusIcon="in-progress"><KanbanEmptyState message="No items" /></KanbanColumn>
        <KanbanColumn name="Done" count={0} statusIcon="done"><KanbanEmptyState message="No items" /></KanbanColumn>
      </KanbanBoard>
    </Page></PageContent>
  </div>;
}

export const { meta, examples } = defineExamples(
  {
    preview: () => <WorkItemKanbanCard className="w-full" displayId="ACME-12" title="Client portal" client="Acme" points="3 SP" />,
    component: "KanbanBoard",
    subcomponents: ["KanbanColumn", "KanbanEmptyState", "KanbanCard", "KanbanCardHeader", "KanbanCardTitle", "KanbanCardTags", "KanbanCardTag", "KanbanCardFooter", "KanbanCardMenuButton", "WorkItemKanbanCard"],
    category: "layout",
    status: "stable",
    description: "Horizontally scrolling workflow lanes. Nest KanbanColumn with name/count and WorkItemKanbanCard with title inside KanbanBoard; use Page bleed fill when the board owns page scrolling.",
    whenToUse: ["Workflow boards with a status lane per column, inside Page bleed fill.", "Use KanbanEmptyState for empty lanes and isOver/isDragging/isSelected to reflect app-owned drag and selection state."],
    whenNotToUse: ["Tables or grouped task lists.", "Drag/drop sensors or business mutations — the consuming app owns those."],
    keyboard: ["Tab focuses the board or its card controls.", "ArrowLeft/ArrowRight scroll one column when the board is focused; Home/End reach the ends.", "Card and drag controls retain their own keyboard events."],
    tokens: ["kanban-column-width", "spacing", "background-sunken", "border-border-subtle", "radius-card", "ring"],
    related: ["Page", "StatusIcon", "Tooltip", "Card"],
  },
  [
    { name: "Workflow board",
    description: "Shows workflow board with KanbanBoard. Use it for workflow boards with a status lane per column, inside Page bleed fill.", render: () => <BoardExample />, code: `<Page bleed fill>
  <KanbanBoard aria-label="Project delivery">
    <KanbanColumn name="Todo" count={items.length} addAction={{ label: "Add to Todo", onPress: addItem }}>
      {items.map(item => <WorkItemKanbanCard key={item.id} title={item.name} />)}
    </KanbanColumn>
  </KanbanBoard>
</Page>` },
    { name: "Card states",
    description: "Shows card states with KanbanBoard. Use it for workflow boards with a status lane per column, inside Page bleed fill.", render: () => <ExampleMatrix label="Kanban card states" rows={["Default", "Selected", "Dragging", "Overlay"] as const} columns={["Card"] as const}
      renderCell={(state) => <KanbanCard className="w-(--size-step-64)" tabIndex={state === "Default" ? 0 : undefined} isSelected={state === "Selected"} isDragging={state === "Dragging"} isOverlay={state === "Overlay"}>
        <KanbanCardTitle>Client portal</KanbanCardTitle>
      </KanbanCard>} />, code: `<KanbanCard isSelected={selected} isDragging={isDragging} setNodeRef={setNodeRef} tabIndex={0}>
  <KanbanCardTitle>Client portal</KanbanCardTitle>
</KanbanCard>` },
    { name: "Drop and empty states",
    description: "Shows drop and empty states with KanbanBoard. Use it for workflow boards with a status lane per column, inside Page bleed fill.", render: () => <ExampleMatrix label="Kanban drop states" rows={["Empty", "Drag over"] as const} columns={["Lane"] as const}
      renderCell={(state) => <div className="flex h-(--size-step-48) w-(--size-step-72)">
        <KanbanColumn name={state === "Empty" ? "Todo" : "Doing"} count={0} statusIcon={state === "Empty" ? "todo" : "in-progress"} isOver={state === "Drag over"}>
          <KanbanEmptyState isOver={state === "Drag over"} message="No items" onAction={state === "Empty" ? () => {} : undefined} actionLabel="Add item" />
        </KanbanColumn>
      </div>} />, code: `<KanbanColumn name="Doing" count={0} statusIcon="in-progress" setNodeRef={setNodeRef} isOver={isOver}>
  <KanbanEmptyState isOver={isOver} message="No items" onAction={addItem} actionLabel="Add item" />
</KanbanColumn>` },

    { name: "Literal anatomy 1", description: "Static component anatomy; bind events in the consuming app.", render: () => (<KanbanBoard aria-label="Delivery"><KanbanColumn name="Todo" count={1}><WorkItemKanbanCard title="Draft proposal" /></KanbanColumn><KanbanColumn name="Done" count={0}><KanbanEmptyState message="No completed items" /></KanbanColumn></KanbanBoard>), code: "<KanbanBoard aria-label=\"Delivery\"><KanbanColumn name=\"Todo\" count={1}><WorkItemKanbanCard title=\"Draft proposal\" /></KanbanColumn><KanbanColumn name=\"Done\" count={0}><KanbanEmptyState message=\"No completed items\" /></KanbanColumn></KanbanBoard>" },
    { name: "Literal anatomy 2", description: "Static component anatomy; bind events in the consuming app.", render: () => (<KanbanCard><KanbanCardHeader id="TASK-1" /><KanbanCardTitle>Draft proposal</KanbanCardTitle><KanbanCardTags><KanbanCardTag>Design</KanbanCardTag></KanbanCardTags><KanbanCardFooter>3 points</KanbanCardFooter></KanbanCard>), code: "<KanbanCard><KanbanCardHeader id=\"TASK-1\" /><KanbanCardTitle>Draft proposal</KanbanCardTitle><KanbanCardTags><KanbanCardTag>Design</KanbanCardTag></KanbanCardTags><KanbanCardFooter>3 points</KanbanCardFooter></KanbanCard>" },
    { name: "Literal anatomy 3", description: "Static component anatomy; bind events in the consuming app.", render: () => (<KanbanCardMenuButton label="Card actions" />), code: "<KanbanCardMenuButton label=\"Card actions\" />" },
  ],
);
