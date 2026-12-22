"use client";

import { defineExamples } from "../../lib/examples";
import { ComboChart, type ComboChartSeries } from "./combo-chart";

const months = [
  { label: "Jul", values: { revenue: 24_000, net: 6_200, target: 22_000 } },
  { label: "Aug", values: { revenue: 29_000, net: 8_400, target: 25_000 } },
  { label: "Sep", values: { revenue: 21_500, net: -3_100, target: 26_000 } },
  { label: "Oct", values: { revenue: 36_000, net: 11_500, target: 30_000 } },
];

const series: ComboChartSeries[] = [
  { id: "revenue", label: "Revenue", mark: "bar", tone: 1 },
  { id: "net", label: "Net cash flow", mark: "both", tone: 2 },
  { id: "target", label: "Target", mark: "line", tone: 3, dashed: true },
];

const money = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);

export const { meta, examples } = defineExamples(
  {
    component: "ComboChart",
    category: "data-display",
    status: "beta",
    description:
      "Multi-series combination chart with positive/negative bars, overlaid lines, emphasized zero baseline, interactive legend, and shared category tooltips.",
    whenToUse: [
      "Compare volume bars against a trend or target line on a shared scale.",
      "Visualize financial series that can cross below zero (such as net cash flow or profit/loss).",
    ],
    whenNotToUse: [
      "A single non-negative bar series — use BarChart.",
      "Side-by-side non-negative bar comparisons without lines — use GroupedBarChart.",
      "Parts of one whole — use StackedBarChart.",
    ],
    keyboard: [
      "Tab — focus legend toggles and each category column target",
      "Enter / Space — toggle a legend series or activate onCategoryPress",
      "Escape — dismiss the active category tooltip",
    ],
    tokens: [
      "chart-1",
      "chart-2",
      "chart-3",
      "border-subtle",
      "border-strong",
      "foreground-tertiary",
      "ring",
    ],
    related: ["BarChart", "GroupedBarChart", "StackedBarChart", "Tooltip"],
    preview: () => (
      <ComboChart
        data={months}
        series={series}
        valueFormat={money}
        highlight="Oct"
        title="Revenue, net cash flow and target"
        className="w-full"
      />
    ),
    controls: {
      highlight: {
        type: "select",
        options: ["Jul", "Aug", "Sep", "Oct"],
        default: "Oct",
      },
      interactiveLegend: {
        type: "boolean",
        default: true,
      },
    },
    playground: ({ highlight, interactiveLegend }) => (
      <ComboChart
        data={months}
        series={series}
        highlight={highlight}
        interactiveLegend={Boolean(interactiveLegend)}
        valueFormat={money}
        title="Revenue, net cash flow and target"
        className="w-full max-w-xl"
      />
    ),
  },
  [
    {
      name: "Positive and negative values",
      description:
        "Draws positive bars upward and negative bars downward from an emphasized zero baseline, overlaid with a dashed target line.",
      render: () => (
        <ComboChart
          data={months}
          series={series}
          valueFormat={money}
          highlight="Oct"
          title="Revenue, net cash flow and target"
          className="w-full max-w-xl"
        />
      ),
      code: `<ComboChart
  data={months}
  series={[
    { id: "revenue", label: "Revenue", mark: "bar", tone: 1 },
    { id: "net", label: "Net cash flow", mark: "both", tone: 2 },
    { id: "target", label: "Target", mark: "line", tone: 3, dashed: true },
  ]}
  valueFormat={money}
  highlight="Oct"
/>`,
    },
    {
      name: "With period deltas",
      description: "Formats month-over-month changes inside the shared category tooltip via deltaFormat.",
      render: () => (
        <ComboChart
          data={months}
          series={series}
          valueFormat={money}
          deltaFormat={(current, previous) => {
            if (previous === undefined || previous === 0) return null;
            const pct = Math.round(((current - previous) / Math.abs(previous)) * 100);
            return `${pct >= 0 ? "+" : ""}${pct}%`;
          }}
          title="Monthly performance with deltas"
          className="w-full max-w-xl"
        />
      ),
      code: `<ComboChart
  data={months}
  series={series}
  valueFormat={money}
  deltaFormat={(current, previous) =>
    previous ? \`\${Math.round(((current - previous) / Math.abs(previous)) * 100)}%\` : null
  }
/>`,
    },
    {
      name: "No measurements",
      description: "Displays an empty state when all values are zero.",
      render: () => (
        <ComboChart
          data={[
            { label: "Jul", values: { revenue: 0, net: 0, target: 0 } },
            { label: "Aug", values: { revenue: 0, net: 0, target: 0 } },
          ]}
          series={series}
          title="Empty combo chart"
        />
      ),
      code: `<ComboChart data={[{ label: "Jul", values: { revenue: 0, net: 0 } }]} series={series} />`,
    },
    {
      name: "Logged hours against plan",
      description: "Draw what happened as bars and the plan as a dashed line on the same scale.",
      render: () => (
        <ComboChart
          aria-label="Logged and planned hours by week"
          data={[
            { label: "Week 1", values: { logged: 58, planned: 64 } },
            { label: "Week 2", values: { logged: 71, planned: 64 } },
            { label: "Week 3", values: { logged: 49, planned: 56 } },
          ]}
          series={[
            { id: "logged", label: "Logged", mark: "bar", tone: 1 },
            { id: "planned", label: "Planned", mark: "line", tone: 3, dashed: true },
          ]}
        />
      ),
      code: `<ComboChart
  aria-label="Logged and planned hours by week"
  data={[
    { label: "Week 1", values: { logged: 58, planned: 64 } },
    { label: "Week 2", values: { logged: 71, planned: 64 } },
    { label: "Week 3", values: { logged: 49, planned: 56 } },
  ]}
  series={[
    { id: "logged", label: "Logged", mark: "bar", tone: 1 },
    { id: "planned", label: "Planned", mark: "line", tone: 3, dashed: true },
  ]}
/>`,
    },
  ],
);
