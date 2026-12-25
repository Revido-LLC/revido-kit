# StepDots

> Compact dot or line sequence indicator with roving-tabindex navigation and agent step control.

- Status: **beta**
- Category: Navigation
- Import: `import { StepDots } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/step-dots

Compact dot or line sequence indicator with roving-tabindex keyboard navigation
for onboarding tours, multi-slide carousels, and preview carousels.
Use Steps or TierStepper for named labelled milestones, and Pagination for tables.

## When to use

- Onboarding carousels, feature walkthroughs, and multi-slide previews.
- Wrap with AgentStepDots when agents can jump directly to a one-based step.

## When not to use

- Named multi-stage workflows — use Steps or TierStepper.
- Paginated tables or feeds — use Pagination or CursorPagination.

## Keyboard

- ArrowLeft / ArrowRight — move between steps cleanly in LTR and RTL layouts.
- Home / End — jump to the first or last step.
- Enter / Space — activate the focused step.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `count` (required) | `number` |  | Total steps in the sequence; renders nothing when `count <= 1`. |
| `defaultStep` | `number` | `1` | Initial one-based active step when uncontrolled. |
| `framed` | `boolean` | `false` | Wraps the indicators in a translucent raised pill surface for overlaying media or cards. |
| `isDisabled` | `boolean` | `false` | Disables step switching while preserving current step indication. |
| `label` | `string` | `"Steps"` | Accessible label for the navigation landmark. |
| `onStepChange` | `((step: number) => void)` |  | Called with the one-based step when the user or agent activates another step. |
| `size` | `StepDotsSize` | `"md"` | Indicator scale. |
| `step` | `number` |  | Controlled one-based active step. |
| `stepLabels` | `readonly string[]` |  | Optional accessible names per step; falls back to localized `"Step {current} of {total}"`. |
| `variant` | `StepDotsVariant` | `"dots"` | Visual indicator style: compact circular `"dots"` or horizontal `"lines"`. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Variants and framed

Dots and lines across compact and default sizes, with an optional translucent framed pill.

Usage fragment · Supply the application values shown below.

```tsx
<StepDots count={4} defaultStep={2} />
<StepDots count={4} defaultStep={2} variant="lines" />
<StepDots count={4} defaultStep={1} framed />
```

### Named labels

Per-step accessible labels describe slides or onboarding stages unambiguously.

Usage fragment · Supply the application values shown below.

```tsx
<StepDots count={3} defaultStep={2} stepLabels={["Connect workspace", "Configure webhooks", "Verify events"]} />
```

## Tokens

- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--background-active` — Pressed / current-page state layer (e.g. active sidebar item). (oklch(0.13 0.0044 75 / 11%) / dark oklch(1 0 75 / 14%))
- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--foreground-quaternary` — Disabled text and decorative icons only. Fails AA on purpose: never use it for text someone must read. (oklch(0.6 0.0077 75) / dark oklch(0.5 0.008 75))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--shadow-card` — Card elevation, scaled by the theme's shadow.card. Light only — dark cards separate by lightness + border. (0 1px 2px 0px oklch(0.25 0.02 75 / 6%), 0 1px 3px 0px oklch(0.25 0.02 75 / 8%) / dark 0 0 #0000)
- `--radius-pill` — Parts that are round in every theme: avatars, counts, switches, sliders, calendar days and progress bars. (9999px)

## Related

- [Steps](https://kit.revido.co/components/steps.md)
- [TierStepper](https://kit.revido.co/components/tier-stepper.md)
- [Pagination](https://kit.revido.co/components/pagination.md)

## Agent readiness

- Readiness: **agent-actionable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "count": {
      "type": "number",
      "description": "Total steps in the sequence; renders nothing when `count <= 1`."
    },
    "step": {
      "type": "number",
      "description": "Controlled one-based active step."
    },
    "defaultStep": {
      "type": "number",
      "description": "Initial one-based active step when uncontrolled.",
      "default": 1
    },
    "label": {
      "type": "string",
      "description": "Accessible label for the navigation landmark.",
      "default": "Steps"
    },
    "stepLabels": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "Optional accessible names per step; falls back to localized `\"Step {current} of {total}\"`."
    },
    "variant": {
      "type": "string",
      "enum": [
        "dots",
        "lines"
      ],
      "description": "Visual indicator style: compact circular `\"dots\"` or horizontal `\"lines\"`.",
      "default": "dots"
    },
    "size": {
      "type": "string",
      "enum": [
        "sm",
        "md"
      ],
      "description": "Indicator scale.",
      "default": "md"
    },
    "framed": {
      "type": "boolean",
      "description": "Wraps the indicators in a translucent raised pill surface for overlaying media or cards.",
      "default": false
    },
    "isDisabled": {
      "type": "boolean",
      "description": "Disables step switching while preserving current step indication.",
      "default": false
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
    "count"
  ]
}
```

### Events

```json
[
  {
    "name": "onStepChange",
    "payload": {
      "type": "number"
    }
  }
]
```

### Agent actions

```json
[
  {
    "name": "stepDots.goTo",
    "kind": "view",
    "risk": "low",
    "reversible": true,
    "args": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "step"
      ],
      "properties": {
        "step": {
          "type": "integer",
          "minimum": 1,
          "description": "One-based step index to activate."
        }
      }
    },
    "describe": "Activate a one-based step in the sequence."
  }
]
```

Commands validate shape only. The app authorizes and persists them; destructive actions always require a person.

## Candidates

- `step-dots/variants-and-framed#dots` — Dots and lines across compact and default sizes, with an optional translucent framed pill.
- `step-dots/variants-and-framed#lines` — Dots and lines across compact and default sizes, with an optional translucent framed pill.
- `step-dots/variants-and-framed#dots-2` — Dots and lines across compact and default sizes, with an optional translucent framed pill.
- `step-dots/named-labels` — Per-step accessible labels describe slides or onboarding stages unambiguously.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onStepChange` — Event handlers are not settable props; use component events/actions with an app binding.
