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
| `done` (required) | `number` |  | Number of required items that are complete. |
| `total` (required) | `number` |  | Number of required items. |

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

- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--shadow-card` — Card elevation, scaled by the theme's shadow.card. Light only — dark cards separate by lightness + border. (0 1px 2px 0px oklch(0.25 0.02 75 / 6%), 0 1px 3px 0px oklch(0.25 0.02 75 / 8%) / dark 0 0 #0000)
- `--info-subtle` — Soft info tint for badges, callouts and the soft-tint chip. (oklch(0.7 0.15 245 / 12%) / dark oklch(0.65 0.15 245 / 18%))
- `--success-subtle` — Soft success tint for badges, callouts and the soft-tint chip. (oklch(0.74 0.15 150 / 12%) / dark oklch(0.65 0.15 150 / 18%))
- `--warning-subtle` — Soft warning tint for badges, callouts and the soft-tint chip. (oklch(0.82 0.15 80 / 16%) / dark oklch(0.65 0.1346 80 / 18%))
- `--destructive-subtle` — Soft destructive tint for badges, callouts and the soft-tint danger button. (oklch(0.68 0.15 27 / 12%) / dark oklch(0.65 0.15 27 / 18%))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--radius-card` — Cards and panels. (0.75rem)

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
      "description": "Number of required items that are complete."
    },
    "total": {
      "type": "number",
      "description": "Number of required items."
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
