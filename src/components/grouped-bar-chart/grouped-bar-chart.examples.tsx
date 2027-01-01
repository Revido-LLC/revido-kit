"use client";

import { defineExamples } from "../../lib/examples";
import { ExampleMatrix } from "../../lib/example-matrix";
import { GroupedBarChart } from "./grouped-bar-chart";

const months = [
  { label: "Jul", values: { revenue: 22_000, profit: 7_200 } },
  { label: "Aug", values: { revenue: 28_400, profit: 9_100 } },
  { label: "Sep", values: { revenue: 31_200, profit: 10_400 } },
  { label: "Oct", values: { revenue: 35_000, profit: 11_800 } },
];

const series = [
  { id: "revenue", label: "Revenue", tone: 1 as const },
  { id: "profit", label: "Profit", tone: 2 as const },
];

const money = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);

export const { meta, examples } = defineExamples(
  {
    component: "GroupedBarChart",
    category: "data-display",
    status: "beta",
    description:
      "Side-by-side bars for two or more series on a shared category axis (revenue vs profit by month).",
    whenToUse: [
      "Compare two related measures across the same categories.",
      "Month or stage sequences where a single BarChart cannot show both series.",
    ],
    whenNotToUse: [
      "A single series — use BarChart.",
      "Parts of one whole (revenue split into profit and expenses) — use StackedBarChart.",
      "Negative values — clamp to the baseline and show the real figure in a table.",
    ],
    keyboard: [
      "Tab — focus each series bar and reveal its tooltip",
      "Enter / Space — activate onCategoryPress when provided",
      "Escape — dismiss the tooltip",
    ],
    tokens: ["chart-1", "chart-2", "border-subtle", "foreground-tertiary", "ring"],
    related: ["BarChart", "StackedBarChart", "StatCard", "Tooltip"],
    preview: () => (
      <GroupedBarChart
        data={months}
        series={series}
        valueFormat={money}
        highlight="Oct"
        title="Revenue and profit"
        className="w-full"
      />
    ),
    controls: {
      orientation: {
        type: "select",
        options: ["vertical", "horizontal"],
        default: "vertical",
      },
      highlight: {
        type: "select",
        options: ["Jul", "Aug", "Sep", "Oct"],
        default: "Oct",
      },
    },
    playground: ({ orientation, highlight }) => (
      <GroupedBarChart
        data={months}
        series={series}
        orientation={orientation as "vertical" | "horizontal"}
        highlight={highlight}
        valueFormat={money}
        title="Revenue and profit"
        className="w-full max-w-xl"
      />
    ),
  },
  [
    {
      name: "Orientations",
      description: "Shows orientations with GroupedBarChart. Use it to compare two related measures across the same categories.",
      render: () => (
        <ExampleMatrix
          label="GroupedBarChart orientations"
          rows={["vertical", "horizontal"] as const}
          columns={["Chart"] as const}
          renderCell={(orientation) => (
            <GroupedBarChart
              className="w-(--size-step-96) max-w-full"
              data={months}
              series={series}
              orientation={orientation}
              highlight="Oct"
              valueFormat={money}
              title="Revenue and profit"
            />
          )}
        />
      ),
      code: `<GroupedBarChart
  data={[{ label: "Oct", values: { revenue: 35000, profit: 11800 } }]}
  series={[
    { id: "revenue", label: "Revenue", tone: 1 },
    { id: "profit", label: "Profit", tone: 2 },
  ]}
  highlight="Oct"
/>`,
    },
    {
      name: "Billing months",
      description: "Shows billing months with GroupedBarChart. Use it to compare two related measures across the same categories.",
      render: () => (
        <GroupedBarChart
          data={months}
          series={series}
          valueFormat={money}
          highlight="Oct"
          title="Revenue and profit by month"
          className="w-full max-w-xl"
        />
      ),
      code: `<GroupedBarChart
  data={months}
  series={[
    { id: "revenue", label: "Revenue", tone: 1 },
    { id: "profit", label: "Profit", tone: 2 },
  ]}
  valueFormat={money}
  highlight="Oct"
/>`,
    },
    {
      name: "No measurements",
      description: "Shows no measurements with GroupedBarChart. Use it to compare two related measures across the same categories.",
      render: () => (
        <GroupedBarChart
          data={[
            { label: "Jul", values: { revenue: 0, profit: 0 } },
            { label: "Aug", values: { revenue: 0, profit: 0 } },
          ]}
          series={series}
          title="Revenue and profit"
        />
      ),
      code: `<GroupedBarChart data={[{ label: "Jul", values: { revenue: 0, profit: 0 } }]} series={series} />`,
    },
    {
      name: "Tasks opened and closed",
      description: "Put two counts side by side to see whether the team keeps up with new work.",
      render: () => (
        <GroupedBarChart
          aria-label="Tasks opened and closed by week"
          data={[
            { label: "Week 1", values: { opened: 18, closed: 12 } },
            { label: "Week 2", values: { opened: 14, closed: 17 } },
            { label: "Week 3", values: { opened: 9, closed: 15 } },
          ]}
          series={[
            { id: "opened", label: "Opened", tone: 1 },
            { id: "closed", label: "Closed", tone: 2 },
          ]}
        />
      ),
      code: `<GroupedBarChart
  aria-label="Tasks opened and closed by week"
  data={[
    { label: "Week 1", values: { opened: 18, closed: 12 } },
    { label: "Week 2", values: { opened: 14, closed: 17 } },
    { label: "Week 3", values: { opened: 9, closed: 15 } },
  ]}
  series={[
    { id: "opened", label: "Opened", tone: 1 },
    { id: "closed", label: "Closed", tone: 2 },
  ]}
/>`,
    },
  ],
);
