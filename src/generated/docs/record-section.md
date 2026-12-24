# RecordSection

> Collapsible RecordDrawer list or rail group. Drawer placement is inferred through wrappers and fragments; nested sections indent one step.

- Status: **stable**
- Category: Layout
- Import: `import { RecordSection } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/record-section

Collapsible child lists or compact property groups in a RecordDrawer.
Lists pass count (including zero) and addAction for a consistent header and
an inline empty message in the rail, or a stacked compact EmptyState in the main
column, selected automatically from placement. Empty lists start collapsed;
untouched empty lists expand on their first item, while caller defaults and
user toggles win. The add action is always visible in the header and opens an
empty body for inline creation. Main headings use text-body, rail headings text-xs.
Customize its message with emptyState and icon with emptyIcon; null suppresses
it while an inline draft is open. Use headerActions for independent controls.

## When to use

- Record child lists: always pass count, including zero, and use addAction for creation.
- Property rail groups inside RecordDrawer inherit compact placement; omit count for groups of fields. Use placement only outside the drawer.
- The drawer owns section edges and dividers; nest a RecordSection inside another section body for one indentation step.

## When not to use

- Switching views — use Tabs.
- Standalone groups outside a record — use Disclosure.

## Keyboard

- Enter / Space — toggle the heading or activate an independent add button
- Tab — move between the heading and actions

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
| `description` | `ReactNode` |  | One quiet secondary line under the title, clamped to two lines. It starts at the title text and stays visible while collapsed. It sits outside the trigger, which it describes without changing its name. |
| `emptyIcon` | `LucideIcon` |  | Icon for the compact count-zero EmptyState. Defaults to Inbox. |
| `emptyState` | `ReactNode` |  | Compact count-zero message. Defaults to "No {title} yet"; null suppresses it for an inline draft. |
| `headerActions` | `ReactNode` |  | Extra independent header controls, alongside the standard list add action. |
| `id` | `string` |  | Stable identifier for disclosure; provide it when selection, linking or accessibility needs a persistent key. |
| `inset` | `"section" \| "none"` | `"section"` | Inline padding of the header and panel. `section` (default) pads them for a section that touches the panel edge; `none` leaves the inline edges to the container, for a disclosure placed inside padded content or nested in another one. Vertical rhythm is the same either way. |
| `isExpanded` | `boolean` |  | Controlled expanded for the disclosure; provide it when the application owns this state. |
| `onExpandedChange` | `((expanded: boolean) => void)` |  | Receive expanded changes from the disclosure; use it to synchronize controlled state. |
| `placement` | `"main" \| "rail"` |  | Main or rail placement outside RecordDrawer; inside the drawer it is inferred from the column. |

## Examples

### List with count and add

Shows list with count and add with RecordSection. Use it for record child lists: always pass count, including zero, and use addAction for creation.

Usage fragment · Supply the application values shown below.

```tsx
<RecordSection title="Tasks" count={tasks.length} addAction={{ label: "Add task", onPress: addTask }}>{taskList}</RecordSection>
```

### Collapsed empty default

Shows collapsed empty default with RecordSection. Use it for record child lists: always pass count, including zero, and use addAction for creation.

Usage fragment · Supply the application values shown below.

```tsx
<RecordSection title="Tasks" count={0} emptyIcon={ListChecks} emptyState="No tasks yet" addAction={{ label: "Add task", onPress: addTask }}>{null}</RecordSection>
```

### Expanded empty main

Main placement stacks a centered compact icon, title and secondary action.

Usage fragment · Supply the application values shown below.

```tsx
<RecordSection title="Tasks" count={0} defaultExpanded addAction={{ label: "Add task", onPress: addTask }}>{null}</RecordSection>
```

### Expanded empty rail

Rail placement keeps one muted line and only the header add action.

Usage fragment · Supply the application values shown below.

```tsx
<RecordSection placement="rail" title="Tasks" count={0} defaultExpanded addAction={{ label: "Add task", onPress: addTask }}>{null}</RecordSection>
```

### Disabled creation with reason

Shows disabled creation with reason with RecordSection. Use it for record child lists: always pass count, including zero, and use addAction for creation.

Usage fragment · Supply the application values shown below.

```tsx
<RecordSection title="Evidence" count={0} addAction={{ label: "Add evidence", onPress: addEvidence, isDisabled: !canAdd, disabledReason: "Only QA can add evidence." }}>{null}</RecordSection>
```

## Tokens

- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))

## Related

- [RecordDrawer](https://kit.revido.co/components/record-drawer.md)
- [Disclosure](https://kit.revido.co/components/disclosure.md)
- [PropertyField](https://kit.revido.co/components/property-field.md)

## Agent readiness

- Readiness: **composable**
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
    },
    "placement": {
      "type": "string",
      "enum": [
        "main",
        "rail"
      ],
      "description": "Main or rail placement outside RecordDrawer; inside the drawer it is inferred from the column."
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

## Candidates

- `record-section/expanded-empty-main` — Main placement stacks a centered compact icon, title and secondary action.
- `record-section/expanded-empty-rail` — Rail placement keeps one muted line and only the header add action.

## Unsupported props

- `addAction.onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `emptyIcon` — Function/render prop requires application code; it is not a literal or binding.
- `onExpandedChange` — Event handlers are not settable props; use component events/actions with an app binding.
