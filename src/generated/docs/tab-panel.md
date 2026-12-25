# TabPanel

> Content for the `Tab` with the same `id`.

- Status: **stable**
- Category: Navigation
- Import: `import { TabPanel } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/tab-panel

Content for the `Tab` with the same `id`. Only the selected panel renders.

## When to use

- Use TabPanel in Tabs.

## When not to use

- Use Tabs for the full pattern.

## Keyboard

- ArrowLeft / ArrowRight — move and select
- Home / End — first / last tab
- Enter / Space / ArrowDown on More — open the menu
- Escape in More — close and return focus
- Tab — into the panel

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `children` | `ChildrenOrFunction<TabPanelRenderProps>` |  | The children of the component. A function may be provided to alter the children based on component state. |
| `render` | `DOMRenderFunction<"div", TabPanelRenderProps>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
| `shouldForceMount` | `boolean` | `false` | Whether to mount the tab panel in the DOM even when it is not currently selected. Inactive tab panels are inert and cannot be interacted with. They must be styled appropriately so this is clear to the user visually. |

See [Tabs](https://kit.revido.co/components/tabs.md) for the complete composition.

## Examples

### Secondary navigation

Shows TabPanel in the Tabs pattern. Use it when composing that part of Tabs.

Usage fragment · Supply the application values shown below.

```tsx
<Tabs defaultSelectedKey="month-close">
  <TabList aria-label="Finance sections">
    <Tab id="summary">Summary</Tab>
    <Tab id="month-close">Month close</Tab>
  </TabList>
  <TabPanel id="summary">Finance summary.</TabPanel>
  <TabPanel id="month-close">
    <Tabs variant="secondary" defaultSelectedKey="september">
      <TabList aria-label="Month close period">
        <Tab id="september">September</Tab>
        <Tab id="october">October</Tab>
      </TabList>
      <TabPanel id="september">September close.</TabPanel>
      <TabPanel id="october">October close.</TabPanel>
    </Tabs>
  </TabPanel>
</Tabs>
```

## Tokens

- `--background-sunken` — Recessed areas inside a surface: table headers, wells, code blocks. (oklch(0.95 0.0029 75) / dark oklch(0.145 0.0046 75))
- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--shadow-card` — Card elevation, scaled by the theme's shadow.card. Light only — dark cards separate by lightness + border. (0 1px 2px 0px oklch(0.25 0.02 75 / 6%), 0 1px 3px 0px oklch(0.25 0.02 75 / 8%) / dark 0 0 #0000)
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--foreground` — Role: primary text tier on page, raised and overlay surfaces. Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--radius-button` — Buttons, icon buttons, segmented tabs and button toolbars. A full pill unless the theme sets radius.button. (9999px)

## Related

- [SegmentedControl](https://kit.revido.co/components/segmented-control.md)
- [Toolbar](https://kit.revido.co/components/toolbar.md)
- [Button](https://kit.revido.co/components/button.md)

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
    "id": {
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
  "additionalProperties": false,
  "x-kit-aria": true
}
```

## Candidates

- `tab-panel/secondary-navigation` — A quiet month switch beneath primary section tabs. Never use secondary as the only tab row.
- `tab-panel/with-panels` — Shows with panels with Tabs. Use it for up to ~7 primary sections; the rest go in More.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `children` — Function/render prop requires application code; it is not a literal or binding.
