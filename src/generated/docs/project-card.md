# ProjectCard

> A project summary with optional status, context and metric.

- Status: **beta**
- Category: Data display
- Import: `import { ProjectCard } from "@revido-llc/kit";`
- Live docs: /design/components/project-card

Summarise a project in an overview or list. Supply explicit status rather than
inferring health, and use a normal Card for content unrelated to a project.
Actions should be real links or buttons supplied in the surrounding layout.

## When to use

- Show project summaries or metrics in a grid.

## When not to use

- For a generic metric, use StatCard; for unrelated content use Card.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` (required) | `ReactNode` |  |  |
| `children` | `ReactNode` |  | Secondary context such as team members or a progress indicator. |
| `leading` | `ReactNode` |  | Optional project icon, avatar or colour marker supplied by the caller. |
| `metric` | `{ label: ReactNode; value: ReactNode; detail?: ReactNode; }` |  | Descriptive label and formatted value; no currency assumptions are made. |
| `size` | `"compact" \| "standard"` | `"standard"` | Compact is useful in metric grids; standard gives details more breathing room. |
| `status` | `ReactNode` |  | A Badge or another concise status indicator, when explicitly known. |
| `subtitle` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape. |

## Examples

### Project metrics

```tsx
<ProjectCard size="compact" title="Client portal" metric={{ label: "Labour cost", value: "$6,043" }} />
```

### Project context

```tsx
<ProjectCard title="Website" subtitle="Revido" status={<Badge tone="success">On track</Badge>}>Delivery team: 4 people</ProjectCard>
```

## Tokens

- `--card` — shadcn alias of background-raised for Card. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--border` — Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--radius-card` — Cards and panels. (0.5rem)

## Related

- [Card](/design/components/card.md)
- [StatCard](/design/components/stat-card.md)
- [Badge](/design/components/badge.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit`

- Slots: `title`, `subtitle`, `status`, `leading`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "title": {
      "x-kit": "node"
    },
    "subtitle": {
      "x-kit": "node"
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
      "description": "Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape."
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

- `project-card/project-metrics` — Project metrics

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
