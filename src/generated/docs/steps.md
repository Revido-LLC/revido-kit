# Steps

> Horizontal wizard progress: done, current and next steps; collapses to the current step in narrow containers.

- Status: **beta**
- Category: Navigation
- Import: `import { Steps } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/steps

Where a person is in a multi-step form (wizard): numbered steps in one
horizontal row — done (check), current (highlighted, `aria-current="step"`)
and next — joined by a connector. In a narrow container (below 32rem, e.g. a
phone or a dialog) only the current step keeps its visible label, with a
"Step 2 of 4" caption; the others stay named for screen readers. The current label is never
truncated there: its step takes the room it needs and the others shrink to numbers.
`onStepPress` lets done steps navigate back.

Use above the body of a wizard page or dialog. Not for an agent's live work
log (use `WorkSteps`), an ordered value control (use `TierStepper`), the
page's location (use `Breadcrumbs`) or sibling views (use `Tabs`).

## When to use

- Multi-step forms and wizards (book a shipment, onboarding), above the step's body.

## When not to use

- An assistant's live work log — use WorkSteps.
- An ordered value control — use TierStepper.
- Where a page sits — use Breadcrumbs.
- Sibling views — use Tabs.

## Keyboard

- Tab — move between done steps (with `onStepPress`)
- Enter / Space — go back to that step

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `currentStep` (required) | `string` |  | Id of the step the person is on. |
| `steps` (required) | `readonly StepsItem[]` |  | The wizard's steps, in order. Steps before `currentStep` are done, steps after it are next. |
| `aria-label` | `string` | `"Progress"` | Accessible name of the indicator. |
| `onStepPress` | `((id: string) => void)` |  | Makes done steps pressable, to go back and change them. Next steps never are: the wizard decides when the person may continue. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### States

Done steps show a check, the current step is highlighted and next steps are muted.

Usage fragment · Supply the application values shown below.

```tsx
<Steps steps={steps} currentStep="carrier" />
```

### Back to a done step

`onStepPress` makes done steps pressable so the person can go back and change them.

Usage fragment · Supply the application values shown below.

```tsx
<Steps steps={steps} currentStep={step} onStepPress={setStep} />
```

### Narrow container

Below 32rem only the current step keeps its label, with a Step 2 of 4 caption.

Usage fragment · Supply the application values shown below.

```tsx
<Steps steps={steps} currentStep="parcels" />
```

### Narrow, long current label

The current label shows in full at phone width; the other steps shrink to numbers.

Usage fragment · Supply the application values shown below.

```tsx
<Steps steps={steps} currentStep="addresses" />
```

## Tokens

- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--primary-subtle` — Tinted accent background (badges, highlights). (oklch(0.548 0.205 269.41 / 10%) / dark oklch(0.548 0.205 269.41 / 20%))
- `--primary-text` — Role: brand text on page and raised surface tiers. Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--radius-pill` — Parts that are round in every theme: avatars, counts, switches, sliders, calendar days and progress bars. (9999px)

## Related

- [WorkSteps](https://kit.revido.co/components/work-steps.md)
- [Breadcrumbs](https://kit.revido.co/components/breadcrumbs.md)
- [Tabs](https://kit.revido.co/components/tabs.md)

## Agent readiness

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "steps": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "description": "Stable id; `currentStep` and `onStepPress` use it."
          },
          "label": {
            "type": "string",
            "description": "Short step name: \"Addresses\", \"Parcels\", \"Carrier\", \"Review\"."
          }
        },
        "required": [
          "id",
          "label"
        ],
        "additionalProperties": false
      },
      "description": "The wizard's steps, in order. Steps before `currentStep` are done, steps after it are next."
    },
    "currentStep": {
      "type": "string",
      "description": "Id of the step the person is on."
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
  "patternProperties": {
    "^aria-(label)$": {
      "type": "string"
    }
  },
  "required": [
    "steps",
    "currentStep"
  ]
}
```

### Events

```json
[
  {
    "name": "onStepPress",
    "payload": {
      "type": "string"
    }
  }
]
```

## Candidates

- `steps/states` — Done steps show a check, the current step is highlighted and next steps are muted. (documented: Prop steps is not a literal or binding.)

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onStepPress` — Event handlers are not settable props; use component events/actions with an app binding.
