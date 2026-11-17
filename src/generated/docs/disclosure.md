# Disclosure

> Collapsible record section with a count chip, independent add and header actions, and placement-based emptiness; empty lists start collapsed.

- Status: **stable**
- Category: Layout
- Import: `import { Disclosure } from "@revido-llc/kit";`
- Live docs: /design/components/disclosure

A collapsible record section with a count and independent header actions.
Content stays mounted and hidden when collapsed. Use compact density for
property rails; use Tabs for switching views rather than collapsing them.
Height motion runs under KitProvider's LazyMotion and respects reduced motion.
Count zero starts collapsed unless defaultExpanded/isExpanded is supplied.
An untouched, implicitly collapsed empty section opens when its first item arrives;
user toggles and controlled state always win. Adding to an empty section opens
its body so inline drafts are visible. When expanded, default density renders a
stacked compact EmptyState with a secondary add button; compact density renders
one muted rail line. Pass emptyState=null while an inline draft owns the body.

## When to use

- Child lists: pass count including zero and addAction for creation.
- Compact groups in a record's property rail; omit count for groups of fields.

## When not to use

- Switching sibling views — use Tabs.
- A single field label — use PropertyField.

## Keyboard

- Tab — focus the section trigger or an independent action
- Enter / Space — expand or collapse the section; adding to an empty section opens its body

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  | Content stays mounted while collapsed, preserving draft edits. |
| `title` (required) | `ReactNode` |  | Visible title of the disclosure; provide it when the item needs a named heading. |
| `actions` | `ReactNode` |  | Independent header actions; pressing them never toggles the panel. |
| `addAction` | `DisclosureAddAction` |  | Icon add action in the header; also the EmptyState button when empty. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `count` | `number` |  | Numeric total shown by disclosure; provide it when users need the size of the associated set. |
| `defaultExpanded` | `boolean` |  | Defaults to open without a count, otherwise count > 0. Explicit values always win. |
| `density` | `"default" \| "compact"` | `"default"` | Main sections use default; property rail groups use compact. |
| `emptyIcon` | `LucideIcon` | `Inbox` | Icon for the compact count-zero EmptyState. Defaults to Inbox. |
| `emptyState` | `ReactNode` |  | Compact count-zero message. Defaults to "No {title} yet"; null suppresses it for an inline draft. |
| `headerActions` | `ReactNode` |  | Extra independent header controls, alongside the standard list add action. |
| `id` | `string` |  | Stable identifier for disclosure; provide it when selection, linking or accessibility needs a persistent key. |
| `isExpanded` | `boolean` |  | Controlled expanded for the disclosure; provide it when the application owns this state. |
| `onExpandedChange` | `((expanded: boolean) => void)` |  | Receive expanded changes from the disclosure; use it to synchronize controlled state. |

## Examples

### Literal content

A portable section with a literal count; bind creation actions in the consuming app.

```tsx
<Disclosure title="Tasks" count={3}>Three tasks ready for review.</Disclosure>
```

### List with count and add

Shows list with count and add with Disclosure. Use it for child lists: pass count including zero and addAction for creation.

```tsx
<Disclosure title="Tasks" count={tasks.length} addAction={{ label: "Add task", onPress: addTask, shortcut: "T" }}>
  {taskList}
</Disclosure>
```

### Collapsed empty default

Shows collapsed empty default with Disclosure. Use it for child lists: pass count including zero and addAction for creation.

```tsx
<Disclosure title="Dependencies" count={0} emptyIcon={Link2} emptyState="No dependencies yet" addAction={{ label: "Add dependency", onPress: openDependencyPicker }}>{null}</Disclosure>
```

### Disabled add with reason

Shows disabled add with reason with Disclosure. Use it for child lists: pass count including zero and addAction for creation.

```tsx
<Disclosure title="Evidence" count={evidence.length} addAction={{ label: "Add evidence", onPress: addEvidence, isDisabled: !canAdd, disabledReason: "Only QA can add evidence." }}>{evidenceList}</Disclosure>
```

### Expanded empty main

Default density stacks the compact icon, title and secondary action.

```tsx
<Disclosure title="Bugs" count={0} defaultExpanded addAction={{ label: "Add bug", onPress: addBug }}>{null}</Disclosure>
```

### Expanded empty rail

Compact density keeps the rail's muted inline message.

```tsx
<Disclosure title="Links" count={0} defaultExpanded density="compact" addAction={{ label: "Add link", onPress: addLink }}>{null}</Disclosure>
```

## Tokens

- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour. Apply as a soft halo: `ring-3 ring-ring/35`. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
- `--size-control-compact` — Compact control height (toolbars, dense tables). (1.75rem)

## Related

- [Badge](/design/components/badge.md)
- [PropertyGrid](/design/components/property-grid.md)
- [RecordSection](/design/components/record-section.md)

## Agent readiness

- Readiness: **agent-actionable**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit`

- Slots: `title`, `actions`, `headerActions`, `emptyState`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "title": {
      "x-kit": "node",
      "description": "Visible title of the disclosure; provide it when the item needs a named heading."
    },
    "count": {
      "type": "number",
      "description": "Numeric total shown by disclosure; provide it when users need the size of the associated set."
    },
    "actions": {
      "x-kit": "node",
      "description": "Independent header actions; pressing them never toggles the panel."
    },
    "headerActions": {
      "x-kit": "node",
      "description": "Extra independent header controls, alongside the standard list add action."
    },
    "addAction": {
      "type": "object",
      "properties": {
        "label": {
          "type": "string"
        },
        "isDisabled": {
          "type": "boolean"
        },
        "disabledReason": {
          "type": "string"
        },
        "shortcut": {
          "type": "string"
        }
      },
      "required": [
        "label"
      ],
      "additionalProperties": false,
      "description": "Icon add action in the header; also the EmptyState button when empty."
    },
    "emptyState": {
      "x-kit": "node",
      "description": "Compact count-zero message. Defaults to \"No {title} yet\"; null suppresses it for an inline draft."
    },
    "emptyIcon": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
      "description": "Icon for the compact count-zero EmptyState. Defaults to Inbox."
    },
    "defaultExpanded": {
      "type": "boolean",
      "description": "Defaults to open without a count, otherwise count > 0. Explicit values always win."
    },
    "isExpanded": {
      "type": "boolean",
      "description": "Controlled expanded for the disclosure; provide it when the application owns this state."
    },
    "density": {
      "type": "string",
      "enum": [
        "default",
        "compact"
      ],
      "description": "Main sections use default; property rail groups use compact.",
      "default": "default"
    },
    "children": {
      "x-kit": "node",
      "description": "Content stays mounted while collapsed, preserving draft edits."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string",
      "description": "Stable identifier for disclosure; provide it when selection, linking or accessibility needs a persistent key."
    }
  },
  "additionalProperties": false,
  "required": [
    "title",
    "children"
  ]
}
```

### Events

```json
[
  {
    "name": "onExpandedChange",
    "payload": {
      "type": "boolean"
    }
  }
]
```

### Agent actions

```json
[
  {
    "name": "disclosure.toggle",
    "args": {
      "type": "object",
      "properties": {
        "expanded": {
          "type": "boolean"
        }
      },
      "additionalProperties": false
    },
    "kind": "view",
    "risk": "low",
    "reversible": true,
    "describe": "Expand or collapse this record section. Supply expanded for an explicit state, or omit it to toggle the current state."
  }
]
```

Commands validate shape only. The app authorizes and persists them; destructive actions always require a person.

## Candidates

- `disclosure/literal-content` — A portable section with a literal count; bind creation actions in the consuming app.

## Unsupported props

- `addAction.onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `emptyIcon` — Function/render prop requires application code; it is not a literal or binding.
- `onExpandedChange` — Event handlers are not settable props; use component events/actions with an app binding.
