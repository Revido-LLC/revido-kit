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
| `items` (required) | `readonly ChecklistItem[]` |  | Items rendered by the checklist; provide them when configuring its content. |
| `grouped` | `boolean` | `false` | Group requirement items in checklist; enable it when statuses should be scanned by section. |
| `maxVisible` | `number` | `3` | Maximum requirement items shown before expansion in checklist; set it for a compact summary. |
| `onShowAll` | `(() => void)` |  | Handle show All from the checklist; provide it when the application needs to respond to that interaction. |
| `summary` | `((summary: ChecklistSummary) => ReactNode)` |  | Render progress alongside the group title. Containers can also use getChecklistSummary. |
| `variant` | `"list" \| "compact"` | `"list"` | Visual treatment for the checklist; choose the variant that matches its context and emphasis. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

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
      "description": "Items rendered by the checklist; provide them when configuring its content."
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
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
      "description": "Render progress alongside the group title. Containers can also use getChecklistSummary."
    },
    "maxVisible": {
      "type": "number",
      "description": "Maximum requirement items shown before expansion in checklist; set it for a compact summary.",
      "default": 3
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

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `items[].onAction` — Event handlers are not settable props; use component events/actions with an app binding.
- `summary` — Function/render prop requires application code; it is not a literal or binding.
- `onShowAll` — Event handlers are not settable props; use component events/actions with an app binding.
