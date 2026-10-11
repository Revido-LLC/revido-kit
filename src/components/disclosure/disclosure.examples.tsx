import { Plus } from "lucide-react";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { Disclosure } from "./disclosure";

const DENSITIES = ["default", "compact"] as const;

export const { meta, examples } = defineExamples(
  {
    component: "Disclosure",
    category: "layout",
    status: "beta",
    description: "Collapsible record section with a count, independent actions and mounted content that preserves drafts.",
    whenToUse: ["Child lists in a record's main column.", "Compact groups in a record's property rail."],
    whenNotToUse: ["Switching sibling views — use Tabs.", "A single field label — use PropertyField."],
    keyboard: ["Tab — focus the section trigger or an action", "Enter / Space — expand or collapse the section"],
    tokens: ["foreground-secondary", "foreground-tertiary", "ring", "radius-control", "size-control-compact"],
    related: ["Badge", "PropertyGrid"],
    controls: {
      density: { type: "select", options: DENSITIES, default: "default" },
      count: { type: "number", default: 2, min: 0, max: 100 },
      withActions: { type: "boolean", default: true },
    },
    playground: ({ density, count, withActions }) => (
      <Disclosure title="Bugs" density={density as (typeof DENSITIES)[number]} count={count}
        actions={withActions ? <Button variant="ghost" size="sm"><Plus /> Add bug</Button> : undefined}>
        <p className="text-body text-foreground-tertiary">No blocking bugs. Add an issue to track it here.</p>
      </Disclosure>
    ),
  },
  [
    {
      name: "Main section",
      render: () => <Disclosure title="Tasks" count={3} actions={<Button variant="ghost" size="sm"><Plus /> Add task</Button>}><p className="text-body text-foreground-secondary">Design the settings panel</p></Disclosure>,
      code: `<Disclosure title="Tasks" count={3} actions={<Button variant="ghost" size="sm">Add task</Button>}>
  {taskList}
</Disclosure>`,
    },
    {
      name: "Rail group",
      render: () => <Disclosure title="Tracking" density="compact"><p className="text-xs tabular-nums text-foreground-secondary">Estimate: 3.5 SP · Actual: 2.5 SP</p></Disclosure>,
      code: `<Disclosure title="Tracking" density="compact">{trackingFields}</Disclosure>`,
    },
    {
      name: "Initially collapsed",
      description: "The content remains mounted even before the first expansion.",
      render: () => <Disclosure title="Dependencies" count={0} defaultExpanded={false}><p className="text-xs text-foreground-tertiary">No dependencies.</p></Disclosure>,
      code: `<Disclosure title="Dependencies" count={0} defaultExpanded={false}>{dependencies}</Disclosure>`,
    },
  ],
);
