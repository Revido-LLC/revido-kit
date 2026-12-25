# ToolbarSeparator

> A thin divider between groups of toolbar controls (orientation follows the toolbar).

- Status: **stable**
- Category: Actions
- Import: `import { ToolbarSeparator } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/toolbar-separator

A thin divider between groups of toolbar controls (orientation follows the toolbar).

## When to use

- Use ToolbarSeparator in Toolbar.

## When not to use

- Use Toolbar for the full pattern.

## Keyboard

- Tab / Shift+Tab — enter or leave the whole toolbar; re-entry restores the last focused control.
- Horizontal: ArrowLeft / ArrowRight move between controls; ArrowDown opens a Select or Menu trigger.
- Vertical: ArrowUp / ArrowDown move between controls; Enter / Space open triggers.
- Enter / Space — activate the focused button or segmented choice; Escape closes an open overlay.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

See [Toolbar](https://kit.revido.co/components/toolbar.md) for the complete composition.

## Examples

### View toolbar (filter · sort · display · reset)

Shows ToolbarSeparator in the Toolbar pattern. Use it when composing that part of Toolbar.

Usage fragment · Supply the application values shown below.

```tsx
<Toolbar aria-label="View controls">
  <FilterButton fields={fields} value={filters} onChange={setFilters} />
  <SortMenu options={sorts} value={sort} defaultValue={DEFAULT_SORT} onChange={setSort} />
  <ToolbarSeparator />
  <DisplayOptions layouts={layouts} orderings={orderings} value={display} defaultValue={DEFAULT_DISPLAY} onChange={setDisplay} />
</Toolbar>
{modified ? <Button variant="ghost" size="xs" onPress={resetView}><RotateCcw /> Reset view</Button> : null}
<FilterChips fields={fields} value={filters} onChange={setFilters} />
```

## Tokens

- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))

## Related

- [Button](https://kit.revido.co/components/button.md)
- [Menu](https://kit.revido.co/components/menu.md)
- [Select](https://kit.revido.co/components/select.md)
- [SegmentedControl](https://kit.revido.co/components/segmented-control.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    }
  },
  "additionalProperties": false
}
```

## Candidates

- `toolbar-separator/actions-in-two-groups` — Separate the buttons that change the view from the ones that do something with it.
