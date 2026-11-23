# ListView

> Work-item list (GridList) with 36px rows and trailing property slots.

- Status: **stable**
- Category: Data display
- Import: `import { ListView, ListRow, ListRowGroup } from "@revido-llc/kit";`
- Live docs: /design/components/list-view

Work-item list built on React Aria GridList: keyboard navigation,
single/multi selection, and optional drag. Pair each row with `ListRow`
(title + trailing property slots).

Use for issues, tasks and leads. Data-heavy admin tables should use
`DataTable`. Boards use the app kanban patterns.

## When to use

- Issue / task / lead lists with inline status and assignee.
- Keyboard-navigable selectable rows (J/K in the app layer).

## When not to use

- Dense multi-column data — use DataTable.
- Kanban — use the board patterns.

## Keyboard

- ↑ / ↓ — move between rows
- Enter / Space — activate the focused row
- Shift+↑ / ↓ — extend selection (multi)

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode \| ((item: T) => ReactNode)` |  | Content rendered inside the list view; provide it when composing its body or slots. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `density` | `"default" \| "compact"` | `"default"` | Dense 36px rows (default) matching DESIGN.md list density. |
| `autoFocus` | `boolean \| FocusStrategy` |  | Whether to auto focus the gridlist or an option. |
| `defaultSelectedKeys` | `"all" \| Iterable<Key>` |  | The initial selected keys in the collection (uncontrolled). |
| `dependencies` | `readonly any[]` |  | Values that should invalidate the item cache when using dynamic collections. |
| `disabledBehavior` | `DisabledBehavior` | `'all'` | Whether `disabledKeys` applies to all interactions, or only selection. |
| `disabledKeys` | `Iterable<Key>` |  | The item keys that are disabled. These items cannot be selected, focused, or otherwise interacted with. |
| `disallowEmptySelection` | `boolean` |  | Whether the collection allows empty selection. |
| `disallowTypeAhead` | `boolean` | `false` | Whether typeahead navigation is disabled. |
| `dragAndDropHooks` | `DragAndDropHooks<NoInfer<T>>` |  | The drag and drop hooks returned by `useDragAndDrop` used to enable drag and drop behavior for the GridList. |
| `escapeKeyBehavior` | `"clearSelection" \| "none"` | `'clearSelection'` | Whether pressing the escape key should clear selection in the grid list or not. Most experiences should not modify this option as it eliminates a keyboard user's ability to easily clear selection. Only use if the escape key is being handled externally or should not trigger selection clearing contextually. |
| `items` | `Iterable<T>` |  | Item objects in the collection. |
| `keyboardNavigationBehavior` | `"arrow" \| "tab"` | `'arrow'` | Whether keyboard navigation to focusable elements within grid list items is via the left/right arrow keys or the tab key. |
| `onAction` | `((key: Key) => void)` |  | Handler that is called when a user performs an action on an item. The exact user event depends on the collection's `selectionBehavior` prop and the interaction modality. |
| `orientation` | `Orientation` | `'vertical'` | The primary orientation of the items. Usually this is the direction that the collection scrolls. |
| `render` | `DOMRenderFunction<"div", GridListRenderProps>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
| `renderEmptyState` | `((props: GridListRenderProps) => ReactNode)` |  | Provides content to display when there are no items in the list. |
| `selectedKeys` | `"all" \| Iterable<Key>` |  | The currently selected keys in the collection (controlled). |
| `selectionBehavior` | `SelectionBehavior` | `'toggle'` | How multiple selection should behave in the collection. |
| `selectionMode` | `SelectionMode` | `"single"` | The type of selection that is allowed in the collection. |
| `shouldSelectOnPressUp` | `boolean` |  | Whether selection should occur on press up instead of press down. |
| `UNSTABLE_focusOnEntry` | `"first" \| "last"` |  | Which item in the collection to focus when tabbing into the collection. Overrides default roving tab index like behavior. |

## Examples

### Icon beside first line

A two-line row keeps its leading icon beside the title.

Usage fragment · Supply the application values shown below.

```tsx
<ListView aria-label="Projects"><ListRow id="mobile" title="Mobile app" subtitle="Acme · In progress" leading={{ kind: "icon", icon: "folder-kanban" }} /></ListView>
```

### With property slots

Shows with property slots with ListView. Use it for issue / task / lead lists with inline status and assignee.

Usage fragment · Supply the application values shown below.

```tsx
<ListView aria-label="Tasks" items={tasks} selectionMode="single">
  {(item) => (
    <ListRow
      id={item.id}
      title={item.title}
      trailing={<StatusLabel category={item.category}>{item.category}</StatusLabel>}
    />
  )}
</ListView>
```

### Grouped

Shows grouped with ListView. Use it for issue / task / lead lists with inline status and assignee.

Usage fragment · Supply the application values shown below.

```tsx
<ListRowGroup label="In progress" count={3} />
<ListView aria-label="In progress" items={inProgress}>…</ListView>
```

### Literal anatomy

Static component anatomy; bind events in the consuming app.

Usage fragment · Supply the application values shown below.

```tsx
<ListView aria-label="Drafts"><ListRow id="draft" title="Draft proposal" /></ListView>
```

## Tokens

- `h-row`
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 4.5%) / dark oklch(1 0 75 / 6%))
- `--background-selected` — Selected rows and items. Accent-tinted, translucent. (oklch(0.548 0.205 269.41 / 10%) / dark oklch(0.548 0.205 269.41 / 20%))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)

## Related

- [ListRow](/design/components/list-row.md)
- [DataTable](/design/components/data-table.md)
- [StatusLabel](/design/components/status-label.md)
- [Badge](/design/components/badge.md)
- [Peek](/design/components/peek.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit`

- Slots: `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "children": {
      "anyOf": [
        {
          "x-kit": "node"
        },
        {
          "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding."
        }
      ],
      "description": "Content rendered inside the list view; provide it when composing its body or slots."
    },
    "density": {
      "type": "string",
      "enum": [
        "default",
        "compact"
      ],
      "description": "Dense 36px rows (default) matching DESIGN.md list density.",
      "default": "default"
    },
    "id": {
      "type": "string"
    },
    "selectionMode": {
      "type": "string",
      "enum": [
        "none",
        "single",
        "multiple"
      ],
      "description": "The type of selection that is allowed in the collection.",
      "default": "single"
    },
    "selectedKeys": {
      "$ref": "#/definitions/shared1"
    },
    "defaultSelectedKeys": {
      "$ref": "#/definitions/shared1"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "required": [
    "children"
  ],
  "definitions": {
    "shared1": {
      "anyOf": [
        {
          "type": "string",
          "const": "all"
        },
        {
          "x-kit-unsupported": "Iterable is a runtime collection; supply a JSON array or object binding."
        }
      ]
    }
  }
}
```

### Events

```json
[
  {
    "name": "onSelectionChange",
    "payload": {
      "anyOf": [
        {
          "type": "string",
          "const": "all"
        },
        {
          "x-kit-unsupported": "Set is a runtime collection; supply a JSON array or object binding."
        }
      ]
    }
  }
]
```

## Candidates

- `list-view/icon-beside-first-line` — A two-line row keeps its leading icon beside the title.
- `list-view/literal-anatomy` — Static component anatomy; bind events in the consuming app.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `children` — Function/render prop requires application code; it is not a literal or binding.
- `selectedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `defaultSelectedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `onSelectionChange.payload` — Set is a runtime collection; supply a JSON array or object binding.
- `onSelectionChange` — Event handlers are not settable props; use component events/actions with an app binding.
