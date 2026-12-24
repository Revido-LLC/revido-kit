# WorkSteps

> Shows the steps an assistant takes during a reply and a compact summary when finished.

- Status: **beta**
- Category: Feedback
- Import: `import { WorkSteps } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/work-steps

Ordered work steps for an assistant reply. Use while work is running to show
the current action and elapsed time, then as an expandable finished summary.
For an unreported wait use TypingIndicator; for long record history use Timeline.

## When to use

- An assistant has short, meaningful steps to report while answering or after its reply.

## When not to use

- A wait with nothing to report — use TypingIndicator.
- A multi-day record history — use Timeline.

## Keyboard

- Enter / Space — expand or collapse the finished steps

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `state` (required) | `"running" \| "finished"` |  | `running`: a live status line with the current step and timer, with the list always shown. `finished`: one summary line that expands to the list. |
| `steps` (required) | `readonly WorkStep[]` |  | Steps in the order they happened. They only append or settle in place. |
| `aria-label` | `string` | `"Assistant is responding"` | Accessible name of the live status. Pass a translation for non-English UIs. |
| `defaultOpen` | `boolean` | `false` | `finished` only: start with the list expanded. |
| `durationMs` | `number` |  | `finished` only: total duration in milliseconds, shown in the summary. |
| `notCompletedLabel` | `((failed: number) => string)` | `` (failed) => `${failed} not completed` `` | Text appended to the summary when steps failed. Pass a translation for non-English UIs. |
| `startedAt` | `number \| string` |  | `running` only: when the work started, as epoch milliseconds or an ISO string. Drives the elapsed timer; omit to hide it. |
| `summaryLabel` | `((summary: { duration: string; count: number; }) => string)` | `` ({ duration, count }) => duration ? `Worked for ${duration} · ${count} ${count === 1 ? "step" : "steps"}` : `${count} ${count === 1 ? "step" : "steps"}` `` | Text of the finished summary. `duration` is null when `durationMs` was not given. Pass a translation for non-English UIs. |
| `thinkingLabel` | `string` | `"Thinking"` | Shown while running before the first step. Pass a translation for non-English UIs. |
| `writingLabel` | `string` | `"Writing the answer"` | Shown while running once every step has settled. Pass a translation for non-English UIs. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Running

The latest active step and elapsed time appear above the ordered list.

Usage fragment · Supply the application values shown below.

```tsx
<WorkSteps state="running" steps={steps} startedAt={Date.now() - 4000} />
```

### Finished

A compact summary expands to the completed steps.

Usage fragment · Supply the application values shown below.

```tsx
<WorkSteps state="finished" steps={steps} durationMs={6400} />
```

### Finished with a failed step

The summary calls out steps that could not be completed.

Usage fragment · Supply the application values shown below.

```tsx
<WorkSteps state="finished" steps={steps} durationMs={6400} defaultOpen />
```

### Thinking

Before the first step, the status line shows a short waiting label.

Usage fragment · Supply the application values shown below.

```tsx
<WorkSteps state="running" steps={[]} />
```

## Tokens

- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--success` — Role: success feedback tier. success text, icons and solid fills (AA on surfaces). (oklch(0.5 0.13 150) / dark oklch(0.79 0.13 150))
- `--warning` — Role: warning feedback tier. warning text, icons and solid fills (AA on surfaces). (oklch(0.5 0.1083 70) / dark oklch(0.79 0.12 70))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))

## Related

- [Message](https://kit.revido.co/components/message.md)
- [TypingIndicator](https://kit.revido.co/components/typing-indicator.md)
- [Timeline](https://kit.revido.co/components/timeline.md)
- [Spinner](https://kit.revido.co/components/spinner.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `children`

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
          "label": {
            "type": "string",
            "description": "A short sentence: \"Read 10 projects\"."
          },
          "status": {
            "type": "string",
            "enum": [
              "running",
              "done",
              "error"
            ],
            "description": "Whether this step is active, completed, or failed."
          }
        },
        "required": [
          "label",
          "status"
        ],
        "additionalProperties": false
      },
      "description": "Steps in the order they happened. They only append or settle in place."
    },
    "state": {
      "type": "string",
      "enum": [
        "running",
        "finished"
      ],
      "description": "`running`: a live status line with the current step and timer, with the list always shown. `finished`: one summary line that expands to the list."
    },
    "startedAt": {
      "anyOf": [
        {
          "type": "number"
        },
        {
          "type": "string"
        }
      ],
      "description": "`running` only: when the work started, as epoch milliseconds or an ISO string. Drives the elapsed timer; omit to hide it."
    },
    "durationMs": {
      "type": "number",
      "description": "`finished` only: total duration in milliseconds, shown in the summary."
    },
    "defaultOpen": {
      "type": "boolean",
      "description": "`finished` only: start with the list expanded.",
      "default": false
    },
    "thinkingLabel": {
      "type": "string",
      "description": "Shown while running before the first step. Pass a translation for non-English UIs.",
      "default": "Thinking"
    },
    "writingLabel": {
      "type": "string",
      "description": "Shown while running once every step has settled. Pass a translation for non-English UIs.",
      "default": "Writing the answer"
    },
    "summaryLabel": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
      "description": "Text of the finished summary. `duration` is null when `durationMs` was not given. Pass a translation for non-English UIs."
    },
    "notCompletedLabel": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
      "description": "Text appended to the summary when steps failed. Pass a translation for non-English UIs."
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
  "patternProperties": {
    "^aria-(label)$": {
      "type": "string"
    }
  },
  "required": [
    "steps",
    "state"
  ]
}
```

## Candidates

- `work-steps/thinking` — Before the first step, the status line shows a short waiting label.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `summaryLabel` — Function/render prop requires application code; it is not a literal or binding.
- `notCompletedLabel` — Function/render prop requires application code; it is not a literal or binding.
