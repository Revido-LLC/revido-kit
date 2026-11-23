"use client";

import { useState } from "react";
import { Card, ModelPicker, type ModelOption } from "@revido-llc/kit";

export const models: ModelOption[] = [
  { id: "sonnet", label: "Claude Sonnet 5 (2026-11)", shortLabel: "Claude Sonnet 5", vendor: "Anthropic", description: "Balanced speed and depth", contextLength: 200000, pricing: { inputPerMillion: 3, outputPerMillion: 15 } },
  { id: "opus", label: "Claude Opus", vendor: "Anthropic", contextLength: 200000, pricing: { inputPerMillion: 15, outputPerMillion: 75 } },
  { id: "gpt", label: "GPT", vendor: "OpenAI", contextLength: 128000, pricing: { inputPerMillion: 2, outputPerMillion: 8 } },
  { id: "gpt-mini", label: "GPT mini", vendor: "OpenAI", contextLength: 128000, pricing: { inputPerMillion: .2, outputPerMillion: .8 } },
  { id: "gemini", label: "Gemini Pro", vendor: "Google", contextLength: 1000000, pricing: { inputPerMillion: 2, outputPerMillion: 10 } },
  { id: "flash", label: "Gemini Flash", vendor: "Google", contextLength: 1000000, pricing: { inputPerMillion: .3, outputPerMillion: 1 } },
  { id: "mistral", label: "Mistral Large", vendor: "Mistral", contextLength: 128000, pricing: { inputPerMillion: 2, outputPerMillion: 6 } },
  { id: "small", label: "Mistral Small", vendor: "Mistral", contextLength: 128000, pricing: { inputPerMillion: .2, outputPerMillion: .6 } },
];

export function Choice({ initial = "sonnet", size = "sm" }: { initial?: string; size?: "sm" | "md" }) {
  const [value, setValue] = useState(initial);
  return <ModelPicker models={models} value={value} onChange={setValue} defaultModel="sonnet" size={size} />;
}


export default function ModelChoice() {
  return <Card padding="sm"><Choice /></Card>;
}
