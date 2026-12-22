# ProjectCard

> A project summary with optional status, context and metric.

- Status: **beta**
- Category: Data display
- Import: `import { ProjectCard } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/project-card

Summarise a project in an overview or list. Supply explicit status rather than
inferring health, and use a normal Card for content unrelated to a project.
Actions should be real links or buttons supplied in the surrounding layout.

## When to use

- Show project summaries or metrics in a grid.

## When not to use

- For a generic metric, use StatCard; for unrelated content use Card.

## Keyboard

- ProjectCard is a non-focusable summary. Place a real link or button beside its content; Tab and Enter or Space follow that control.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` (required) | `ReactNode` |  | Visible title of the project card; provide it when the item needs a named heading. |
| `children` | `ReactNode` |  | Secondary context such as team members or a progress indicator. |
| `leading` | `ReactNode` |  | Optional project icon, avatar or colour marker supplied by the caller. |
| `metric` | `{ label: ReactNode; value: ReactNode; detail?: ReactNode; }` |  | Descriptive label and formatted value; no currency assumptions are made. |
| `size` | `"compact" \| "standard"` | `"standard"` | Compact is useful in metric grids; standard gives details more breathing room. |
| `status` | `ReactNode` |  | A Badge or another concise status indicator, when explicitly known. |
| `subtitle` | `ReactNode` |  | Secondary line beneath the title in project card; provide it when a project needs context. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Project metrics

Shows project metrics with ProjectCard. Use it to show project summaries or metrics in a grid.

Usage fragment · Supply the application values shown below.

```tsx
<ProjectCard size="compact" title="Client portal" metric={{ label: "Labour cost", value: "$6,043" }} />
```

### Project context

Shows project context with ProjectCard. Use it to show project summaries or metrics in a grid.

Usage fragment · Supply the application values shown below.

```tsx
<ProjectCard title="Website" subtitle="Revido" status={<Badge tone="success">On track</Badge>}>Delivery team: 4 people</ProjectCard>
```

## Tokens

- `--card` — Role: raised surface tier; alias of background-raised. shadcn alias of background-raised for Card. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--radius-card` — Cards and panels. (0.5rem)

## Related

- [Card](https://kit.revido.co/components/card.md)
- [StatCard](https://kit.revido.co/components/stat-card.md)
- [Badge](https://kit.revido.co/components/badge.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `title`, `subtitle`, `status`, `leading`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "title": {
      "x-kit": "node",
      "description": "Visible title of the project card; provide it when the item needs a named heading."
    },
    "subtitle": {
      "x-kit": "node",
      "description": "Secondary line beneath the title in project card; provide it when a project needs context."
    },
    "status": {
      "x-kit": "node",
      "description": "A Badge or another concise status indicator, when explicitly known."
    },
    "leading": {
      "x-kit": "node",
      "description": "Optional project icon, avatar or colour marker supplied by the caller."
    },
    "metric": {
      "type": "object",
      "properties": {
        "label": {
          "x-kit": "node"
        },
        "value": {
          "x-kit": "node"
        },
        "detail": {
          "x-kit": "node"
        }
      },
      "required": [
        "label",
        "value"
      ],
      "additionalProperties": false,
      "description": "Descriptive label and formatted value; no currency assumptions are made."
    },
    "children": {
      "x-kit": "node",
      "description": "Secondary context such as team members or a progress indicator."
    },
    "size": {
      "type": "string",
      "enum": [
        "compact",
        "standard"
      ],
      "description": "Compact is useful in metric grids; standard gives details more breathing room.",
      "default": "standard"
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
    "title"
  ]
}
```

## Candidates

- `project-card/project-metrics` — Shows project metrics with ProjectCard. Use it to show project summaries or metrics in a grid.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
