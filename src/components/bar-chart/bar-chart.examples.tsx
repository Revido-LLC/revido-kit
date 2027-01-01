"use client";

import { defineExamples } from "../../lib/examples";
import { ExampleMatrix } from "../../lib/example-matrix";
import { BarChart } from "./bar-chart";

const velocity = [
  { label: "Sprint 1", value: 28 },
  { label: "Sprint 2", value: 36 },
  { label: "Sprint 3", value: 32 },
  { label: "Sprint 4", value: 42 },
];

export const { meta, examples } = defineExamples(
  {
    component: "BarChart",
    category: "data-display",
    status: "stable",
    description: "Single-series cobalt bars with a zero baseline, keyboard tooltips and an accessible data table.",
    whenToUse: ["Compare categories in workflow order or values over a short sequence."],
    whenNotToUse: [
      "Repeating headline numbers already shown in StatCard.",
      "Multiple series on the same categories — use GroupedBarChart.",
      "Stacked values or negative values.",
    ],
    keyboard: ["Tab — focus each bar and reveal its label and value", "Escape — dismiss the tooltip"],
    tokens: ["chart-1", "border-subtle", "foreground-tertiary", "ring", "card"],
    related: ["GroupedBarChart", "StatCard", "Tooltip", "EmptyState"],
    preview: () => <BarChart data={[{ label: "Mon", value: 12 }, { label: "Tue", value: 18 }, { label: "Wed", value: 15 }]} title="Weekly delivery" className="w-full" />,
    controls: {
      orientation: { type: "select", options: ["vertical", "horizontal"], default: "vertical" },
      highlight: { type: "select", options: ["Sprint 1", "Sprint 2", "Sprint 3", "Sprint 4"], default: "Sprint 4" },
    },
    playground: ({ orientation, highlight }) => <BarChart data={velocity} orientation={orientation as "vertical" | "horizontal"} highlight={highlight} title="Sprint velocity" className="w-full max-w-xl" />,
  },
  [
    {
      name: "Orientations",
      description: "Shows orientations with BarChart. Use it to compare categories in workflow order or values over a short sequence.",
      render: () => <ExampleMatrix label="BarChart orientations" rows={["vertical", "horizontal"] as const} columns={["Chart"] as const}
        renderCell={(orientation) => <BarChart className="w-(--size-step-80) max-w-full" data={velocity} orientation={orientation} highlight="Sprint 4" title="Sprint velocity" />} />,
      code: `<BarChart data={[{ label: "Sprint 1", value: 28 }, { label: "Sprint 2", value: 36 }]} highlight="Sprint 2" title="Sprint velocity" />`,
    },
    {
      name: "Projects by status",
      description: "Shows projects by status with BarChart. Use it to compare categories in workflow order or values over a short sequence.",
      render: () => <BarChart data={[{ label: "Planning", value: 3 }, { label: "In progress", value: 8 }, { label: "Complete", value: 2 }]} orientation="horizontal" highlight="In progress" title="Projects by status" className="w-full max-w-xl" />,
      code: `<BarChart data={[{ label: "Planning", value: 3 }, { label: "In progress", value: 8 }, { label: "Complete", value: 2 }]} orientation="horizontal" highlight="In progress" title="Projects by status" />`,
    },
    {
      name: "Zero values and formatting",
      description: "Shows zero values and formatting with BarChart. Use it to compare categories in workflow order or values over a short sequence.",
      render: () => <BarChart data={[{ label: "Sprint 1", value: 0 }, { label: "Sprint 2", value: 24 }, { label: "Sprint 3", value: 30 }]} valueFormat={(value) => `${value} SP`} title="Story points delivered" className="w-full max-w-xl" />,
      code: `<BarChart data={[{ label: "Sprint 1", value: 0 }, { label: "Sprint 2", value: 24 }]} valueFormat={(value) => \`\${value} SP\`} title="Story points delivered" />`,
    },
    {
      name: "No measurements",
      description: "Shows no measurements with BarChart. Use it to compare categories in workflow order or values over a short sequence.",
      render: () => <BarChart data={[{ label: "Planning", value: 0 }, { label: "Building", value: 0 }]} title="Projects by status" />,
      code: `<BarChart data={[]} title="Projects by status" />`,
    },

    {
      name: "Open invoices by client",
      description: "Pass label and value pairs to compare one number across a handful of clients.",
      render: () => (
        <BarChart
          aria-label="Open invoices by client"
          data={[
            { label: "Oakline", value: 7 },
            { label: "Brightside", value: 5 },
            { label: "Fernwood", value: 2 },
          ]}
        />
      ),
      code: `<BarChart
  aria-label="Open invoices by client"
  data={[
    { label: "Oakline", value: 7 },
    { label: "Brightside", value: 5 },
    { label: "Fernwood", value: 2 },
  ]}
/>`,
    },
  ],
);
