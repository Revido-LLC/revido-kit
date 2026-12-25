# SidebarItem

> One navigation row: icon + label, 32px, tinted when active.

- Status: **stable**
- Category: Navigation
- Import: `import { SidebarItem } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/sidebar-item

One navigation row: icon + label, 32px, tinted when active. In the rail it
shows the icon only, with the label as a right-hand tooltip and still in
the accessible name. Navigating closes a peeking sidebar.

## When to use

- Use SidebarItem in Sidebar.

## When not to use

- Use Sidebar for the full pattern.

## Keyboard

- Tab — move through items (the rail shows the label as a tooltip on focus)
- Enter — open the item; Enter / Space on a section expands it (peeks from the rail)
- Escape — close a peeking sidebar

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `aria-current` | `"page" \| "true"` |  | What the current row stands for: `page` (default) for a destination, `true` for a view, mailbox or filter switched on the same page. Also selects the row when `isActive` is omitted, so a router can provide it. |
| `asChild` | `boolean` |  | Render your own link (e.g. Next's `<Link>` for prefetching) with item styles: `<SidebarItem asChild icon={…}><Link href="/x">Projects</Link></SidebarItem>`. |
| `badge` | `ReactNode` |  | Trailing count or status, hidden in the rail. |
| `badgeLabel` | `string` |  | Accessible text for an icon-only badge, such as "Pinned". |
| `children` | `ReactNode` |  | The label; with `asChild`, the child element's own children. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `count` | `number` |  | Needs-attention count; inline when expanded and positioned on the item corner in a rail. |
| `disabledReason` | `string` |  | Explain why the sidebar item cannot be used; provide it when disabling an available-looking action. |
| `href` | `string` |  | Destination (routed through KitProvider's navigate). |
| `icon` | `ReactNode` |  | Leading 16px icon (required for a readable rail). |
| `isActive` | `boolean` |  | Current item: tinted row, `aria-current="page"` unless `aria-current` says otherwise. |
| `isDisabled` | `boolean` | `false` | Disable navigation or the action while retaining its reason. |
| `onPress` | `(() => void)` |  | Action instead of navigation. |
| `tooltip` | `string` |  | Plain-text label for the rail tooltip when `children` isn't a string. |
| `trailing` | `ReactNode` |  | Non-interactive trailing visual. Give it a label when it conveys information. |
| `trailingLabel` | `string` |  | Text for the trailing control in the sidebar item; customize it for the surrounding action. |

See [Sidebar](https://kit.revido.co/components/sidebar.md) for the complete composition.

## Examples

### Expanded

Shows SidebarItem in the Sidebar pattern. Use it when composing that part of Sidebar.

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

- Slots: `icon`, `children`, `badge`, `trailing`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "icon": {
      "x-kit": "node",
      "description": "Leading 16px icon (required for a readable rail)."
    },
    "children": {
      "x-kit": "node",
      "description": "The label; with `asChild`, the child element's own children."
    },
    "href": {
      "type": "string",
      "description": "Destination (routed through KitProvider's navigate)."
    },
    "isActive": {
      "type": "boolean",
      "description": "Current item: tinted row, `aria-current=\"page\"` unless `aria-current` says otherwise."
    },
    "badge": {
      "x-kit": "node",
      "description": "Trailing count or status, hidden in the rail."
    },
    "badgeLabel": {
      "type": "string",
      "description": "Accessible text for an icon-only badge, such as \"Pinned\"."
    },
    "trailing": {
      "x-kit": "node",
      "description": "Non-interactive trailing visual. Give it a label when it conveys information."
    },
    "trailingLabel": {
      "type": "string",
      "description": "Text for the trailing control in the sidebar item; customize it for the surrounding action."
    },
    "isDisabled": {
      "type": "boolean",
      "description": "Disable navigation or the action while retaining its reason.",
      "default": false
    },
    "disabledReason": {
      "type": "string",
      "description": "Explain why the sidebar item cannot be used; provide it when disabling an available-looking action."
    },
    "count": {
      "type": "number",
      "description": "Needs-attention count; inline when expanded and positioned on the item corner in a rail."
    },
    "tooltip": {
      "type": "string",
      "description": "Plain-text label for the rail tooltip when `children` isn't a string."
    },
    "asChild": {
      "type": "boolean",
      "description": "Render your own link (e.g. Next's `<Link>` for prefetching) with item\nstyles: `<SidebarItem asChild icon={…}><Link href=\"/x\">Projects</Link></SidebarItem>`."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "patternProperties": {
    "^aria-(current)$": {
      "type": "string",
      "enum": [
        "page",
        "true"
      ]
    }
  }
}
```

### Events

```json
[
  {
    "name": "onPress",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  }
]
```

## Candidates

- `sidebar-item/rev-current-pinned-disabled-and-empty` — A current chat, readable Pinned badge, disabled row with reason, View more and an empty Recents state. Open the phone sheet with the navigation trigger.

## Unsupported props

- `onPress` — Event handlers are not settable props; use component events/actions with an app binding.
