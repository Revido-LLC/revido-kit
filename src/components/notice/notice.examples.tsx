"use client";

import { defineExamples } from "../../lib/examples";
import { Notice } from "./notice";

export const { meta, examples } = defineExamples({
  component: "Notice", category: "feedback", status: "stable",
  keyboard: ["Tab reaches the optional action button or link; Enter or Space activates a button, and Enter follows a link."],
  description: "Compact regional icon-and-text notice with an optional action for record rails.",
  whenToUse: ["Short persistent exceptions or context next to the affected record.", "One page-level notice that asks for an action (emphasis=\"strong\")."],
  whenNotToUse: ["Supporting paragraphs or disclosure — use Callout.", "Transient feedback — use Toast."],
  tokens: ["warning", "warning-subtle", "info", "info-subtle", "radius-control"],
  related: ["Callout", "InlineStatus"],
  preview: () => <Notice tone="warning">Review discrepancy</Notice>,
}, [
  { name: "Tones",
  description: "Compares the semantic tones of Notice. Use it for short persistent exceptions or context next to the affected record.", render: () => <div className="flex flex-col gap-2">{(["neutral", "primary", "info", "success", "warning", "danger"] as const).map(tone => <Notice key={tone} tone={tone}>{tone === "warning" ? "Review discrepancy" : `${tone} notice`}</Notice>)}</div>, code: `<Notice tone="warning">Review discrepancy</Notice>` },
  { name: "Separate inline action",
  description: "Shows separate inline action with Notice. Use it for short persistent exceptions or context next to the affected record.", render: () => <Notice tone="primary" actionLayout="separate" showIcon={false} action={{label:"Undo",onPress:()=>{}}}>Sending in 5 seconds</Notice>, code: `<Notice actionLayout="separate" showIcon={false} action={{label:"Undo",onPress:cancel}}>Sending in 5 seconds</Notice>` },
  { name: "Review action",
  description: "Shows review action with Notice. Use it for short persistent exceptions or context next to the affected record.", render: () => <Notice tone="warning" action={{ label: "Review", href: "#review" }}>Review discrepancy</Notice>, code: `<Notice tone="warning" action={{ label: "Review", onPress: openReview }}>Review discrepancy</Notice>` },
  { name: "Strong, page-level",
  description: "Shows strong page-level emphasis with Notice. Use it for one notice per page that asks the reader to act; the action is a separate button that drops below the sentence in a narrow container.", render: () => <div className="flex flex-col gap-3"><Notice emphasis="strong" tone="warning" action={{ label: "Go to Billing", href: "#billing" }}>Not linked to Tally: invoices from Tally cannot show this Client yet.</Notice><Notice emphasis="strong" tone="info">Invoices sync from Tally every hour.</Notice></div>, code: `<Notice emphasis="strong" tone="warning" action={{ label: "Go to Billing", href: "/billing" }}>Not linked to Tally: invoices from Tally cannot show this Client yet.</Notice>` },
]);
