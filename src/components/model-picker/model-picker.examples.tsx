"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { EditorComposer } from "../../editor/composer";
import ModelChoice, { Choice, models } from "./model-picker.recipe";
import { ContextMeter } from "../context-meter/context-meter";
import { ModelPicker } from "./model-picker";

function PlaygroundPicker({ size, disabled }: { size: "sm" | "md"; disabled: boolean }) {
  const [model, setModel] = useState("sonnet");
  return <ModelPicker models={models} value={model} onChange={setModel} defaultModel="sonnet" size={size} disabled={disabled} />;
}

function LoadingPicker() {
  const [model, setModel] = useState("sonnet");
  return <ModelPicker models={models} value={model} onChange={setModel} loading />;
}

function ComposerDemo() {
  const [model, setModel] = useState("sonnet");
  const [sent, setSent] = useState(0);
  return (
    <div className="flex max-w-(--conversation-width) flex-col gap-2">
      <EditorComposer
        aria-label="Ask the assistant"
        size="compact"
        hasDraft
        footer={{ left: <ModelPicker models={models} value={model} onChange={setModel} />, right: <ContextMeter value={85} label="~21k left" showLabel="from-warning" tooltipText="85% used" /> }}
        sendAction={{ label: "Send", onPress: () => setSent((count) => count + 1) }}
      />
      <p role="status" className="text-body text-foreground-secondary">{sent ? `Sent ${sent} message${sent === 1 ? "" : "s"}.` : "Choose a model, then send."}</p>
    </div>
  );
}

export const { meta, examples } = defineExamples(
  {
    component: "ModelPicker",
    samples: {
      ModelPicker: `const [model, setModel] = useState("fast");

<ModelPicker
  value={model}
  onChange={setModel}
  models={[
    { id: "fast", label: "Fast", vendor: "Example", description: "Short questions" },
    { id: "thorough", label: "Thorough", vendor: "Example", description: "Long documents" },
  ]}
/>`,
    }, category: "forms", status: "beta",
    description: "A compact model choice with vendor groups, search and keyboard selection.",
    whenToUse: ["A conversation can switch between available AI models.", "Draft P6: use server catalog shortLabel values after inline chips and reasoning UI receive approval."],
    whenNotToUse: ["Only one model is available; show its name as text."],
    keyboard: ["Enter / Space — open", "Arrow keys / type-ahead — find a model", "Enter — select", "Escape — close"],
    tokens: ["background-raised", "foreground-secondary", "border", "primary-subtle", "radius-button", "radius-badge", "radius-pill"],
    related: ["Popover", "SearchField", "Button"],
    preview: () => <ModelChoice />,
    controls: { size: { type: "select", options: ["sm", "md"], default: "sm" }, disabled: { type: "boolean", default: false } },
    playground: ({ size, disabled }) => <PlaygroundPicker size={size as "sm" | "md"} disabled={disabled} />,
  },
  [
    { name: "Model choices", description: "Eight models across four vendors with search. The surrounding card owns the inset.", recipeFile: "model-picker.recipe.tsx", render: () => <ModelChoice />, code: `<Card padding="sm">\n  <ModelPicker models={models} value={modelId} onChange={setModelId} defaultModel="sonnet" />\n</Card>` },
    { name: "Medium trigger", description: "The earlier 32px trigger remains available for roomier toolbars.", render: () => <Choice size="md" />, code: `<ModelPicker models={models} value={modelId} onChange={setModelId} size="md" />` },
    { name: "Different selection", description: "The selected model appears in the quiet trigger.", render: () => <Choice initial="gemini" />, code: `<ModelPicker models={models} value="gemini" onChange={setModelId} />` },
    { name: "Loading", description: "A skeleton holds the menu while choices arrive.", render: () => <LoadingPicker />, code: `<ModelPicker models={models} value={modelId} onChange={setModelId} loading />` },
    { name: "Short name in composer", description: "P6 draft, gated by inline chips and reasoning UI approval. The trigger uses the server catalog shortLabel, the menu and accessible name keep the full label; the context label appears from warning.", render: () => <ComposerDemo />, code: `<EditorComposer footer={{ left: <ModelPicker models={modelsFromServer} value={modelId} onChange={setModelId} />, right: <ContextMeter value={usage} label={remaining} showLabel="from-warning" tooltipText={usageText} /> }} />` },
  ],
);
