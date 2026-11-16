"use client";

import { Inbox } from "lucide-react";
import { defineExamples } from "../../lib/examples";
import { Icon } from "../icon";
import { CountChip } from "./count-chip";

export const { meta, examples } = defineExamples({
  component: "CountChip",
  keyboard: ["The count chip has no focus stop; its count is read with the surrounding content."], category: "data-display", status: "stable",
  description: "Readable count pill for tabs, nav items and section headers, with a solid attention tone and an icon overlay.",
  whenToUse: ["Counts beside a label (tabs, nav, section headers).", "Unread or needs-action totals on an icon (overlay)."],
  whenNotToUse: ["Status or category labels — use Badge.", "Headline metrics — use StatCard."],
  tokens: ["primary", "primary-foreground", "background-active", "foreground-secondary"], related: ["Badge", "Tabs", "Sidebar"],
  preview: () => <div className="flex items-center gap-3"><CountChip count={7} /><CountChip count={128} tone="attention" /></div>,
}, [
  { name: "Tones",
  description: "Compares the semantic tones of CountChip. Use it for counts beside a label (tabs, nav, section headers).", render: () => <div className="flex items-center gap-3"><CountChip count={0} /><CountChip count={12} /><CountChip count={3} tone="attention" /><CountChip count={1234} tone="attention" /></div>, code: `<CountChip count={12} />\n<CountChip count={unread} tone="attention" />` },
  { name: "Icon overlay",
  description: "Shows icon overlay with CountChip. Use it for counts beside a label (tabs, nav, section headers).", render: () => <span className="relative inline-flex size-(--size-step-8) items-center justify-center"><Icon as={Inbox} /><CountChip count={128} tone="attention" overlay /></span>, code: `<span className="relative"><Icon as={Inbox} /><CountChip count={unread} tone="attention" overlay /></span>` },
]);
