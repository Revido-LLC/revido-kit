"use client";

import { TrendingUp } from "lucide-react";
import { defineExamples } from "../../lib/examples";
import { StatCard, StatCardAction } from "./stat-card";

export const { meta, examples } = defineExamples(
  {
    preview: () => (
      <StatCard
        label="Receivables"
        value="$73.5k"
        detail="12 open"
        action={<StatCardAction onPress={() => undefined}>View outstanding</StatCardAction>}
        className="w-full"
      />
    ),
    component: "StatCard",
    samples: {
      StatCardAction: `<StatCard label="Open invoices" value="12" action={<StatCardAction href="/invoices">View all</StatCardAction>} />`,
    },
    keyboard: ["The metric card itself is not a focus stop. Tab reaches StatCardAction when present; Enter or Space activates its button, and Enter follows its link."],
    subcomponents: ["StatCardAction"],
    category: "data-display",
    status: "stable",
    description: "Labelled metric on a Card — pipeline totals, forecast, overdue counts.",
    whenToUse: ["PageSummary metrics, dashboard KPI strips, report headlines."],
    whenNotToUse: [
      "Interactive cards that open a record — use Card variant=\"interactive\". A metric that opens its list is a StatCard with `pressable`.",
      "Long prose or lists — StatCard is for one number.",
      "Primary page actions — use Button, not StatCardAction.",
    ],
    tokens: ["card", "foreground-secondary", "foreground-tertiary", "primary-text", "radius-card", "shadow-card"],
    related: ["Card", "PageSummary", "Badge", "Button", "StatCardAction"],
    controls: {
      label: { type: "text", default: "Pipeline" },
      value: { type: "text", default: "$128k" },
      detail: { type: "text", default: "12 open deals" },
    },
    playground: ({ label, value, detail }) => (
      <StatCard
        label={label}
        value={value}
        detail={detail}
        action={<StatCardAction onPress={() => undefined}>View pipeline</StatCardAction>}
        icon={TrendingUp}
        className="w-(--size-step-56)"
      />
    ),
  },
  [
    {
      name: "Pressable cards",
      description: "With `pressable` the whole card goes where its action goes: one link for the keyboard, the card shows a hover border. Use it for dashboard tiles that each open a list.",
      render: () => (
        <div className="grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-3">
          <StatCard pressable label="Orders to process" value="13" detail="6 need attention" action={<StatCardAction href="#orders">Process orders</StatCardAction>} />
          <StatCard pressable label="Open quotes" value="3" detail="1 waits for your decision" action={<StatCardAction href="#quotes">View open quotes</StatCardAction>} />
          <StatCard pressable label="Planned pickups" value="2" action={<StatCardAction href="#pickups">View pickups</StatCardAction>} />
        </div>
      ),
      code: `<StatCard
  pressable
  label="Orders to process"
  value="13"
  action={<StatCardAction href="/orders">Process orders</StatCardAction>}
/>`,
    },
    {
      name: "Metrics row",
      description: "Shows metrics row with StatCard. Use it for pageSummary metrics, dashboard KPI strips, report headlines.",
      render: () => (
        <div className="grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-3">
          <StatCard label="Pipeline" value="$128k" detail="12 open" />
          <StatCard label="Won (MTD)" value="$42k" detail="+8%" valueClassName="text-success" />
          <StatCard label="Overdue" value="3" detail="Need follow-up" valueClassName="text-destructive" />
        </div>
      ),
      code: `<StatCard label="Pipeline" value="$128k" detail="12 open" />
<StatCard label="Won (MTD)" value="$42k" detail="+8%" valueClassName="text-success" />`,
    },
    {
      name: "In a narrow place",
      description: "A number stays whole: it gets smaller where the card has no room for it at full size.",
      render: () => (
        <div className="flex max-w-full flex-wrap items-start gap-3">
          <StatCard className="w-(--size-step-60)" label="Revenue" value="€1.284.500,00" />
          <StatCard className="w-(--size-step-40)" label="Revenue" value="€1.284.500,00" />
        </div>
      ),
      code: `<StatCard label="Revenue" value="€1.284.500,00" />`,
    },
    {
      name: "Aligned footer actions",
      description: "Shows aligned footer actions with StatCard. Use it for pageSummary metrics, dashboard KPI strips, report headlines.",
      render: () => (
        <div className="grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-3">
          <StatCard
            label="Receivables"
            value="$73.5k"
            detail="12 open"
            action={<StatCardAction onPress={() => undefined}>View outstanding</StatCardAction>}
          />
          <StatCard
            label="Paid"
            value="$42k"
            action={<StatCardAction onPress={() => undefined}>View paid</StatCardAction>}
          />
          <StatCard
            label="Invoices"
            value="18"
            detail="Across filters"
            action={<StatCardAction href="/invoices">View invoices</StatCardAction>}
          />
        </div>
      ),
      code: `<StatCard
  label="Receivables"
  value="$73.5k"
  detail="12 open"
  action={<StatCardAction onPress={openOutstanding}>View outstanding</StatCardAction>}
/>`,
    },
  ],
);
