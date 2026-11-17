"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { EditorComposer } from "../../editor/composer";
import { ContextMeter } from "../context-meter/context-meter";
import { ModelPicker, type ModelOption } from "./model-picker";

const models: ModelOption[] = [
  { id: "sonnet", label: "Claude Sonnet 5 (2026-11)", shortLabel: "Claude Sonnet 5", vendor: "Anthropic", description: "Balanced speed and depth", contextLength: 200000, pricing: { inputPerMillion: 3, outputPerMillion: 15 } },
  { id: "opus", label: "Claude Opus", vendor: "Anthropic", contextLength: 200000, pricing: { inputPerMillion: 15, outputPerMillion: 75 } },
  { id: "gpt", label: "GPT", vendor: "OpenAI", contextLength: 128000, pricing: { inputPerMillion: 2, outputPerMillion: 8 } },
  { id: "gpt-mini", label: "GPT mini", vendor: "OpenAI", contextLength: 128000, pricing: { inputPerMillion: .2, outputPerMillion: .8 } },
  { id: "gemini", label: "Gemini Pro", vendor: "Google", contextLength: 1000000, pricing: { inputPerMillion: 2, outputPerMillion: 10 } },
  { id: "flash", label: "Gemini Flash", vendor: "Google", contextLength: 1000000, pricing: { inputPerMillion: .3, outputPerMillion: 1 } },
  { id: "mistral", label: "Mistral Large", vendor: "Mistral", contextLength: 128000, pricing: { inputPerMillion: 2, outputPerMillion: 6 } },
  { id: "small", label: "Mistral Small", vendor: "Mistral", contextLength: 128000, pricing: { inputPerMillion: .2, outputPerMillion: .6 } },
];

function Choice({ initial = "sonnet", size = "sm" }: { initial?: string; size?: "sm" | "md" }) {
  const [value, setValue] = useState(initial);
  return <ModelPicker models={models} value={value} onChange={setValue} defaultModel="sonnet" size={size} />;
}

export const { meta, examples } = defineExamples(
  {
    component: "ModelPicker", category: "forms", status: "beta",
    description: "A compact model choice with vendor groups, search and keyboard selection.",
    whenToUse: ["A conversation can switch between available AI models.", "Draft P6: use server catalog shortLabel values after inline chips and reasoning UI receive approval."],
    whenNotToUse: ["Only one model is available; show its name as text."],
    keyboard: ["Enter / Space — open", "Arrow keys / type-ahead — find a model", "Enter — select", "Escape — close"],
    tokens: ["background-raised", "foreground-secondary", "border", "primary-subtle", "radius-pill"],
    related: ["Popover", "SearchField", "Button"],
    preview: () => <Choice />,
    controls: { size: { type: "select", options: ["sm", "md"], default: "sm" }, disabled: { type: "boolean", default: false } },
    playground: ({ size, disabled }) => <ModelPicker models={models} value="sonnet" onChange={() => {}} defaultModel="sonnet" size={size as "sm" | "md"} disabled={disabled} />,
  },
  [
    { name: "Model choices", description: "Eight models across four vendors with search.", render: () => <Choice />, code: `<ModelPicker models={models} value={modelId} onChange={setModelId} defaultModel="sonnet" />` },
    { name: "Medium trigger", description: "The earlier 32px trigger remains available for roomier toolbars.", render: () => <Choice size="md" />, code: `<ModelPicker models={models} value={modelId} onChange={setModelId} size="md" />` },
    { name: "Different selection", description: "The selected model appears in the quiet trigger.", render: () => <Choice initial="gemini" />, code: `<ModelPicker models={models} value="gemini" onChange={setModelId} />` },
    { name: "Loading", description: "A skeleton holds the menu while choices arrive.", render: () => <ModelPicker models={models} value="sonnet" onChange={() => {}} loading />, code: `<ModelPicker models={models} value={modelId} onChange={setModelId} loading />` },
    { name: "Short name in composer", description: "P6 draft, gated by inline chips and reasoning UI approval. The trigger uses the server catalog shortLabel, the menu and accessible name keep the full label; the context label appears from warning.", render: () => <div className="max-w-(--conversation-width)"><EditorComposer aria-label="Ask Rev" size="compact" hasDraft footer={{ left: <ModelPicker models={models} value="sonnet" onChange={() => {}} />, right: <ContextMeter value={85} label="~21k left" showLabel="from-warning" tooltipText="85% used" /> }} sendAction={{ label: "Send", onPress: () => {} }} /></div>, code: `<EditorComposer footer={{ left: <ModelPicker models={modelsFromServer} value={modelId} onChange={setModelId} />, right: <ContextMeter value={usage} label={remaining} showLabel="from-warning" tooltipText={usageText} /> }} />` },
  ],
);
