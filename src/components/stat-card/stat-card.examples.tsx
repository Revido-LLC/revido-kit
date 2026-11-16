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
    keyboard: ["The metric card itself is not a focus stop. Tab reaches StatCardAction when present; Enter or Space activates its button, and Enter follows its link."],
    subcomponents: ["StatCardAction"],
    category: "data-display",
    status: "stable",
    description: "Labelled metric on a Card — pipeline totals, forecast, overdue counts.",
    whenToUse: ["PageSummary metrics, dashboard KPI strips, report headlines."],
    whenNotToUse: [
      "Interactive cards that open a record — use Card variant=\"interactive\".",
      "Long prose or lists — StatCard is for one number.",
      "Primary page actions — use Button, not StatCardAction.",
    ],
    tokens: ["card", "foreground-tertiary", "primary-text", "radius-card", "shadow-card"],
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
      name: "Metrics row",
      description: "Shows metrics row with StatCard. Use it for pageSummary metrics, dashboard KPI strips, report headlines.",
      render: () => (
        <div className="grid w-full max-w-2xl grid-cols-3 gap-3">
          <StatCard label="Pipeline" value="$128k" detail="12 open" />
          <StatCard label="Won (MTD)" value="$42k" detail="+8%" valueClassName="text-success" />
          <StatCard label="Overdue" value="3" detail="Need follow-up" valueClassName="text-destructive" />
        </div>
      ),
      code: `<StatCard label="Pipeline" value="$128k" detail="12 open" />
<StatCard label="Won (MTD)" value="$42k" detail="+8%" valueClassName="text-success" />`,
    },
    {
      name: "Aligned footer actions",
      description: "Shows aligned footer actions with StatCard. Use it for pageSummary metrics, dashboard KPI strips, report headlines.",
      render: () => (
        <div className="grid w-full max-w-2xl grid-cols-3 gap-3">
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
