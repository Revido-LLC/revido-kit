# SidebarSection

> A collapsible branch of the navigation (e.g.

- Status: **stable**
- Category: Navigation
- Import: `import { SidebarSection } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/sidebar-section

A collapsible branch of the navigation (e.g. "Admin" with its pages). In
the rail it is a single icon: pressing it peeks the full sidebar with the
section open, so nested pages stay one click away.

## When to use

- Use SidebarSection in Sidebar.

## When not to use

- Use Sidebar for the full pattern.

## Keyboard

- Tab — move through items (the rail shows the label as a tooltip on focus)
- Enter — open the item; Enter / Space on a section expands it (peeks from the rail)
- Escape — close a peeking sidebar

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  | Nested items (28px rows, 14px icons), shown indented under the header when expanded. |
| `label` (required) | `string` |  | Accessible name for the sidebar section; provide it when the control needs a clear label. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `defaultExpanded` | `boolean` | `false` | Initial uncontrolled expanded for the sidebar section; use it when the application does not control subsequent changes. |
| `expanded` | `boolean` |  | Controlled expanded state. |
| `icon` | `ReactNode` |  | Icon shown by sidebar section; choose it when the item needs a recognizable visual cue. |
| `isActive` | `boolean` |  | Highlights the header (e.g. the current page is inside the section). |
| `onExpandedChange` | `((expanded: boolean) => void)` |  | Receive expanded changes from the sidebar section; use it to synchronize controlled state. |

See [Sidebar](https://kit.revido.co/components/sidebar.md) for the complete composition.

## Examples

### Rev current, pinned, disabled and empty

Shows SidebarSection in the Sidebar pattern. Use it when composing that part of Sidebar.

Usage fragment · Supply the application values shown below.

```tsx
// The parent app shell gives Sidebar its width using --sidebar-width or --sidebar-width-collapsed.
<SidebarProvider><SidebarTrigger /><Sidebar><SidebarHeader>Rev</SidebarHeader><SidebarContent><SidebarGroup label="Rev"><SidebarSection label="More"><SidebarItem href="/reports" isDisabled disabledReason="Reports are paused">Reports</SidebarItem></SidebarSection></SidebarGroup></SidebarContent><SidebarFooter><SidebarToggle /></SidebarFooter></Sidebar></SidebarProvider>
```

## Tokens

- `--sidebar` — Role: canvas surface tier. Sidebar background. Theme: sidebar.surface. (oklch(0.964 0.0027 75) / dark oklch(0.145 0.0046 75))
- `--sidebar-foreground` — Role: readable text on the canvas tier. Sidebar item text. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--sidebar-accent` — Role: active item layer on the canvas tier. Active sidebar item. Theme: sidebar.current. (oklch(0.13 0.0044 75 / 11%) / dark oklch(1 0 75 / 14%))
- `--sidebar-border` — Sidebar separators. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--sidebar-width` — Expanded sidebar width. (220px)
- `--sidebar-width-collapsed` — Collapsed sidebar icon rail: a 32px item plus 8px either side. (48px)
- `--size-control` — Default control height. (2rem)
- `--shadow-popover` — Menus, popovers, tooltips. (0 2px 4px 0px oklch(0.25 0.02 75 / 6%), 0 8px 24px -4px oklch(0.25 0.02 75 / 14%) / dark 0 0 0 1px oklch(1 0 0 / 6%), 0 8px 24px -4px oklch(0 0 0 / 50%))

## Related

- [Tooltip](https://kit.revido.co/components/tooltip.md)
- [Breadcrumbs](https://kit.revido.co/components/breadcrumbs.md)
- [Tabs](https://kit.revido.co/components/tabs.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `icon`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "icon": {
      "x-kit": "node",
      "description": "Icon shown by sidebar section; choose it when the item needs a recognizable visual cue."
    },
    "label": {
      "type": "string",
      "description": "Accessible name for the sidebar section; provide it when the control needs a clear label."
    },
    "isActive": {
      "type": "boolean",
      "description": "Highlights the header (e.g. the current page is inside the section)."
    },
    "expanded": {
      "type": "boolean",
      "description": "Controlled expanded state."
    },
    "defaultExpanded": {
      "type": "boolean",
      "description": "Initial uncontrolled expanded for the sidebar section; use it when the application does not control subsequent changes.",
      "default": false
    },
    "children": {
      "x-kit": "node",
      "description": "Nested items (28px rows, 14px icons), shown indented under the header when expanded."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    }
  },
  "additionalProperties": false,
  "required": [
    "label",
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

- `sidebar-section/rev-current-pinned-disabled-and-empty` — A current chat, readable Pinned badge, disabled row with reason, View more and an empty Recents state. Open the phone sheet with the navigation trigger.

## Unsupported props

- `onExpandedChange` — Event handlers are not settable props; use component events/actions with an app binding.
