# Tabs

> Section navigation with panels: nest Tab elements in a labelled TabList and matching TabPanel ids. Initialize defaultSelectedKey or control selectedKey/onSelectionChange.

- Status: **stable**
- Category: Navigation
- Import: `import { Tabs, TabList, Tab, TabPanel } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/tabs

Segmented tabs — the one tab system in the Kit: a pill track with the
selected tab raised. Switches between views of the same object (Overview /
Activity / Files) or filters a list. `secondary` is quiet second-level
navigation beneath primary tabs (a month or sub-section switch); never use
it as the only tab row. For alternate presentations of the
same data with no panels (Board / List), use SegmentedControl.

Compose `TabList` + `Tab` (+ `TabPanel` when tabs swap content). Arrow keys
move between tabs. Not for page navigation between routes — pass `href` on
`Tab` only when each tab is a URL; not for on/off settings (use Switch).

## When to use

- Up to ~7 primary sections; the rest go in More.
- Sections of one object that each have their own content (Overview / Activity / Files) — tabs own a tabpanel.
- TabPanel is a flex column so nested narrow Pages can center; use gaps for sibling spacing and container padding for insets.
- Use variant="secondary" for second-level navigation beneath primary tabs, such as a month or sub-section switch.
- Use TabList overflow items for secondary sections when more than seven choices cannot fit.

## When not to use

- Never use the secondary variant as the only tab row.
- Choosing how the same data is presented (Board / List, Day / Week / Month) with no panels — use SegmentedControl.
- Navigating between unrelated pages — use the sidebar or links.
- On/off settings — use Switch.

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
| `size` | `TabsSize` | `"md"` | `md` (default) is 32px tall like a control; `sm` 28px for toolbars and panels. |
| `variant` | `"primary" \| "secondary"` | `"primary"` | `secondary` is second-level navigation beneath primary tabs; never the only tab row. |
| `children` | `ChildrenOrFunction<TabsRenderProps>` |  | The children of the component. A function may be provided to alter the children based on component state. |
| `disabledKeys` | `Iterable<Key>` |  | The item keys that are disabled. These items cannot be selected, focused, or otherwise interacted with. |
| `keyboardActivation` | `"automatic" \| "manual"` | `'automatic'` | Whether tabs are activated automatically on focus or manually. |
| `render` | `DOMRenderFunction<"div", TabsRenderProps>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |

## Examples

### Secondary navigation

A quiet month switch beneath primary section tabs. Never use secondary as the only tab row.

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

### With overflow

More shares the segmented track and displays the active secondary section. The narrow example automatically moves trailing sections into its menu; the selected primary tab stays visible.

Usage fragment · Supply the application values shown below.

```tsx
<Tabs defaultSelectedKey="overview">
  <TabList aria-label="Project sections" overflow={{ items: [
    { id: "triage", label: "Triage", leading: { kind: "icon", icon: <Inbox /> } },
    { id: "updates", label: "Updates", leading: { kind: "icon", icon: <Bell /> }, badge: true },
  ] }}>
    <Tab id="overview">Overview</Tab>
    <Tab id="issues">Issues</Tab>
    <Tab id="team">Team</Tab>
  </TabList>
  <TabPanel id="triage">…</TabPanel>
</Tabs>
```

### With panels

Shows with panels with Tabs. Use it for up to ~7 primary sections; the rest go in More.

Usage fragment · Supply the application values shown below.

```tsx
<Tabs defaultSelectedKey="overview">
  <TabList aria-label="Deal">
    <Tab id="overview">Overview</Tab>
    <Tab id="activity">Activity</Tab>
  </TabList>
  <TabPanel id="overview">…</TabPanel>
  <TabPanel id="activity">…</TabPanel>
</Tabs>
```

### Sizes and icons

md matches a 32px control; sm (28px) for toolbars.

Usage fragment · Supply the application values shown below.

```tsx
<Tabs size="sm" selectedKey={layout} onSelectionChange={setLayout}>
  <TabList aria-label="Layout">
    <Tab id="list"><List /> List</Tab>
    <Tab id="board"><LayoutGrid /> Board</Tab>
  </TabList>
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

- Readiness: **agent-actionable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "size": {
      "type": "string",
      "enum": [
        "sm",
        "md"
      ],
      "description": "`md` (default) is 32px tall like a control; `sm` 28px for toolbars and panels.",
      "default": "md"
    },
    "variant": {
      "type": "string",
      "enum": [
        "primary",
        "secondary"
      ],
      "description": "`secondary` is second-level navigation beneath primary tabs; never the only tab row.",
      "default": "primary"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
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
    "isDisabled": {
      "type": "boolean"
    },
    "selectedKey": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "number"
        }
      ]
    },
    "defaultSelectedKey": {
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

### Events

```json
[
  {
    "name": "onSelectionChange",
    "payload": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "number"
        }
      ]
    }
  }
]
```

### Agent actions

```json
[
  {
    "name": "tabs.select",
    "args": {
      "type": "object",
      "properties": {
        "key": {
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
      "required": [
        "key"
      ],
      "additionalProperties": false
    },
    "kind": "view",
    "risk": "low",
    "reversible": true,
    "describe": "Select an enabled tab by its key in this mounted tab group. This changes the local view only."
  }
]
```

Commands validate shape only. The app authorizes and persists them; destructive actions always require a person.

## Candidates

- `tabs/secondary-navigation` — A quiet month switch beneath primary section tabs. Never use secondary as the only tab row.
- `tabs/with-panels` — Shows with panels with Tabs. Use it for up to ~7 primary sections; the rest go in More.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `children` — Function/render prop requires application code; it is not a literal or binding.
- `onSelectionChange` — Event handlers are not settable props; use component events/actions with an app binding.
