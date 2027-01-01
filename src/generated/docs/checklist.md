# Checklist

> Readiness in a Callout.

- Status: **stable**
- Category: Feedback
- Import: `import { Checklist } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/checklist

Readiness in a Callout. Use compact chips for a header, grouped rows for details; use Checkbox for editable toggles.

## When to use

- Use Checklist in Callout.

## When not to use

- Use Callout for the full pattern.

## Keyboard

- Tab — focus actions and dismiss.
- Enter / Space — toggle details, done groups and actions; Enter — follow links.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` (required) | `readonly ChecklistItem[]` |  | The requirements and their state. |
| `grouped` | `boolean` | `false` | Group requirement items in checklist; enable it when statuses should be scanned by section. |
| `maxVisible` | `number` | `3` | Missing items shown as chips before "+N". |
| `onShowAll` | `(() => void)` |  | Called for "+N", instead of showing the rest in place. |
| `summary` | `((summary: ChecklistSummary) => ReactNode)` |  | Render progress alongside the group title. Containers can also use getChecklistSummary. |
| `variant` | `"list" \| "compact"` | `"list"` | Visual treatment for the checklist; choose the variant that matches its context and emphasis. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

See [Callout](https://kit.revido.co/components/callout.md) for the complete composition.

## Examples

### Transition requirements · collapsed

Shows Checklist in the Callout pattern. Use it when composing that part of Callout.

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

- Slots: `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "items": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string"
          },
          "label": {
            "type": "string"
          },
          "state": {
            "type": "string",
            "enum": [
              "done",
              "missing",
              "blocked",
              "optional"
            ]
          },
          "description": {
            "type": "string"
          },
          "agentHint": {
            "type": "string",
            "description": "Machine-facing instructions; deliberately never rendered as human copy."
          },
          "href": {
            "type": "string"
          },
          "actionLabel": {
            "type": "string"
          }
        },
        "required": [
          "id",
          "label",
          "state"
        ],
        "additionalProperties": false
      },
      "description": "The requirements and their state."
    },
    "variant": {
      "type": "string",
      "enum": [
        "list",
        "compact"
      ],
      "description": "Visual treatment for the checklist; choose the variant that matches its context and emphasis.",
      "default": "list"
    },
    "grouped": {
      "type": "boolean",
      "description": "Group requirement items in checklist; enable it when statuses should be scanned by section.",
      "default": false
    },
    "summary": {
      "x-kit-unsupported": "Function or render prop; needs app code.",
      "description": "Render progress alongside the group title. Containers can also use getChecklistSummary."
    },
    "maxVisible": {
      "type": "number",
      "description": "Missing items shown as chips before \"+N\".",
      "default": 3
    },
    "children": {
      "x-kit": "node"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "required": [
    "items"
  ]
}
```

### Events

```json
[
  {
    "name": "onShowAll",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  }
]
```

## Candidates

- `checklist/checklist-before-launch` — Show what is done and what is missing, and give each open item an href to the place where it gets fixed.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `items[].onAction` — Event handler; use component events/actions with an app binding.
- `summary` — Function or render prop; needs app code.
- `onShowAll` — Event handler; use component events/actions with an app binding.
