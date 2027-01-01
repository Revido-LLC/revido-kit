"use client";

import { defineExamples } from "../../lib/examples";
import { ExampleMatrix } from "../../lib/example-matrix";
import { StackedBarChart } from "./stacked-bar-chart";

const months = [
  { label: "Jul", values: { profit: 15_000, expenses: 0 } },
  { label: "Aug", values: { profit: 33_257, expenses: 310 } },
  { label: "Sep", values: { profit: 38_204, expenses: 3_796 } },
  { label: "Oct", values: { profit: 15_661, expenses: 2_400 } },
];

const series = [
  { id: "profit", label: "Profit", tone: 1 as const },
  { id: "expenses", label: "Expenses", tone: 4 as const },
];

const money = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);

export const { meta, examples } = defineExamples(
  {
    component: "StackedBarChart",
    category: "data-display",
    status: "beta",
    description:
      "One bar per category, split into its parts, with the total at the bar's end (revenue split into profit and expenses by month).",
    whenToUse: [
      "Show a whole and what it is made of: revenue = profit + expenses, budget = spent + remaining.",
      "Month or stage sequences where the total and its composition both matter.",
    ],
    whenNotToUse: [
      "Compare two measures that are not parts of one whole — use GroupedBarChart.",
      "A single series — use BarChart.",
      "Negative parts — they draw as zero with no segment or tooltip, and the real figure stays in the accessible summary and table; pass parts that add up to the whole.",
    ],
    keyboard: [
      "Tab — focus each segment and reveal its tooltip",
      "Enter / Space — activate onCategoryPress when provided",
      "Escape — dismiss the tooltip",
    ],
    tokens: ["chart-1", "chart-4", "border-subtle", "foreground-tertiary", "ring"],
    related: ["GroupedBarChart", "BarChart", "StatCard", "Tooltip"],
    preview: () => (
      <StackedBarChart
        data={months}
        series={series}
        valueFormat={money}
        highlight="Oct"
        title="Revenue split into profit and expenses"
        className="w-full"
      />
    ),
    controls: {
      orientation: {
        type: "select",
        options: ["vertical", "horizontal"],
        default: "horizontal",
      },
      highlight: {
        type: "select",
        options: ["Jul", "Aug", "Sep", "Oct"],
        default: "Oct",
      },
    },
    playground: ({ orientation, highlight }) => (
      <StackedBarChart
        data={months}
        series={series}
        orientation={orientation as "vertical" | "horizontal"}
        highlight={highlight}
        valueFormat={money}
        title="Revenue split into profit and expenses"
        className="w-full max-w-xl"
      />
    ),
  },
  [
    {
      name: "Orientations",
      description: "Shows orientations with StackedBarChart. Use it to show a whole and what it is made of: revenue = profit + expenses, budget = spent + remaining.",
      render: () => (
        <ExampleMatrix
          label="StackedBarChart orientations"
          rows={["vertical", "horizontal"] as const}
          columns={["Chart"] as const}
          renderCell={(orientation) => (
            <StackedBarChart
              className="w-(--size-step-96) max-w-full"
              data={months}
              series={series}
              orientation={orientation}
              highlight="Oct"
              valueFormat={money}
              title="Revenue split into profit and expenses"
            />
          )}
        />
      ),
      code: `<StackedBarChart
  data={[{ label: "Oct", values: { profit: 15661, expenses: 2400 } }]}
  series={[
    { id: "profit", label: "Profit", tone: 1 },
    { id: "expenses", label: "Expenses", tone: 4 },
  ]}
  highlight="Oct"
/>`,
    },
    {
      name: "Revenue by month",
      description:
        "Each bar is the month's revenue; its parts are the profit kept and the expenses it paid for.",
      render: () => (
        <StackedBarChart
          orientation="horizontal"
          data={months}
          series={series}
          valueFormat={money}
          highlight="Oct"
          title="Revenue split into profit and expenses"
          className="w-full max-w-xl"
        />
      ),
      code: `<StackedBarChart
  orientation="horizontal"
  data={months}
  series={[
    { id: "profit", label: "Profit", tone: 1 },
    { id: "expenses", label: "Expenses", tone: 4 },
  ]}
  valueFormat={money}
  highlight="Oct"
/>`,
    },
    {
      name: "No measurements",
      description: "Shows no measurements with StackedBarChart. Use it to show a whole and what it is made of: revenue = profit + expenses, budget = spent + remaining.",
      render: () => (
        <StackedBarChart
          data={[
            { label: "Jul", values: { profit: 0, expenses: 0 } },
            { label: "Aug", values: { profit: 0, expenses: 0 } },
          ]}
          series={series}
          title="Revenue split into profit and expenses"
        />
      ),
      code: `<StackedBarChart data={[{ label: "Jul", values: { profit: 0, expenses: 0 } }]} series={series} />`,
    },
    {
      name: "Billable and internal hours",
      description: "Stack the parts when the weekly total matters as much as how it splits.",
      render: () => (
        <StackedBarChart
          aria-label="Billable and internal hours by week"
          data={[
            { label: "Week 1", values: { billable: 46, internal: 12 } },
            { label: "Week 2", values: { billable: 58, internal: 9 } },
            { label: "Week 3", values: { billable: 39, internal: 16 } },
          ]}
          series={[
            { id: "billable", label: "Billable", tone: 1 },
            { id: "internal", label: "Internal", tone: 4 },
          ]}
        />
      ),
      code: `<StackedBarChart
  aria-label="Billable and internal hours by week"
  data={[
    { label: "Week 1", values: { billable: 46, internal: 12 } },
    { label: "Week 2", values: { billable: 58, internal: 9 } },
    { label: "Week 3", values: { billable: 39, internal: 16 } },
  ]}
  series={[
    { id: "billable", label: "Billable", tone: 1 },
    { id: "internal", label: "Internal", tone: 4 },
  ]}
/>`,
    },
  ],
);
