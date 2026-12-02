"use client";

import { defineExamples } from "../../lib/examples";
import { EditorComposer } from "../../editor/composer";
import ModelChoice, { Choice, models } from "./model-picker.recipe";
import { ContextMeter } from "../context-meter/context-meter";
import { ModelPicker } from "./model-picker";

export const { meta, examples } = defineExamples(
  {
    component: "ModelPicker", category: "forms", status: "beta",
    description: "A compact model choice with vendor groups, search and keyboard selection.",
    whenToUse: ["A conversation can switch between available AI models.", "Draft P6: use server catalog shortLabel values after inline chips and reasoning UI receive approval."],
    whenNotToUse: ["Only one model is available; show its name as text."],
    keyboard: ["Enter / Space — open", "Arrow keys / type-ahead — find a model", "Enter — select", "Escape — close"],
    tokens: ["background-raised", "foreground-secondary", "border", "primary-subtle", "radius-pill"],
    related: ["Popover", "SearchField", "Button"],
    preview: () => <ModelChoice />,
    controls: { size: { type: "select", options: ["sm", "md"], default: "sm" }, disabled: { type: "boolean", default: false } },
    playground: ({ size, disabled }) => <ModelPicker models={models} value="sonnet" onChange={() => {}} defaultModel="sonnet" size={size as "sm" | "md"} disabled={disabled} />,
  },
  [
    { name: "Model choices", description: "Eight models across four vendors with search. The surrounding card owns the inset.", recipeFile: "model-picker.recipe.tsx", render: () => <ModelChoice />, code: `<Card padding="sm">\n  <ModelPicker models={models} value={modelId} onChange={setModelId} defaultModel="sonnet" />\n</Card>` },
    { name: "Medium trigger", description: "The earlier 32px trigger remains available for roomier toolbars.", render: () => <Choice size="md" />, code: `<ModelPicker models={models} value={modelId} onChange={setModelId} size="md" />` },
    { name: "Different selection", description: "The selected model appears in the quiet trigger.", render: () => <Choice initial="gemini" />, code: `<ModelPicker models={models} value="gemini" onChange={setModelId} />` },
    { name: "Loading", description: "A skeleton holds the menu while choices arrive.", render: () => <ModelPicker models={models} value="sonnet" onChange={() => {}} loading />, code: `<ModelPicker models={models} value={modelId} onChange={setModelId} loading />` },
    { name: "Short name in composer", description: "P6 draft, gated by inline chips and reasoning UI approval. The trigger uses the server catalog shortLabel, the menu and accessible name keep the full label; the context label appears from warning.", render: () => <div className="max-w-(--conversation-width)"><EditorComposer aria-label="Ask Rev" size="compact" hasDraft footer={{ left: <ModelPicker models={models} value="sonnet" onChange={() => {}} />, right: <ContextMeter value={85} label="~21k left" showLabel="from-warning" tooltipText="85% used" /> }} sendAction={{ label: "Send", onPress: () => {} }} /></div>, code: `<EditorComposer footer={{ left: <ModelPicker models={modelsFromServer} value={modelId} onChange={setModelId} />, right: <ContextMeter value={usage} label={remaining} showLabel="from-warning" tooltipText={usageText} /> }} />` },
  ],
);
