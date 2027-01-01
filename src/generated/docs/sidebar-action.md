# SidebarAction

> The one primary action of an app, at the top of the sidebar's content, above the first
group: "New shipment", "New invoice".

- Status: **stable**
- Category: Navigation
- Import: `import { SidebarAction } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/sidebar-action

The one primary action of an app, at the top of the sidebar's content, above the first
group: "New shipment", "New invoice". A full-width primary button; in the rail an icon
button with the name in a tooltip. Use at most one. Not for navigation to a list: that is a
`SidebarItem`.

## When to use

- Use SidebarAction in Sidebar.

## When not to use

- Use Sidebar for the full pattern.

## Keyboard

- Tab — move through items (the rail shows the label as a tooltip on focus)
- Enter — open the item; Enter / Space on a section expands it (peeks from the rail)
- Escape — close a peeking sidebar

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  | The action's name; the tooltip and accessible name in the rail. |
| `icon` (required) | `ReactElement<unknown, JSXElementConstructor<any> \| string>` |  | Leading icon; the only visible part in the rail. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `href` | `string` |  | Navigate through the Kit router. |
| `onPress` | `(() => void)` |  | Run an in-app action instead of navigating. |

## Sample

Short and complete, with made-up data.

```tsx
import { SidebarAction, SidebarProvider, Sidebar, SidebarContent, Icon } from "@revido/kit";

export function Example() {
  return (
    <SidebarProvider>
      <Sidebar aria-label="Main">
        <SidebarContent><SidebarAction href="/invoices/new" icon={<Icon name="plus" />}>New invoice</SidebarAction></SidebarContent>
      </Sidebar>
    </SidebarProvider>
  );
}
```

See [Sidebar](https://kit.revido.co/components/sidebar.md) for the complete composition.

## Examples

### Primary action

Shows SidebarAction in the Sidebar pattern. Use it when composing that part of Sidebar.

Usage fragment · Supply the application values shown below.

```tsx
<SidebarContent>
  <SidebarAction href="/book" icon={<Plus />}>New shipment</SidebarAction>
  <SidebarGroup label="Shipping">…</SidebarGroup>
</SidebarContent>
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

- Slots: `children`, `icon`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "children": {
      "x-kit": "node",
      "description": "The action's name; the tooltip and accessible name in the rail."
    },
    "icon": {
      "x-kit": "node",
      "description": "Leading icon; the only visible part in the rail."
    },
    "href": {
      "type": "string",
      "description": "Navigate through the Kit router."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    }
  },
  "additionalProperties": false,
  "required": [
    "children",
    "icon"
  ]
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

- `sidebar-action/sample` — A short, complete SidebarAction.

## Unsupported props

- `onPress` — Event handler; use component events/actions with an app binding.
