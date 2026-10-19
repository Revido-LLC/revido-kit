"use client";

import { TrendingUp } from "lucide-react";
import { defineExamples } from "../../lib/examples";
import { StatCard } from "./stat-card";

export const { meta, examples } = defineExamples(
  {
    preview: () => <StatCard label="Pipeline" value="$128k" detail="12 open deals" className="w-full" />,
    component: "StatCard",
    category: "data-display",
    status: "stable",
    description: "Labelled metric on a Card — pipeline totals, forecast, overdue counts.",
    whenToUse: ["PageSummary metrics, dashboard KPI strips, report headlines."],
    whenNotToUse: [
      "Interactive cards that open a record — use Card variant=\"interactive\".",
      "Long prose or lists — StatCard is for one number.",
    ],
    tokens: ["card", "foreground-tertiary", "radius-card", "shadow-card"],
    related: ["Card", "PageSummary", "Badge"],
    controls: {
      label: { type: "text", default: "Pipeline" },
      value: { type: "text", default: "$128k" },
      detail: { type: "text", default: "12 open deals" },
    },
    playground: ({ label, value, detail }) => (
      <StatCard label={label} value={value} detail={detail} icon={TrendingUp} className="w-56" />
    ),
  },
  [
    {
      name: "Metrics row",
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
  ],
);
