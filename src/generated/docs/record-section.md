# RecordSection

> Collapsible child lists or compact property groups in a RecordDrawer.
Lists pass count (including zero) and addAction for a consistent header and
an inline empty message in the rail, or a stacked compact EmptyState in the main
column, selected automatically from placement. Empty lists start collapsed;
untouched empty lists expand on their first item, while caller defaults and
user toggles win. The add action is always visible in the header and opens an
empty body for inline creation. Main headings use text-body, rail headings text-xs.
Customize its message with emptyState and icon with emptyIcon; null suppresses
it while an inline draft is open. Use headerActions for independent controls.

- Status: **stable**
- Category: Layout
- Import: `import { RecordSection } from "@revido-llc/kit";`
- Live docs: /design/components/record-section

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

- Description and content sections precede comments; the comment stream precedes its composer. Supply recordId to copy a link beside the current breadcrumb with toast feedback.
- Without breadcrumb or recordId, the title shares the toolbar with Expand and Close. A string title truncates; a custom title can supply its own icon and name.
- Property chips and progress wrap inline at the main column’s top. The canvas rail starts on that same line and scrolls independently.
- The drawer groups ordinary content into padded regions; RecordSection owns its header and body insets. Use gaps between siblings and no outer margins.
- Inspect and edit a work item while keeping the list or board usable.
- Use mode=create for a new record and supply its title editor and footer action; register pending edits so navigation waits for saves.

## When not to use

- Full-width property bands or pushing progress to the far edge — keep summaries inline after chips.
- Rail values without PropertyField rows, uppercase labels or bordered chips.
- Never repeat the ID (breadcrumb owns it) or any property shown in the properties bar.
- Unrelated modal forms: use Sheet.
- Long documents without record properties: use a document page.

## Keyboard

- Enter / Space — toggle the heading or activate an independent add button
- Tab — move between the heading and actions

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  | Content stays mounted while collapsed, preserving draft edits. |
| `title` (required) | `ReactNode` |  |  |
| `actions` | `ReactNode` |  | Independent header actions; pressing them never toggles the panel. |
| `addAction` | `DisclosureAddAction` |  | Icon add action in the header; also the EmptyState button when empty. |
| `className` | `string` |  | Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape. |
| `count` | `number` |  |  |
| `defaultExpanded` | `boolean` |  | Defaults to open without a count, otherwise count > 0. Explicit values always win. |
| `emptyIcon` | `LucideIcon` |  | Icon for the compact count-zero EmptyState. Defaults to Inbox. |
| `emptyState` | `ReactNode` |  | Compact count-zero message. Defaults to "No {title} yet"; null suppresses it for an inline draft. |
| `headerActions` | `ReactNode` |  | Extra independent header controls, alongside the standard list add action. |
| `id` | `string` |  |  |
| `isExpanded` | `boolean` |  |  |
| `onExpandedChange` | `((expanded: boolean) => void)` |  |  |
| `placement` | `"main" \| "rail"` | `"main"` |  |

## Examples

### List with count and add

```tsx
<RecordSection title="Tasks" count={tasks.length} addAction={{ label: "Add task", onPress: addTask }}>{taskList}</RecordSection>
```

### Collapsed empty default

```tsx
<RecordSection title="Tasks" count={0} emptyIcon={ListChecks} emptyState="No tasks yet" addAction={{ label: "Add task", onPress: addTask }}>{null}</RecordSection>
```

### Expanded empty main

Main placement stacks a centered compact icon, title and secondary action.

```tsx
<RecordSection title="Tasks" count={0} defaultExpanded addAction={{ label: "Add task", onPress: addTask }}>{null}</RecordSection>
```

### Expanded empty rail

Rail placement keeps one muted line and only the header add action.

```tsx
<RecordSection placement="rail" title="Tasks" count={0} defaultExpanded addAction={{ label: "Add task", onPress: addTask }}>{null}</RecordSection>
```

### Disabled creation with reason

```tsx
<RecordSection title="Evidence" count={0} addAction={{ label: "Add evidence", onPress: addEvidence, isDisabled: !canAdd, disabledReason: "Only QA can add evidence." }}>{null}</RecordSection>
```

## Tokens

- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `--ring` — Focus ring colour. Apply as a soft halo: `ring-3 ring-ring/35`. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))

## Related

- [RecordDrawer](/design/components/record-drawer.md)
- [Disclosure](/design/components/disclosure.md)
- [PropertyField](/design/components/property-field.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit`

- Slots: `title`, `actions`, `headerActions`, `emptyState`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "title": {
      "x-kit": "node"
    },
    "count": {
      "type": "number"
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
      "type": "boolean"
    },
    "children": {
      "x-kit": "node",
      "description": "Content stays mounted while collapsed, preserving draft edits."
    },
    "className": {
      "type": "string",
      "description": "Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    },
    "placement": {
      "type": "string",
      "enum": [
        "main",
        "rail"
      ],
      "default": "main"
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

- `record-section/literal-anatomy` — Static component anatomy; bind events in the consuming app.

## Unsupported props

- `addAction.onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `emptyIcon` — Function/render prop requires application code; it is not a literal or binding.
- `onExpandedChange` — Event handlers are not settable props; use component events/actions with an app binding.
