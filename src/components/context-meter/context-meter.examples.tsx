import { defineExamples } from "../../lib/examples";
import { ContextMeter } from "./context-meter";

export const { meta, examples } = defineExamples(
  {
    component: "ContextMeter",
    keyboard: ["The meter adds no keyboard action; its labelled value is exposed to assistive technology."], category: "data-display", status: "beta",
    description: "A small, labelled gauge for conversation context usage with warning and danger thresholds.",
    whenToUse: ["Show remaining context beside a chat model choice."],
    whenNotToUse: ["A full progress summary is needed; use Meter."],
    tokens: ["border-strong", "primary", "warning", "destructive", "foreground-tertiary"],
    related: ["Meter", "Tooltip", "ModelPicker"],
    preview: () => <ContextMeter value={12} label="21k left" accessibleLabel="Context used" tooltipText="3k used of 24k" />,
    controls: { value: { type: "number", default: 42, min: 0, max: 100 }, label: { type: "text", default: "14k left" } },
    playground: ({ value, label }) => <ContextMeter value={value} label={label} accessibleLabel="Context used" tooltipText={`${value}% used`} />,
  },
  [
    { name: "Room to work", description: "Primary arc with a visible track; P6 hides the text below the warning threshold.", render: () => <ContextMeter value={12} label="21k left" showLabel="from-warning" accessibleLabel="Context used" tooltipText="3k used of 24k" />, code: `<ContextMeter value={12} label="21k left" showLabel="from-warning" accessibleLabel="Context used" tooltipText="3k used of 24k" />` },
    { name: "Approaching limit", description: "Warning begins at 80 percent.", render: () => <ContextMeter value={80} label="5k left" accessibleLabel="Context used" tooltipText="19.2k used of 24k" />, code: `<ContextMeter value={80} label="5k left" accessibleLabel="Context used" tooltipText="19.2k used of 24k" />` },
    { name: "Nearly full", description: "Danger begins at 95 percent.", render: () => <ContextMeter value={96} label="1k left" accessibleLabel="Context used" tooltipText="23k used of 24k" />, code: `<ContextMeter value={96} label="1k left" accessibleLabel="Context used" tooltipText="23k used of 24k" />` },
    { name: "Estimating", description: "Unknown usage while the app calculates it.", render: () => <ContextMeter value={null} loading tooltipText="" />, code: `<ContextMeter value={null} loading tooltipText="" />` },
  ],
);
