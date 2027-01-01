# SidebarGroup

> A titled run of items ("Workspace", "Revenue").

- Status: **stable**
- Category: Navigation
- Import: `import { SidebarGroup } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/sidebar-group

A titled run of items ("Workspace", "Revenue"). Items are 32px, 2px apart.

## When to use

- Use SidebarGroup in Sidebar.

## When not to use

- Use Sidebar for the full pattern.

## Keyboard

- Tab — move through items (the rail shows the label as a tooltip on focus)
- Enter — open the item; Enter / Space on a section expands it (peeks from the rail)
- Escape — close a peeking sidebar

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `headingLevel` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | `2` | Outline level of the heading, to fit the headings around the sidebar. It does not change the look. |
| `label` | `ReactNode` |  | Small group heading; a hairline in the rail. Write it as it reads: the theme shows it in capitals, or as written with `font: { labels: "sentence" }` in `createTheme`. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

See [Sidebar](https://kit.revido.co/components/sidebar.md) for the complete composition.

## Examples

### Expanded

Shows SidebarGroup in the Sidebar pattern. Use it when composing that part of Sidebar.

Usage fragment · Supply the application values shown below.

```tsx
const [active, setActive] = useState("home");
<SidebarGroup label="Workspace">
  <SidebarItem onPress={() => setActive("home")} icon={<Home />} isActive={active === "home"}>Home</SidebarItem>
  <SidebarItem onPress={() => setActive("inbox")} icon={<Inbox />} badge={4} isActive={active === "inbox"}>Inbox</SidebarItem>
</SidebarGroup>
```

## Tokens

- `--sidebar` — Role: canvas surface tier. Sidebar background. Theme: sidebar.surface. (oklch(0.964 0.0027 75) / dark oklch(0.145 0.0046 75))
- `--sidebar-foreground` — Role: readable text on the canvas tier. Sidebar item text. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--sidebar-accent` — Role: active item layer on the canvas tier. Active sidebar item. Theme: sidebar.current. (oklch(0.13 0.0044 75 / 11%) / dark oklch(1 0 75 / 14%))
- `--sidebar-border` — Sidebar separators. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--sidebar-marker` — Width of the brand marker beside the active sidebar item; 0 hides it. Theme: sidebar.marker. (0rem)
- `--sidebar-width` — Expanded sidebar width. (220px)
- `--sidebar-width-collapsed` — Collapsed sidebar icon rail: a 32px item plus 8px either side. (48px)
- `--size-control` — Default control height. (2rem)
- `--shadow-popover` — Menus, popovers, tooltips. (0 2px 4px 0px oklch(0.25 0.02 75 / 6%), 0 8px 24px -4px oklch(0.25 0.02 75 / 14%) / dark 0 0 0 1px oklch(1 0 0 / 6%), 0 8px 24px -4px oklch(0 0 0 / 50%))

## Related

- [AppFrame](https://kit.revido.co/components/app-frame.md)
- [Breadcrumbs](https://kit.revido.co/components/breadcrumbs.md)
- [Tabs](https://kit.revido.co/components/tabs.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `label`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "label": {
      "x-kit": "node",
      "description": "Small group heading; a hairline in the rail. Write it as it reads: the theme shows it in capitals, or as written with `font: { labels: \"sentence\" }` in `createTheme`."
    },
    "headingLevel": {
      "type": "number",
      "enum": [
        1,
        2,
        3,
        4,
        5,
        6
      ],
      "description": "Outline level of the heading, to fit the headings around the sidebar. It does not change the look.",
      "default": 2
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

- `sidebar-group/row-states` — Pinned and disabled rows.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
