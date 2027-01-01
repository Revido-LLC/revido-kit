# WorkItemList

> Quiet, divider-free collection of related tasks, features, bugs or dependencies.

- Status: **stable**
- Category: Data display
- Import: `import { WorkItemList } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/work-item-list

Quiet, divider-free collection of related tasks, features, bugs or dependencies.
Name the group with `aria-label` and compose WorkItemRow plus InlineAddRow.
Arrow Up/Down and Home/End move between record buttons; Tab reaches their
sibling quick controls. Controls keep their own arrow keys. Use ListView for
selectable collections and DataTable for sortable, multi-column data.

## When to use

- Use WorkItemList in WorkItemRow.

## When not to use

- Use WorkItemRow for the full pattern.

## Keyboard

- ↑/↓, Home/End move between record buttons in WorkItemList.
- Enter/Space opens the record; Tab reaches sibling controls.
- F2 or pencil renames; Enter/blur saves, Escape cancels.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `compact` | `boolean` | `false` | Defaults all child rows to 32px drawer density; rows may override it. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Sample

Short and complete, with made-up data.

```tsx
import { WorkItemList, WorkItemRow } from "@revido/kit";

export function Example() {
  return (
    <WorkItemList aria-label="Tasks">
      <WorkItemRow item={{ id: "1", name: "Write the release notes" }} identifier="WEB-1" leading={{ kind: "status", category: "in-progress" }} />
    </WorkItemList>
  );
}
```

See [WorkItemRow](https://kit.revido.co/components/work-item-row.md) for the complete composition.

## Examples

### Densities

Shows WorkItemList in the WorkItemRow pattern. Use it when composing that part of WorkItemRow.

Usage fragment · Supply the application values shown below.

```tsx
<WorkItemList aria-label="Tasks" compact>
  <WorkItemRow item={task} identifier={task.display_id} onOpen={openTask}
    onNameChange={renameTask} leading={<PropertySelect label="Status" presentation="icon" size="xs" {...statusProps} />}
    metadata={<ProgressPill variant="ghost" value={40} />} actions={quickIconControls} actionsAlwaysVisible />
  <InlineAddRow label="Add task" onCreate={createTask} />
</WorkItemList>
```

## Tokens

- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 8%))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.5rem)
- `h-control`
- `h-row`

## Related

- [InlineAddRow](https://kit.revido.co/components/inline-add-row.md)
- [Option](https://kit.revido.co/components/option.md)
- [StatusIcon](https://kit.revido.co/components/status-icon.md)
- [Avatar](https://kit.revido.co/components/avatar.md)
- [ProgressPill](https://kit.revido.co/components/progress-pill.md)
- [PropertySelect](https://kit.revido.co/components/property-select.md)

## Agent readiness

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "compact": {
      "type": "boolean",
      "description": "Defaults all child rows to 32px drawer density; rows may override it.",
      "default": false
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
  "x-kit-aria": true
}
```

## Candidates

- `work-item-list/densities` — Shows densities with WorkItemRow. Use it for child tasks, features, bugs or dependency records inside a record section. (documented: Prop item is not a literal or binding.)

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
