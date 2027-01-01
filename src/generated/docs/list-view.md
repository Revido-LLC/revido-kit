# ListView

> Work-item list (GridList) with 36px rows and trailing property slots.

- Status: **stable**
- Category: Data display
- Import: `import { ListView, ListRow, ListRowGroup } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/list-view

Work-item list built on React Aria GridList: keyboard navigation,
single/multi selection, and optional reordering. Pair each row with `ListRow`
(title + trailing property slots). Pass `onReorder` for a sortable list: every
row can be dragged anywhere (long press on touch) and also has a drag handle and move up / move down
buttons (the keyboard and screen-reader way), with a drop line while dragging.

Use for issues, tasks and leads. Data-heavy admin tables should use
`DataTable`. Boards use the app kanban patterns.

## When to use

- Issue / task / lead lists with inline status and assignee.
- Keyboard-navigable selectable rows (J/K in the app layer).
- Lists the user puts in order (priority of services, steps) — pass `onReorder`.

## When not to use

- Dense multi-column data — use DataTable.
- Kanban — use the board patterns.

## Keyboard

- ↑ / ↓ — move between rows
- Enter / Space — activate the focused row
- Shift+↑ / ↓ — extend selection (multi)
- Reorderable lists: press and drag anywhere on a row (grab cursor on hover; touch: long press, so scrolling still works); links, buttons and inputs inside the row never start a drag
- Reorderable lists: Tab from a row to its drag handle and move up / move down buttons — Enter moves the row; Tab again leaves the row
- Reorderable lists: Enter on the drag handle starts a keyboard drag; ↑ / ↓ choose a place; Enter drops; Escape cancels

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode \| ((item: T) => ReactNode)` |  | The `ListRow`s, or a function that renders one per item. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `density` | `"default" \| "compact"` | `"default"` | Dense 36px rows (default) matching DESIGN.md list density. |
| `disallowEmptySelection` | `boolean` | `false` | Keeps at least one row selected: pressing the selected row, or Escape, no longer clears the selection. For a list beside the record it opens, where one row is always the open one. |
| `divided` | `boolean` | `false` | Rows run edge to edge with a hairline between them (on the edge of the `CardHeader`, 12px tall padding), for a list that fills a `Card` under its `CardHeader`, such as "Recent shipments". The list has a rule above its first row. Leave it off for a list that stands on the page. |
| `inset` | `ListInset` |  | Lines the text of the rows up with the title above the list, while the fill of a hovered or selected row is wider. `inside`: the list fills a `Card` without padding, a pane or a drawer, and its rows stay off the line around it. `outside`: the list stands in a padded `Card` or `CardContent`, and the fill reaches 12px past its edge. Ignored when `divided`. |
| `isReorderDisabled` | `boolean` | `false` | Keeps the handles and move buttons visible but disabled, e.g. while a save is running or for view-only users. |
| `onReorder` | `((keys: Key[], target: Key, position: ListReorderPosition) => void)` |  | Turns on reordering: every row drags from anywhere on it (long press on touch) and shows a drag handle and move up / move down buttons. Called with the moved keys, the row they were dropped on, and which side. The app reorders its items (see `reorderListItems`). A passed `dragAndDropHooks` is ignored when this is set. Give every row an `id`; a grouped list is one `ListView` per `ListRowGroup`, each reordering on its own. |
| `reorderDisabledReason` | `string` |  | Why reordering is locked; shown on the disabled move buttons (tooltip + screen-reader text). |
| `autoFocus` | `boolean \| FocusStrategy` |  | Whether to auto focus the gridlist or an option. |
| `defaultSelectedKeys` | `"all" \| Iterable<Key>` |  | The initial selected keys in the collection (uncontrolled). |
| `dependencies` | `readonly any[]` |  | Values that should invalidate the item cache when using dynamic collections. |
| `disabledBehavior` | `DisabledBehavior` | `'all'` | Whether `disabledKeys` applies to all interactions, or only selection. |
| `disabledKeys` | `Iterable<Key>` |  | The item keys that are disabled. These items cannot be selected, focused, or otherwise interacted with. |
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

### Divided in a card

`divided` rows span the card under its header, with a hairline between them: a dashboard card of recent items.

Usage fragment · Supply the application values shown below.

```tsx
<Card>
  <CardHeader>
    <CardTitle size="large"><h2>Recent shipments</h2></CardTitle>
    <CardAction><Button variant="outline" size="sm" href="/shipments">All shipments</Button></CardAction>
  </CardHeader>
  <ListView aria-label="Recent shipments" divided>
    <ListRow id="1" title="Femke Jansen" subtitle="Utrecht · DPD" href="/shipments/1" />
  </ListView>
</Card>
```

### Divided groups in a card

`ListRowGroup divided` insets the heading like the divided rows and the card header.

Usage fragment · Supply the application values shown below.

```tsx
<Card>
  <CardHeader><CardTitle size="large"><h2>Shipments</h2></CardTitle></CardHeader>
  <ListRowGroup divided label="Needs attention" count={1} />
  <ListView aria-label="Needs attention" divided>…</ListView>
</Card>
```

### Rounded rows in a card

`inset="inside"` keeps the fill of a selected row off the line around the card and lines its text up with the card header.

Usage fragment · Supply the application values shown below.

```tsx
<Card>
  <CardHeader><CardTitle size="large"><h2>Requests</h2></CardTitle></CardHeader>
  <ListView aria-label="Requests" inset="inside">…</ListView>
</Card>
```

### Icon beside first line

A two-line row keeps its leading icon beside the title.

Usage fragment · Supply the application values shown below.

```tsx
<ListView aria-label="Projects"><ListRow id="mobile" title="Mobile app" subtitle="Willow · In progress" leading={{ kind: "icon", icon: "folder-kanban" }} /></ListView>
```

### People beside the open record

`disallowEmptySelection` keeps the open row selected when it is pressed again, for a list beside the record it opens. `leading` takes a semantic visual or an element, such as a larger `Avatar`.

Usage fragment · Supply the application values shown below.

```tsx
<ListView aria-label="People" selectionMode="single" selectionBehavior="replace" disallowEmptySelection
  selectedKeys={[personId]} onSelectionChange={openPerson}>
  <ListRow id="ana" title="Ana Costa" subtitle="QA" leading={<Avatar name="Ana Costa" size="lg" />} />
</ListView>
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

### Sortable

`onReorder` makes every row draggable from anywhere on it (long press on touch), and adds a drag handle and move up / move down buttons; the app only reorders its items. The buttons are the keyboard and screen-reader way.

Usage fragment · Supply the application values shown below.

```tsx
<ListView
  aria-label="Services"
  items={services}
  selectionMode="none"
  onReorder={(keys, target, position) => setServices((items) => reorderListItems(items, keys, target, position))}
>
  {(item) => <ListRow id={item.id} title={item.title} />}
</ListView>
```

### Locked while saving

`isReorderDisabled` keeps the handles and buttons visible but disabled; `reorderDisabledReason` tells why.

Usage fragment · Supply the application values shown below.

```tsx
<ListView
  aria-label="Services"
  items={services}
  onReorder={save}
  isReorderDisabled={isSaving}
  reorderDisabledReason="Saving the new order…"
>
  {(item) => <ListRow id={item.id} title={item.title} />}
</ListView>
```

### Unpaid invoices

Write the rows by hand when a list is short and fixed; pass items when it can change.

Usage fragment · Supply the application values shown below.

```tsx
<ListView aria-label="Unpaid invoices">
  <ListRow id="inv-204" title="Harbor Studio" subtitle="INV-204" trailing="Due October 31" />
  <ListRow id="inv-207" title="Fernwood" subtitle="INV-207" trailing="Due November 4" />
</ListView>
```

## Tokens

- `h-row`
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 8%))
- `--background-selected` — Selected rows and items. Accent-tinted, translucent. (oklch(0.548 0.205 269.41 / 12%) / dark oklch(0.548 0.205 269.41 / 22%))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.5rem)
- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--size-step-1` — Kit inner-part size scale step 1 (4px). Parent layouts own component dimensions. (0.25rem)

## Related

- [ListRow](https://kit.revido.co/components/list-row.md)
- [DataTable](https://kit.revido.co/components/data-table.md)
- [StatusLabel](https://kit.revido.co/components/status-label.md)
- [Badge](https://kit.revido.co/components/badge.md)
- [Peek](https://kit.revido.co/components/peek.md)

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
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "children": {
      "anyOf": [
        {
          "x-kit": "node"
        },
        {
          "x-kit-unsupported": "Function or render prop; needs app code."
        }
      ],
      "description": "The `ListRow`s, or a function that renders one per item."
    },
    "disallowEmptySelection": {
      "type": "boolean",
      "description": "Keeps at least one row selected: pressing the selected row, or Escape, no longer clears the selection. For a list\nbeside the record it opens, where one row is always the open one.",
      "default": false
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
    "divided": {
      "type": "boolean",
      "description": "Rows run edge to edge with a hairline between them (on the edge of the `CardHeader`, 12px tall padding), for a\nlist that fills a `Card` under its `CardHeader`, such as \"Recent shipments\". The list has a\nrule above its first row. Leave it off for a list that stands on the page.",
      "default": false
    },
    "inset": {
      "type": "string",
      "enum": [
        "inside",
        "outside"
      ],
      "description": "Lines the text of the rows up with the title above the list, while the fill of a hovered or selected row is wider.\n`inside`: the list fills a `Card` without padding, a pane or a drawer, and its rows stay off the line around it.\n`outside`: the list stands in a padded `Card` or `CardContent`, and the fill reaches 12px past its edge.\nIgnored when `divided`."
    },
    "isReorderDisabled": {
      "type": "boolean",
      "description": "Keeps the handles and move buttons visible but disabled, e.g. while a save is running or for view-only users.",
      "default": false
    },
    "reorderDisabledReason": {
      "type": "string",
      "description": "Why reordering is locked; shown on the disabled move buttons (tooltip + screen-reader text)."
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
    "name": "onReorder",
    "payload": {
      "type": "object",
      "properties": {
        "keys": {
          "type": "array",
          "items": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "number"
              }
            ]
          }
        },
        "target": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "number"
            }
          ]
        },
        "position": {
          "type": "string",
          "enum": [
            "before",
            "after"
          ]
        }
      },
      "required": [
        "keys",
        "target",
        "position"
      ],
      "additionalProperties": false
    }
  },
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
- `list-view/unpaid-invoices` — Write the rows by hand when a list is short and fixed; pass items when it can change.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `children` — Function or render prop; needs app code.
- `onReorder` — Event handler; use component events/actions with an app binding.
- `selectedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `defaultSelectedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `onSelectionChange.payload` — Set is a runtime collection; supply a JSON array or object binding.
- `onSelectionChange` — Event handler; use component events/actions with an app binding.
