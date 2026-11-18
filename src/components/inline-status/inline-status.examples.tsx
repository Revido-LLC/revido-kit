"use client";

import { defineExamples } from "../../lib/examples";
import { Meter } from "../meter/meter";
import { InlineStatus } from "./inline-status";

export const { meta, examples } = defineExamples({
  component: "InlineStatus",
  keyboard: ["The status adds no focus stop; its text or tooltip is read with the surrounding content."], category: "data-display", status: "stable",
  description: "Small tone-and-icon text inside captions, with optional source detail on focus or hover.",
  whenToUse: ["Measurement coverage and quiet status inside a Meter caption."],
  whenNotToUse: ["Standalone categories — use Badge.", "Problems requiring attention — use Notice."],
  tokens: ["foreground-tertiary", "warning", "success", "destructive", "info"],
  related: ["Meter", "Badge", "Notice"],
  preview: () => <InlineStatus tone="warning">Partial · 8 missing</InlineStatus>,
}, [
  { name: "Tones",
  description: "Compares the semantic tones of InlineStatus. Use it for measurement coverage and quiet status inside a Meter caption.", render: () => <div className="flex flex-wrap gap-3">{(["neutral", "primary", "success", "warning", "danger", "info"] as const).map(tone => <InlineStatus key={tone} tone={tone}>{tone}</InlineStatus>)}</div>, code: `<InlineStatus tone="success">Measurements complete</InlineStatus>` },
  { name: "Meter caption",
  description: "Shows meter caption with InlineStatus. Use it for measurement coverage and quiet status inside a Meter caption.", render: () => <Meter label="Planned progress" value={11} size="sm" showHeader={false} details="11% of items complete" trailing={<InlineStatus tone="warning" tooltip="Eight delivery items have no confirmed measurement.">Partial · 8 missing</InlineStatus>} />, code: `<Meter label="Planned progress" value={11} size="sm" showHeader={false} details="11% of items complete" trailing={<InlineStatus tone="warning" tooltip="Eight items are missing measurements.">Partial · 8 missing</InlineStatus>} />` },
]);
