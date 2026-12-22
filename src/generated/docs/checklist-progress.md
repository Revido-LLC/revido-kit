# ChecklistProgress

> Slim segmented progress for an existing header; use with getChecklistSummary(items).

- Status: **stable**
- Category: Feedback
- Import: `import { ChecklistProgress } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/checklist-progress

Slim segmented progress for an existing header; use with getChecklistSummary(items).

## When to use

- Use ChecklistProgress in Callout.

## When not to use

- Use Callout for the full pattern.

## Keyboard

- Tab — focus actions and dismiss.
- Enter / Space — toggle details, done groups and actions; Enter — follow links.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `done` (required) | `number` |  | Number of required items already complete; use it to show progress toward readiness. |
| `total` (required) | `number` |  | Total required items; use it with done to show the completion ratio. |

See [Callout](https://kit.revido.co/components/callout.md) for the complete composition.

## Examples

### Transition requirements · collapsed

Shows ChecklistProgress in the Callout pattern. Use it when composing that part of Callout.

Usage fragment · Supply the application values shown below.

```tsx
<Callout tone="warning" collapsible defaultExpanded={false} title="Ready for QA Review — 2 to go" summary={<ChecklistProgress {...getChecklistSummary(requirements)} />}>
  <Checklist items={requirements} grouped />
</Callout>
```

## Tokens

- `--background-canvas` — App shell behind the inset panel: sidebar and outer frame. (oklch(0.964 0.0027 75) / dark oklch(0.145 0.0046 75))
- `--info-subtle` — Soft info tint for badges, callouts and the soft-tint chip. (oklch(0.6 0.15 245 / 10%) / dark oklch(0.65 0.15 245 / 18%))
- `--success-subtle` — Soft success tint for badges, callouts and the soft-tint chip. (oklch(0.6 0.15 150 / 10%) / dark oklch(0.65 0.15 150 / 18%))
- `--warning-subtle` — Soft warning tint for badges, callouts and the soft-tint chip. (oklch(0.6 0.13 70 / 10%) / dark oklch(0.65 0.1408 70 / 18%))
- `--destructive-subtle` — Soft destructive tint for badges, callouts and the soft-tint danger button. (oklch(0.6 0.15 27 / 10%) / dark oklch(0.65 0.15 27 / 18%))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--radius-card` — Cards and panels. (0.5rem)

## Related

- [Button](https://kit.revido.co/components/button.md)
- [RecordDrawer](https://kit.revido.co/components/record-drawer.md)
- [AlertDialog](https://kit.revido.co/components/alert-dialog.md)
- [Toaster](https://kit.revido.co/components/toaster.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "done": {
      "type": "number",
      "description": "Number of required items already complete; use it to show progress toward readiness."
    },
    "total": {
      "type": "number",
      "description": "Total required items; use it with done to show the completion ratio."
    }
  },
  "additionalProperties": false,
  "required": [
    "done",
    "total"
  ]
}
```

## Candidates

- `checklist-progress/launch-readiness-count` — Show how many requirements are met when the full list does not fit; getChecklistSummary(items) returns both numbers.
