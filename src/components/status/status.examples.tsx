"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { PropertySelect } from "../property/property-select";
import { defineStatuses } from "./define-statuses";
import { Status } from "./status";

const invoiceStatuses = defineStatuses({
  draft: { label: "Draft" },
  sent: { label: "Sent", tone: "info" },
  paid: { label: "Paid", tone: "success" },
  overdue: { label: "Overdue", tone: "danger" },
});

const taskStatuses = defineStatuses({
  todo: { label: "To do", category: "todo" },
  doing: { label: "In progress", category: "in-progress" },
  review: { label: "In review", category: "in-review" },
  done: { label: "Done", category: "done" },
});

const INVOICE_CODE = `// invoice-status.ts, next to the type
export const invoiceStatuses = defineStatuses({
  draft: { label: "Draft" },
  sent: { label: "Sent", tone: "info" },
  paid: { label: "Paid", tone: "success" },
  overdue: { label: "Overdue", tone: "danger" },
});

// any screen
<Status of={invoiceStatuses} value={invoice.status} />`;

function ChooseStatus() {
  const [value, setValue] = useState<string | null>("doing");
  return <PropertySelect label="Status" value={value} onChange={setValue} options={taskStatuses.options()} />;
}

export const { meta, examples } = defineExamples(
  {
    component: "Status",
    samples: {
      Status: `const invoiceStatuses = defineStatuses({
  draft: { label: "Draft", tone: "neutral" },
  paid: { label: "Paid", tone: "success" },
});

<Status of={invoiceStatuses} value="paid" />`,
    },
    category: "data-display",
    status: "stable",
    description: "Shows a status from one defineStatuses, so its words and color are the same on every screen.",
    whenToUse: ["The state of anything: an invoice, a task, a deployment, a member.", "Choices for a status: options() gives Select, PropertySelect and filters the same words and glyphs."],
    whenNotToUse: ["A kind instead of a state (a tag, a type) — use Badge with a category tone.", "A message about a problem — use Notice."],
    keyboard: ["Adds no focus stop; the status is read as its words."],
    tokens: ["badge-success", "badge-warning", "badge-danger", "badge-info", "badge-neutral"],
    related: ["Badge", "StatusIcon", "PropertySelect"],
    preview: () => <div className="flex flex-wrap items-center gap-2">{invoiceStatuses.values.map((value) => <Status key={value} of={invoiceStatuses} value={value} />)}</div>,
    controls: {
      value: { type: "select", options: invoiceStatuses.values, default: "paid" },
      variant: { type: "select", options: ["badge", "label"], default: "badge" },
      size: { type: "select", options: ["sm", "md"], default: "md" },
    },
    playground: ({ value, variant, size }) => <Status of={invoiceStatuses} value={value} variant={variant as "badge" | "label"} size={size as "sm" | "md"} />,
    playgroundCode: ({ variant, size }) => `<Status of={invoiceStatuses} value={invoice.status}${variant === "badge" ? "" : ` variant="${variant}"`}${size === "md" ? "" : ` size="${size}"`} />`,
  },
  [
    {
      name: "One definition",
      description: "Define the statuses next to their type. A value the definition does not have, such as one a newer server sends, reads as its own words in gray.",
      render: () => (
        <div className="flex flex-wrap items-center gap-2">
          {[...invoiceStatuses.values, "partly_refunded"].map((value) => <Status key={value} of={invoiceStatuses} value={value} />)}
        </div>
      ),
      code: INVOICE_CODE,
    },
    {
      name: "Workflow",
      description: "With a `category` the status gets the glyph of a work item. `variant=\"badge\"` puts it in a chip.",
      render: () => (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-4">{taskStatuses.values.map((value) => <Status key={value} of={taskStatuses} value={value} />)}</div>
          <div className="flex flex-wrap items-center gap-2">{taskStatuses.values.map((value) => <Status key={value} of={taskStatuses} value={value} variant="badge" />)}</div>
        </div>
      ),
      code: `export const taskStatuses = defineStatuses({
  todo: { label: "To do", category: "todo" },
  doing: { label: "In progress", category: "in-progress" },
  review: { label: "In review", category: "in-review" },
  done: { label: "Done", category: "done" },
});

<Status of={taskStatuses} value={task.status} />
<Status of={taskStatuses} value={task.status} variant="badge" />`,
    },
    {
      name: "Choosing one",
      description: "The same definition fills a picker.",
      render: () => <ChooseStatus />,
      code: `<PropertySelect label="Status" value={task.status} onChange={setStatus} options={taskStatuses.options()} />`,
    },
  ],
);
