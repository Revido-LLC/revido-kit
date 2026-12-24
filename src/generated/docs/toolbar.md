# Toolbar

> A row of controls that is one tab stop with arrow-key navigation — filter and display bars.

- Status: **stable**
- Category: Actions
- Import: `import { Toolbar, ToolbarSeparator } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/toolbar

A row of controls that acts as one tab stop: Tab enters/leaves, arrow keys
move between controls. For filter bars, display options and editor
formatting rows. Needs an `aria-label`.

Fill it with Kit `Button`s, `MenuTrigger`s and toggles; split groups with
`ToolbarSeparator`. Not for page-level actions in the top bar (plain buttons),
switching views (use `SegmentedControl`) or a list page's search + filter row
(use `ViewToolbar`).

## When to use

- Filter / sort / display bars above lists.
- Formatting rows in editors.
- Timeline zoom and overlay controls.

## When not to use

- Page actions in the top bar — plain buttons.
- Switching views alone — use SegmentedControl.
- As the filter UI itself — filtering (field → values → active chips, Linear-style) is the FilterBuilder pattern; Toolbar only hosts its trigger.

## Keyboard

- Tab / Shift+Tab — enter or leave the whole toolbar; re-entry restores the last focused control.
- Horizontal: ArrowLeft / ArrowRight move between controls; ArrowDown opens a Select or Menu trigger.
- Vertical: ArrowUp / ArrowDown move between controls; Enter / Space open triggers.
- Enter / Space — activate the focused button or segmented choice; Escape closes an open overlay.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `children` | `ChildrenOrFunction<ToolbarRenderProps>` |  | The children of the component. A function may be provided to alter the children based on component state. |
| `orientation` | `Orientation` | `'horizontal'` | The orientation of the entire toolbar. |
| `render` | `DOMRenderFunction<"div", ToolbarRenderProps>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |

## Examples

### View controls

Filter, sort and display controls with active chips and Reset view.

Usage fragment · Supply the application values shown below.

```tsx
<Toolbar aria-label="View controls">
  <FilterButton fields={fields} value={filters} onChange={setFilters} />
  <SortMenu options={sorts} value={sort} defaultValue={DEFAULT_SORT} onChange={setSort} />
  <ToolbarSeparator />
  <DisplayOptions layouts={layouts} orderings={orderings} value={display} defaultValue={DEFAULT_DISPLAY} onChange={setDisplay} />
</Toolbar>
```

### Filter bar

Shows filter bar with Toolbar. Use it to filter / sort / display bars above lists.

Usage fragment · Supply the application values shown below.

```tsx
<Toolbar aria-label="Tasks controls" className="flex-wrap">
  <MenuTrigger>
    <Button variant="outline" size="md"><Filter /> Filter</Button>
    <Menu aria-label="Filter by">…</Menu>
  </MenuTrigger>
  <MenuTrigger>
    <Button variant="outline" size="md"><ArrowDownUp /> Sort</Button>
    <Menu aria-label="Sort by" selectionMode="single">…</Menu>
  </MenuTrigger>
  <ToolbarSeparator />
  <MenuTrigger>
    <Button variant="outline" size="md"><SlidersHorizontal /> Display</Button>
    <Menu aria-label="Display properties" selectionMode="multiple">…</Menu>
  </MenuTrigger>
</Toolbar>
```

### Editor formatting

Independent formatting toggles announce their state with aria-pressed.

Usage fragment · Supply the application values shown below.

```tsx
<Toolbar aria-label="Editor formatting">
  <Button variant="ghost" aria-pressed={bold} onPress={() => setBold(!bold)}><Bold /> Bold</Button>
  <Button variant="ghost" aria-pressed={italic} onPress={() => setItalic(!italic)}><Italic /> Italic</Button>
  <Button variant="ghost" aria-pressed={link} onPress={() => setLink(!link)}><Link /> Link</Button>
</Toolbar>
```

### Gantt zoom

Arrow to a zoom choice, then Enter or Space to select it. Today restores the current week in this demo.

Usage fragment · Supply the application values shown below.

```tsx
<Toolbar aria-label="Timeline zoom">
  <SegmentedControl aria-label="Zoom" size="md" value={zoom} onChange={setZoom}
    options={[{ value: "day", label: "Day" }, { value: "week", label: "Week" }, { value: "month", label: "Month" }]} />
  <ToolbarSeparator />
  <Button variant="outline" onPress={() => setZoom("week")}>Today</Button>
</Toolbar>
```

### Actions in two groups

Separate the buttons that change the view from the ones that do something with it.

Usage fragment · Supply the application values shown below.

```tsx
<Toolbar aria-label="Invoice actions">
  <Button variant="outline">Filter</Button>
  <Button variant="outline">Sort</Button>
  <ToolbarSeparator />
  <Button variant="ghost">Export</Button>
</Toolbar>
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
      ]
    },
    "orientation": {
      "type": "string",
      "enum": [
        "horizontal",
        "vertical"
      ],
      "description": "The orientation of the entire toolbar.",
      "default": "horizontal"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true
}
```

## Candidates

- `toolbar/actions-in-two-groups` — Separate the buttons that change the view from the ones that do something with it.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `children` — Function/render prop requires application code; it is not a literal or binding.
