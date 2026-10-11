# Toolbar

> A row of controls that is one tab stop with arrow-key navigation — filter and display bars.

- Status: **beta**
- Category: Actions
- Import: `import { Toolbar, ToolbarSeparator } from "@revido-llc/kit";`
- Live docs: /design/components/toolbar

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

## When not to use

- Page actions in the top bar — plain buttons.
- Switching views — use Tabs.
- As the filter UI itself — filtering (field → values → active chips, Linear-style) is the FilterBuilder pattern; Toolbar only hosts its trigger.

## Keyboard

- Tab — enter / leave the toolbar
- ArrowLeft / ArrowRight — move between controls

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `className` | `string` |  |  |
| `children` | `ChildrenOrFunction<ToolbarRenderProps>` |  | The children of the component. A function may be provided to alter the children based on component state. |
| `orientation` | `Orientation` | `'horizontal'` | The orientation of the entire toolbar. |
| `render` | `DOMRenderFunction<"div", ToolbarRenderProps>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |

## Examples

### View controls

The list toolbar with state: FilterButton, SortMenu and DisplayOptions show what's applied, chips list active filters, Reset view restores the defaults.

```tsx
<Toolbar aria-label="View controls">
  <FilterButton … />
  <SortMenu … />
  <ToolbarSeparator />
  <DisplayOptions … />
</Toolbar>
```

### Filter bar

```tsx
<Toolbar aria-label="Tasks controls">
  <MenuTrigger>
    <Button variant="outline" size="sm"><Filter /> Filter</Button>
    <Menu aria-label="Filter by">…</Menu>
  </MenuTrigger>
  <MenuTrigger>
    <Button variant="outline" size="sm"><ArrowDownUp /> Sort</Button>
    <Menu aria-label="Sort by" selectionMode="single" defaultSelectedKeys={["updated"]}>…</Menu>
  </MenuTrigger>
  <ToolbarSeparator />
  <MenuTrigger>
    <Button variant="outline" size="sm"><SlidersHorizontal /> Display</Button>
    <Menu aria-label="Display properties" selectionMode="multiple">…</Menu>
  </MenuTrigger>
</Toolbar>
```

### With segmented tabs

```tsx
<Toolbar aria-label="View controls">
  <Tabs size="sm">…</Tabs>
  <ToolbarSeparator />
  <Button variant="outline" size="sm"><Filter /> Filter</Button>
</Toolbar>
```

## Tokens

- `--border` — Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))

## Related

- [Button](/design/components/button.md)
- [Menu](/design/components/menu.md)
- [Tabs](/design/components/tabs.md)
