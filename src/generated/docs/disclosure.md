# Disclosure

> Collapsible record section with a count chip, independent add and header actions, and placement-based emptiness; empty lists start collapsed.

- Status: **stable**
- Category: Layout
- Import: `import { Disclosure } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/disclosure

A collapsible record section with a count and independent header actions.
Content stays mounted and hidden when collapsed. Use compact density for
property rails; use Tabs for switching views rather than collapsing them.
Section inset pads the header and panel for a section at the panel edge; use
inset="none" when the disclosure sits inside padded content or inside another
disclosure, so the container owns the inline padding and levels do not stack.
The chevron aligns to the title's first line, so a wrapped title keeps it at the top.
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
- Inside padded content or another Disclosure: pass inset="none" so the container owns the inline padding and levels do not indent again.
- A quiet explanation of the section, visible while collapsed: pass description.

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
| `description` | `ReactNode` |  | One quiet secondary line under the title, clamped to two lines. It starts at the title text and stays visible while collapsed. It sits outside the trigger, which it describes without changing its name. |
| `emptyIcon` | `LucideIcon` | `Inbox` | Icon for the compact count-zero EmptyState. Defaults to Inbox. |
| `emptyState` | `ReactNode` |  | Compact count-zero message. Defaults to "No {title} yet"; null suppresses it for an inline draft. |
| `headerActions` | `ReactNode` |  | Extra independent header controls, alongside the standard list add action. |
| `id` | `string` |  | Stable identifier for disclosure; provide it when selection, linking or accessibility needs a persistent key. |
| `inset` | `"section" \| "none"` | `"section"` | Inline padding of the header and panel. `section` (default) pads them for a section that touches the panel edge; `none` leaves the inline edges to the container, for a disclosure placed inside padded content or nested in another one. Vertical rhythm is the same either way. |
| `isExpanded` | `boolean` |  | Controlled expanded for the disclosure; provide it when the application owns this state. |
| `onExpandedChange` | `((expanded: boolean) => void)` |  | Receive expanded changes from the disclosure; use it to synchronize controlled state. |

## Examples

### Questions for the client

Add a count so people know how much is inside before they open the section.

Usage fragment · Supply the application values shown below.

```tsx
<Disclosure title="Questions for the client" count={2}>
  Which logo goes on the invoice, and who approves the final copy?
</Disclosure>
```

### List with count and add

Shows list with count and add with Disclosure. Use it for child lists: pass count including zero and addAction for creation.

Usage fragment · Supply the application values shown below.

```tsx
<Disclosure title="Tasks" count={tasks.length} addAction={{ label: "Add task", onPress: addTask, shortcut: "T" }}>
  {taskList}
</Disclosure>
```

### Collapsed empty default

Shows collapsed empty default with Disclosure. Use it for child lists: pass count including zero and addAction for creation.

Usage fragment · Supply the application values shown below.

```tsx
<Disclosure title="Dependencies" count={0} emptyIcon={Link2} emptyState="No dependencies yet" addAction={{ label: "Add dependency", onPress: openDependencyPicker }}>{null}</Disclosure>
```

### Disabled add with reason

Shows disabled add with reason with Disclosure. Use it for child lists: pass count including zero and addAction for creation.

Usage fragment · Supply the application values shown below.

```tsx
<Disclosure title="Evidence" count={evidence.length} addAction={{ label: "Add evidence", onPress: addEvidence, isDisabled: !canAdd, disabledReason: "Only QA can add evidence." }}>{evidenceList}</Disclosure>
```

### Expanded empty main

Default density stacks the compact icon, title and secondary action.

Usage fragment · Supply the application values shown below.

```tsx
<Disclosure title="Bugs" count={0} defaultExpanded addAction={{ label: "Add bug", onPress: addBug }}>{null}</Disclosure>
```

### Expanded empty rail

Compact density keeps the rail's muted inline message.

Usage fragment · Supply the application values shown below.

```tsx
<Disclosure title="Links" count={0} defaultExpanded density="compact" addAction={{ label: "Add link", onPress: addLink }}>{null}</Disclosure>
```

### Flush in padded content

inset="none" leaves the inline padding to the container: the chevron, the panel and a nested Disclosure all start at the same edge instead of indenting at every level. Vertical rhythm is unchanged.

Usage fragment · Supply the application values shown below.

```tsx
<div className="p-4">
  <Disclosure inset="none" title="Activity" defaultExpanded>
    <p>Release notes sent to the client.</p>
    <Disclosure inset="none" title="Entries" density="compact" defaultExpanded>{entries}</Disclosure>
  </Disclosure>
</div>
```

### With description

One quiet line under the title, clamped to two lines. It starts at the title text, stays visible while collapsed and is announced as the trigger's description; the chevron stays on the title's first line when the title wraps.

Usage fragment · Supply the application values shown below.

```tsx
<Disclosure title="Approvals" count={2} description="Who signed off, and when.">
  {approvals}
</Disclosure>
```

## Tokens

- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
- `--size-control-compact` — Compact control height (toolbars, dense tables). (1.75rem)
- `--size-step-2` — Kit inner-part size scale step 2 (8px). Parent layouts own component dimensions. (0.5rem)

## Related

- [Badge](https://kit.revido.co/components/badge.md)
- [PropertyGrid](https://kit.revido.co/components/property-grid.md)
- [RecordSection](https://kit.revido.co/components/record-section.md)

## Agent readiness

- Readiness: **agent-actionable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `title`, `actions`, `headerActions`, `emptyState`, `description`, `children`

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
    "inset": {
      "type": "string",
      "enum": [
        "section",
        "none"
      ],
      "description": "Inline padding of the header and panel. `section` (default) pads them for a section that touches\nthe panel edge; `none` leaves the inline edges to the container, for a disclosure placed inside\npadded content or nested in another one. Vertical rhythm is the same either way.",
      "default": "section"
    },
    "description": {
      "x-kit": "node",
      "description": "One quiet secondary line under the title, clamped to two lines. It starts at the title text and stays\nvisible while collapsed. It sits outside the trigger, which it describes without changing its name."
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

- `disclosure/questions-for-the-client` — Add a count so people know how much is inside before they open the section.
- `disclosure/expanded-empty-main` — Default density stacks the compact icon, title and secondary action.
- `disclosure/expanded-empty-rail` — Compact density keeps the rail's muted inline message.

## Unsupported props

- `addAction.onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `emptyIcon` — Function/render prop requires application code; it is not a literal or binding.
- `onExpandedChange` — Event handlers are not settable props; use component events/actions with an app binding.
