import { defineExamples } from "../../lib/examples";
import { STATUS_CATEGORIES, StatusIcon, StatusLabel, type StatusCategory } from "./status-icon";

const NAMES: Record<StatusCategory, string> = {
  backlog: "Backlog",
  todo: "Todo",
  "in-progress": "In progress",
  "in-review": "In review",
  done: "Done",
  cancelled: "Cancelled",
  blocked: "Blocked",
};

export const { meta, examples } = defineExamples(
  {
    component: "StatusIcon",
    category: "data-display",
    status: "stable",
    description: "Linear-style status glyph per status category, with StatusLabel for icon + text.",
    whenToUse: [
      "Work-item status in rows, kanban cards, pickers and peek headers.",
      "Any workflow status — map the status to its category and pass its hue as `color`.",
    ],
    whenNotToUse: [
      "Non-status labels (tags, counts, Draft/Beta) — use Badge.",
      "On its own without a name or `label` — colour and shape alone are not enough.",
    ],
    tokens: ["foreground-tertiary", "foreground-quaternary", "warning", "primary", "destructive"],
    subcomponents: ["StatusLabel"],
    related: ["Badge"],
    controls: {
      category: { type: "select", options: STATUS_CATEGORIES, default: "in-progress" },
      size: { type: "number", default: 14, min: 12, max: 32, step: 2 },
      color: { type: "text", default: "", description: "Any CSS colour or var(--token); empty = category default." },
    },
    playground: ({ category, size, color }) => (
      <span className="inline-flex items-center gap-2 text-body text-foreground">
        <StatusIcon category={category as StatusCategory} size={size} color={color || undefined} />
        {NAMES[category as StatusCategory]}
      </span>
    ),
  },
  [
    {
      name: "Categories",
      description: "One glyph per category; colours come from tokens unless the workflow defines its own.",
      render: () => (
        <div className="flex flex-col gap-2">
          {STATUS_CATEGORIES.map((category) => (
            <StatusLabel key={category} category={category}>
              {NAMES[category]}
            </StatusLabel>
          ))}
        </div>
      ),
      code: `<StatusLabel category="in-progress">In progress</StatusLabel>
<StatusLabel category="done">Done</StatusLabel>`,
    },
    {
      name: "Custom status hue",
      description: "Workflow statuses keep their own colour; pass it as a CSS colour or token var.",
      render: () => (
        <div className="flex items-center gap-4">
          <StatusLabel category="in-progress" color="var(--chart-cat-3)">
            QA testing
          </StatusLabel>
          <StatusLabel category="in-review" color="var(--info)">
            Client review
          </StatusLabel>
        </div>
      ),
      code: `<StatusLabel category="in-review" color={status.color}>{status.name}</StatusLabel>`,
    },
    {
      name: "Icon only",
      description: "In tight spots (a kanban card corner), give the icon a `label` so it is announced.",
      render: () => (
        <div className="flex items-center gap-2">
          <StatusIcon category="blocked" label="Blocked" />
          <StatusIcon category="done" label="Done" size={16} />
        </div>
      ),
      code: `<StatusIcon category="blocked" label="Blocked" />`,
    },
  ],
);
