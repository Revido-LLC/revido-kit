"use client";

import { defineExamples } from "../../lib/examples";
import { Notice } from "./notice";

export const { meta, examples } = defineExamples({
  component: "Notice", category: "feedback", status: "stable",
  description: "Compact regional icon-and-text notice with an optional action for record rails.",
  whenToUse: ["Short persistent exceptions or context next to the affected record."],
  whenNotToUse: ["Supporting paragraphs or disclosure — use Callout.", "Transient feedback — use Toast."],
  tokens: ["warning", "warning-subtle", "info", "info-subtle", "radius-control"],
  related: ["Callout", "InlineStatus"],
  preview: () => <Notice tone="warning">Review discrepancy</Notice>,
}, [
  { name: "Tones", render: () => <div className="space-y-2">{(["neutral", "info", "success", "warning", "danger"] as const).map(tone => <Notice key={tone} tone={tone}>{tone === "warning" ? "Review discrepancy" : `${tone} notice`}</Notice>)}</div>, code: `<Notice tone="warning">Review discrepancy</Notice>` },
  { name: "Review action", render: () => <Notice tone="warning" action={{ label: "Review", href: "#review" }}>Review discrepancy</Notice>, code: `<Notice tone="warning" action={{ label: "Review", onPress: openReview }}>Review discrepancy</Notice>` },
]);
