# SidebarItem

> One navigation row: icon + label, 32px, tinted when active.

- Status: **stable**
- Category: Navigation
- Import: `import { SidebarItem } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/sidebar-item

One navigation row: icon + label, 32px, tinted when active. In the rail it
shows the icon only, with the label as a right-hand tooltip and still in
the accessible name. Navigating closes a peeking sidebar and the mobile sheet.

Also works as the button of a `PopoverTrigger` or `MenuTrigger`: it opens that and the sidebar stays.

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
| `asChild` | `boolean` |  | Style your own router link as the item: `<SidebarItem asChild icon={…}><Link href="/x">Projects</Link></SidebarItem>`. |
| `badge` | `ReactNode` |  | Trailing count or status, hidden in the rail. |
| `badgeLabel` | `string` |  | Accessible text for an icon-only badge, such as "Pinned". |
| `children` | `ReactNode` |  | The label; with `asChild`, the child element's own children. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `count` | `number` |  | What needs action, as a solid chip; on the icon in the rail. A screen reader skips it: say it in the label or in `badgeLabel`, such as "8 ready". |
| `countTone` | `"attention" \| "quiet"` |  | `quiet` is a plain total: text, on the current row too, and not in the rail. |
| `disabledReason` | `string` |  | With `isDisabled`, why the item cannot be used; it stays focusable and shows this in a tooltip. |
| `href` | `string` |  | Destination (routed through KitProvider's navigate). |
| `icon` | `ReactNode` |  | Leading 16px icon (required for a readable rail). |
| `isActive` | `boolean` |  | Current item; also sets `aria-current`. |
| `isDisabled` | `boolean` | `false` | Not available now. |
| `onPress` | `(() => void)` |  | Action instead of navigation. |
| `tooltip` | `string` |  | Rail tooltip when `children` isn't text. |
| `trailing` | `ReactNode` |  | Trailing visual, not a control. |
| `trailingLabel` | `string` |  | Accessible name of `trailing`. |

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
      "description": "Current item; also sets `aria-current`."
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
      "description": "Trailing visual, not a control."
    },
    "trailingLabel": {
      "type": "string",
      "description": "Accessible name of `trailing`."
    },
    "isDisabled": {
      "type": "boolean",
      "description": "Not available now.",
      "default": false
    },
    "disabledReason": {
      "type": "string",
      "description": "With `isDisabled`, why the item cannot be used; it stays focusable and shows this in a tooltip."
    },
    "count": {
      "type": "number",
      "description": "What needs action, as a solid chip; on the icon in the rail. A screen reader skips it: say it in the label or in `badgeLabel`, such as \"8 ready\"."
    },
    "countTone": {
      "type": "string",
      "enum": [
        "attention",
        "quiet"
      ],
      "description": "`quiet` is a plain total: text, on the current row too, and not in the rail."
    },
    "tooltip": {
      "type": "string",
      "description": "Rail tooltip when `children` isn't text."
    },
    "asChild": {
      "type": "boolean",
      "description": "Style your own router link as the item:\n`<SidebarItem asChild icon={…}><Link href=\"/x\">Projects</Link></SidebarItem>`."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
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

- `sidebar-item/row-states` — Pinned and disabled rows.

## Unsupported props

- `onPress` — Event handler; use component events/actions with an app binding.
