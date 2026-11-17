"use client";

import { ExampleMatrix } from "../../lib/example-matrix";
import { defineExamples } from "../../lib/examples";
import { STATUS_CATEGORIES, StatusIcon, StatusLabel, type StatusCategory } from "./status-icon";

const WORKFLOW = [
  ["triage", "Triage", "backlog", undefined, "foreground-tertiary"],
  ["backlog", "Backlog", "backlog", undefined, "foreground-secondary"],
  ["todo", "To Do", "todo", undefined, "info"],
  ["in-progress", "In Progress", "in-progress", 0.25, "warning"],
  ["blocked", "Blocked", "blocked", undefined, "destructive"],
  ["pr-open", "PR Open", "in-progress", 0.5, "chart-cat-4"],
  ["revise", "Revise", "in-progress", 0.75, "chart-cat-3"],
  ["qa-review", "QA Review", "in-review", 1 / 7, "chart-cat-5"],
  ["to-merge", "To Merge", "in-review", 2 / 7, "chart-cat-6"],
  ["final-review", "Final Review", "in-review", 3 / 7, "chart-cat-7"],
  ["client-review", "Client Review", "in-review", 4 / 7, "warning"],
  ["in-review", "In Review", "in-review", 5 / 7, "primary-text"],
  ["to-deploy", "To Deploy", "in-review", 6 / 7, "info"],
  ["deployed", "Deployed", "done", undefined, "success"],
  ["cancelled", "Cancelled", "cancelled", undefined, "foreground-tertiary"],
] as const;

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
    preview: () => (
      <div className="flex items-center gap-3">
        <StatusLabel category="todo">Todo</StatusLabel>
        <StatusLabel category="in-progress">In progress</StatusLabel>
        <StatusLabel category="done">Done</StatusLabel>
      </div>
    ),
    component: "StatusIcon",
    keyboard: ["The status icon adds no focus stop; its accessible status is read with the surrounding content."],
    category: "data-display",
    status: "stable",
    description: "Workflow status glyph with per-status hue and position fill; StatusLabel adds its name.",
    whenToUse: [
      "Work-item status in rows, kanban cards, pickers and peek headers.",
      "Any workflow status — map the status to its category, pass its hue as `color` and its fill fraction as `progress`.",
    ],
    whenNotToUse: [
      "Non-status labels (tags, counts, Draft/Beta) — use Badge.",
      "On its own without a name or `label` — colour and shape alone are not enough.",
    ],
    tokens: ["foreground", "foreground-tertiary", "warning", "primary-text", "success", "destructive"],
    subcomponents: ["StatusLabel"],
    related: ["Badge"],
    controls: {
      category: { type: "select", options: STATUS_CATEGORIES, default: "in-progress" },
      progress: { type: "number", default: 0.5, min: 0, max: 1, step: 0.25 },
      size: { type: "number", default: 14, min: 12, max: 32, step: 2 },
      color: { type: "text", default: "", description: "Any CSS colour or var(--token); empty = category default." },
    },
    playground: ({ category, size, color, progress }) => (
      <span className="inline-flex items-center gap-2 text-body text-foreground">
        <StatusIcon category={category as StatusCategory} size={size} color={color || undefined} progress={progress} />
        {NAMES[category as StatusCategory]}
      </span>
    ),
  },
  [
    {
      name: "Workflow positions",
      description: "Fifteen workflow statuses, with hue and fill advancing within active categories. Foreground-mixed ink remains legible on each popover surface.",
      render: () => <div className="flex flex-col gap-4">{["Light", "Dark"].map((mode) => (
        <div key={mode} role="group" aria-label={`${mode} workflow statuses`} className={`${mode.toLowerCase()} flex flex-col gap-3 rounded-card border border-border bg-background-raised p-4`}>
          <p className="text-xs text-foreground-tertiary">{mode}</p>
          <div className="flex flex-wrap items-center gap-4">{WORKFLOW.map(([code, name, category, progress, fallback]) => (
            <StatusLabel key={code} category={category} progress={progress} color={`var(--status-${code}, var(--${fallback}))`}>{name}</StatusLabel>
          ))}</div>
        </div>
      ))}</div>,
      code: `<StatusLabel category="in-progress" color="var(--warning)" progress={0.25}>In Progress</StatusLabel>
<StatusLabel category="in-progress" color="var(--info)" progress={0.5}>PR Open</StatusLabel>
<StatusLabel category="in-review" color="var(--primary-text)" progress={0.75}>Final Review</StatusLabel>`,
    },
    {
      name: "Categories",
      description: "One glyph per category; colours come from tokens unless the workflow defines its own.",
      render: () => (
        <ExampleMatrix label="StatusIcon categories" rows={STATUS_CATEGORIES} columns={["Status"] as const}
          rowLabel={(category) => NAMES[category]}
          renderCell={(category) => <StatusLabel category={category}>{NAMES[category]}</StatusLabel>} />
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
