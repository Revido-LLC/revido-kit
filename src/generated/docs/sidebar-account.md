# SidebarAccount

> The account row at the foot of a sidebar: avatar, name (and an optional second line) and an
up/down chevron, one full-width press target that opens the account menu above it.

- Status: **stable**
- Category: Navigation
- Import: `import { SidebarAccount } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/sidebar-account

The account row at the foot of a sidebar: avatar, name (and an optional second line) and an
up/down chevron, one full-width press target that opens the account menu above it. In the
rail it is the avatar alone, with the name in a tooltip. Put it last in `SidebarFooter`.

Use it for the signed-in person's menu (switch account, language, sign out). Not for
navigation: that is `SidebarItem`.

## When to use

- Use SidebarAccount in Sidebar.

## When not to use

- Use Sidebar for the full pattern.

## Keyboard

- Tab — move through items (the rail shows the label as a tooltip on focus)
- Enter — open the item; Enter / Space on a section expands it (peeks from the rail)
- Escape — close a peeking sidebar

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `menu` (required) | `ReactElement<unknown, JSXElementConstructor<any> \| string>` |  | The `Menu` the row opens, above it (`placement="top start"` by default). |
| `name` (required) | `string` |  | The signed-in person. |
| `aria-label` | `string` |  | Such as "Account menu for Ada, North Studio": say what the row shows too, or people who speak its text to press it cannot. Defaults to the name and the second line. |
| `avatarSrc` | `string` |  | Optional picture; initials show without it. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `description` | `ReactNode` |  | Optional second line under the name (company, role, email). |
| `isPending` | `boolean` | `false` | A menu action such as sign-out is running: shows a spinner. |

## Sample

Short and complete, with made-up data.

```tsx
import { SidebarAccount, SidebarProvider, Sidebar, SidebarFooter, Menu, MenuItem } from "@revido/kit";

export function Example() {
  return (
    <SidebarProvider>
      <Sidebar aria-label="Main">
        <SidebarFooter>
          <SidebarAccount name="Alex" description="alex@trailhead.example" menu={<Menu aria-label="Account"><MenuItem id="sign-out">Sign out</MenuItem></Menu>} />
        </SidebarFooter>
      </Sidebar>
    </SidebarProvider>
  );
}
```

See [Sidebar](https://kit.revido.co/components/sidebar.md) for the complete composition.

## Examples

### Account menu

Shows SidebarAccount in the Sidebar pattern. Use it when composing that part of Sidebar.

Usage fragment · Supply the application values shown below.

```tsx
<SidebarFooter>
  <SidebarAccount
    name="Nora Lind"
    description="Willow Logistics"
    aria-label="Account menu for Nora Lind"
    menu={<Menu><MenuItem id="logout" tone="danger">Log out</MenuItem></Menu>}
  />
</SidebarFooter>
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

- Slots: `description`, `menu`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "description": "The signed-in person."
    },
    "description": {
      "x-kit": "node",
      "description": "Optional second line under the name (company, role, email)."
    },
    "avatarSrc": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "description": "Optional picture; initials show without it."
    },
    "menu": {
      "x-kit": "node",
      "description": "The `Menu` the row opens, above it (`placement=\"top start\"` by default)."
    },
    "isPending": {
      "type": "boolean",
      "description": "A menu action such as sign-out is running: shows a spinner.",
      "default": false
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "patternProperties": {
    "^aria-(label)$": {
      "type": "string"
    }
  },
  "required": [
    "name",
    "menu"
  ]
}
```

## Candidates

- `sidebar-account/sample` — A short, complete SidebarAccount.
- `sidebar-account/account-menu` — The signed-in person at the foot: one full-width row that opens the account menu above it. The avatar alone in the rail.
