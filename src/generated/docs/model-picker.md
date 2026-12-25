# ModelPicker

> A compact model choice with vendor groups, search and keyboard selection.

- Status: **beta**
- Category: Forms
- Import: `import { ModelPicker } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/model-picker

Compact model choice for a conversation toolbar. Use when an application
offers several models; a fixed model needs only a text label.

## When to use

- A conversation can switch between available AI models.
- Draft P6: use server catalog shortLabel values after inline chips and reasoning UI receive approval.

## When not to use

- Only one model is available; show its name as text.

## Keyboard

- Enter / Space — open
- Arrow keys / type-ahead — find a model
- Enter — select
- Escape — close

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `models` (required) | `ModelOption[]` |  | Choices in display order. |
| `onChange` (required) | `(id: string) => void` |  | Called with the selected model ID. |
| `value` (required) | `string` |  | Selected model ID. |
| `contextLabel` | `((amount: string) => string)` | `` (amount) => `${amount} context` `` | Formats the context line. Pass a translation for non-English UIs. |
| `defaultLabel` | `string` | `"Default"` | Badge for the default model. Pass a translation for non-English UIs. |
| `defaultModel` | `string` |  | Model ID marked as the default choice. |
| `disabled` | `boolean` | `false` | Disables opening and selection. |
| `emptyLabel` | `string` | `"No models match"` | Empty search result. Pass a translation for non-English UIs. |
| `listLabel` | `string` | `"Models"` | Accessible name of the choice list. Pass a translation for non-English UIs. |
| `loading` | `boolean` | `false` | Shows a skeleton inside the picker. |
| `loadingLabel` | `string` | `"Loading models…"` | Loading status. Pass a translation for non-English UIs. |
| `priceLabel` | `((input: string, output: string) => string)` | `` (input, output) => `$${input} / $${output} per M` `` | Formats the input/output prices. Pass a translation for non-English UIs. |
| `searchLabel` | `string` | `"Search models"` | Search label and placeholder. Pass a translation for non-English UIs. |
| `selectLabel` | `string` | `"Select model"` | Fallback when no value matches. Pass a translation for non-English UIs. |
| `size` | `ControlSize` | `"sm"` | Small toolbar or standard trigger. |
| `triggerLabel` | `((label: string) => string)` | `` (label) => `Model: ${label}` `` | Accessible trigger name. Pass a translation for non-English UIs. |
| `variant` | `ControlVariant` | `"ghost"` | Visual treatment for the model picker; choose the variant that matches its context and emphasis. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Model choices

Eight models across four vendors with search. The surrounding card owns the inset.

Runnable example

```tsx
"use client";

import { useState } from "react";
import { Card, ModelPicker, type ModelOption } from "@revido/kit";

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
```

### Medium trigger

The earlier 32px trigger remains available for roomier toolbars.

Usage fragment · Supply the application values shown below.

```tsx
<ModelPicker models={models} value={modelId} onChange={setModelId} size="md" />
```

### Different selection

The selected model appears in the quiet trigger.

Usage fragment · Supply the application values shown below.

```tsx
<ModelPicker models={models} value="gemini" onChange={setModelId} />
```

### Loading

A skeleton holds the menu while choices arrive.

Usage fragment · Supply the application values shown below.

```tsx
<ModelPicker models={models} value={modelId} onChange={setModelId} loading />
```

### Short name in composer

P6 draft, gated by inline chips and reasoning UI approval. The trigger uses the server catalog shortLabel, the menu and accessible name keep the full label; the context label appears from warning.

Usage fragment · Supply the application values shown below.

```tsx
<EditorComposer footer={{ left: <ModelPicker models={modelsFromServer} value={modelId} onChange={setModelId} />, right: <ContextMeter value={usage} label={remaining} showLabel="from-warning" tooltipText={usageText} /> }} />
```

## Tokens

- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--primary-subtle` — Tinted accent background (badges, highlights). (oklch(0.548 0.205 269.41 / 10%) / dark oklch(0.548 0.205 269.41 / 20%))
- `--radius-button` — Buttons, icon buttons, segmented tabs and button toolbars. A full pill unless the theme sets radius.button. (9999px)
- `--radius-badge` — Badges, tags and chips. A full pill unless the theme sets radius.badge. (9999px)
- `--radius-pill` — Parts that are round in every theme: avatars, counts, switches, sliders, calendar days and progress bars. (9999px)

## Related

- [Popover](https://kit.revido.co/components/popover.md)
- [SearchField](https://kit.revido.co/components/search-field.md)
- [Button](https://kit.revido.co/components/button.md)

## Agent readiness

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "models": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "description": "Stable application model ID."
          },
          "label": {
            "type": "string",
            "description": "Model name shown in the trigger and menu."
          },
          "shortLabel": {
            "type": "string",
            "description": "Short name for the trigger and grouped conversation meta; the full label stays in the menu and accessible name."
          },
          "vendor": {
            "type": "string",
            "description": "Vendor name used as the group heading."
          },
          "description": {
            "type": "string",
            "description": "Optional short explanation for the model."
          },
          "contextLength": {
            "type": "number",
            "description": "Maximum context window in tokens."
          },
          "pricing": {
            "type": "object",
            "properties": {
              "inputPerMillion": {
                "type": "number"
              },
              "outputPerMillion": {
                "type": "number"
              }
            },
            "required": [
              "inputPerMillion",
              "outputPerMillion"
            ],
            "additionalProperties": false,
            "description": "Prices in the application's display currency, per million tokens."
          },
          "badge": {
            "type": "string",
            "description": "Optional application-supplied badge text."
          }
        },
        "required": [
          "id",
          "label",
          "vendor"
        ],
        "additionalProperties": false
      },
      "description": "Choices in display order."
    },
    "value": {
      "type": "string",
      "description": "Selected model ID."
    },
    "defaultModel": {
      "type": "string",
      "description": "Model ID marked as the default choice."
    },
    "loading": {
      "type": "boolean",
      "description": "Shows a skeleton inside the picker.",
      "default": false
    },
    "disabled": {
      "type": "boolean",
      "description": "Disables opening and selection.",
      "default": false
    },
    "size": {
      "type": "string",
      "enum": [
        "sm",
        "md",
        "lg",
        "compact"
      ],
      "description": "Small toolbar or standard trigger.",
      "default": "sm"
    },
    "variant": {
      "type": "string",
      "enum": [
        "default",
        "subtle",
        "ghost"
      ],
      "description": "Visual treatment for the model picker; choose the variant that matches its context and emphasis.",
      "default": "ghost"
    },
    "triggerLabel": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
      "description": "Accessible trigger name. Pass a translation for non-English UIs."
    },
    "selectLabel": {
      "type": "string",
      "description": "Fallback when no value matches. Pass a translation for non-English UIs.",
      "default": "Select model"
    },
    "searchLabel": {
      "type": "string",
      "description": "Search label and placeholder. Pass a translation for non-English UIs.",
      "default": "Search models"
    },
    "emptyLabel": {
      "type": "string",
      "description": "Empty search result. Pass a translation for non-English UIs.",
      "default": "No models match"
    },
    "loadingLabel": {
      "type": "string",
      "description": "Loading status. Pass a translation for non-English UIs.",
      "default": "Loading models…"
    },
    "defaultLabel": {
      "type": "string",
      "description": "Badge for the default model. Pass a translation for non-English UIs.",
      "default": "Default"
    },
    "contextLabel": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
      "description": "Formats the context line. Pass a translation for non-English UIs."
    },
    "priceLabel": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
      "description": "Formats the input/output prices. Pass a translation for non-English UIs."
    },
    "listLabel": {
      "type": "string",
      "description": "Accessible name of the choice list. Pass a translation for non-English UIs.",
      "default": "Models"
    },
    "children": {
      "x-kit": "node"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "required": [
    "models",
    "value"
  ]
}
```

### Events

```json
[
  {
    "name": "onChange",
    "payload": {
      "type": "string"
    }
  }
]
```

## Candidates

- `model-picker/model-choices` — Eight models across four vendors with search. The surrounding card owns the inset. (documented: Prop models is not a literal or binding.)

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `triggerLabel` — Function/render prop requires application code; it is not a literal or binding.
- `contextLabel` — Function/render prop requires application code; it is not a literal or binding.
- `priceLabel` — Function/render prop requires application code; it is not a literal or binding.
