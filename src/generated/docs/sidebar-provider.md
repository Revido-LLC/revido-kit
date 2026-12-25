# SidebarProvider

> Holds the sidebar's collapsed (icon rail) and peeking state.

- Status: **stable**
- Category: Navigation
- Import: `import { SidebarProvider } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/sidebar-provider

Holds the sidebar's collapsed (icon rail) and peeking state. Wrap the app
shell once; `Sidebar`, `SidebarToggle` and the content offset read it.

## When to use

- Use SidebarProvider in Sidebar.

## When not to use

- Use Sidebar for the full pattern.

## Keyboard

- Tab — move through items (the rail shows the label as a tooltip on focus)
- Enter — open the item; Enter / Space on a section expands it (peeks from the rail)
- Escape — close a peeking sidebar

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  | Content rendered inside the sidebar provider; provide it when composing its body or slots. |
| `collapsed` | `boolean` |  | Controlled collapsed state (persist it, e.g. in a cookie, to avoid a flash on load). |
| `defaultCollapsed` | `boolean` | `false` | Initial uncontrolled collapsed state of sidebar provider; set it when the sidebar should start closed. |
| `defaultMobileOpen` | `boolean` | `false` | Initial uncontrolled mobile drawer state of sidebar provider; set it when it should start open. |
| `mobileOpen` | `boolean` |  | Controlled mobile drawer state of sidebar provider; provide it when the app owns that drawer. |
| `onCollapsedChange` | `((collapsed: boolean) => void)` |  | Handle collapsed Change from the sidebar provider; provide it when the application needs to respond to that interaction. |
| `onMobileOpenChange` | `((open: boolean) => void)` |  | Handle mobile Open Change from the sidebar provider; provide it when the application needs to respond to that interaction. |

See [Sidebar](https://kit.revido.co/components/sidebar.md) for the complete composition.

## Examples

### Page header with sidebar

Shows SidebarProvider in the Sidebar pattern. Use it when composing that part of Sidebar.

Usage fragment · Supply the application values shown below.

```tsx
<SidebarProvider><div className="w-(--sidebar-width) shrink-0 max-md:hidden"><Sidebar aria-label="Rev navigation">…</Sidebar></div><PageProvider><PageBar crumbs={[{ label: "Portal access" }]} leading={<SidebarTrigger />} /><PageHeader title="Portal access overview" /></PageProvider></SidebarProvider>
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

- Slots: `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "children": {
      "x-kit": "node",
      "description": "Content rendered inside the sidebar provider; provide it when composing its body or slots."
    },
    "collapsed": {
      "type": "boolean",
      "description": "Controlled collapsed state (persist it, e.g. in a cookie, to avoid a flash on load)."
    },
    "defaultCollapsed": {
      "type": "boolean",
      "description": "Initial uncontrolled collapsed state of sidebar provider; set it when the sidebar should start closed.",
      "default": false
    },
    "mobileOpen": {
      "type": "boolean",
      "description": "Controlled mobile drawer state of sidebar provider; provide it when the app owns that drawer."
    },
    "defaultMobileOpen": {
      "type": "boolean",
      "description": "Initial uncontrolled mobile drawer state of sidebar provider; set it when it should start open.",
      "default": false
    }
  },
  "additionalProperties": false,
  "required": [
    "children"
  ]
}
```

### Events

```json
[
  {
    "name": "onCollapsedChange",
    "payload": {
      "type": "boolean"
    }
  },
  {
    "name": "onMobileOpenChange",
    "payload": {
      "type": "boolean"
    }
  }
]
```

## Candidates

- `sidebar-provider/rev-current-pinned-disabled-and-empty` — A current chat, readable Pinned badge, disabled row with reason, View more and an empty Recents state. Open the phone sheet with the navigation trigger.

## Unsupported props

- `onCollapsedChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onMobileOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.
