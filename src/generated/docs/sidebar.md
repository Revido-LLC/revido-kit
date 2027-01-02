# Sidebar

> App navigation whose parent allocates 220px or a 48px icon rail; sections peek open from the rail.

- Status: **stable**
- Category: Navigation
- Import: `import { Sidebar, SidebarProvider, SidebarHeader, SidebarContent, SidebarFooter, SidebarGroup, SidebarItem, SidebarAccount, SidebarAction, SidebarSection, SidebarToggle, SidebarTrigger, useSidebar } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/sidebar

App navigation sidebar: full width (`--sidebar-width`, 220px) or a 48px icon
rail (`--sidebar-width-collapsed`) where every item keeps its label as a
tooltip. A collapsed sidebar can *peek* — open at full width over the
content — from a section icon; it closes on Escape, on leaving it or after
navigating.
Below the md breakpoint (of the window, or of the `KitViewportScope` around it) it renders as an off-canvas sheet
opened by `SidebarTrigger`; items close it after navigating.

Compose `SidebarHeader`, `SidebarContent` (with `SidebarGroup` /
`SidebarItem` / `SidebarSection`) and `SidebarFooter`, inside a
`SidebarProvider`. Place it in a flex row (it stretches to the row's
height); the app positions that row (fixed full-height frame, sticky, or a
grid column). Not for in-page section
navigation — use Tabs or a list.

## When to use

- The primary navigation of an app shell (one per app).
- Let people collapse it to the rail, and keep their choice in a cookie.

## When not to use

- In-page navigation between views of one record — use segmented Tabs.
- A list of records — use a list or table.

## Keyboard

- Tab — move through items (the rail shows the label as a tooltip on focus)
- Enter — open the item; Enter / Space on a section expands it (peeks from the rail)
- Escape — close a peeking sidebar

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `itemSize` | `"md" \| "lg"` | `"md"` | Item height in the whole sidebar: `lg` uses the list row height. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Examples

### Expanded

32px rows 2px apart, groups 24px apart; select an item to slide the active background between rows.

Usage fragment · Supply the application values shown below.

```tsx
const [active, setActive] = useState("home");
<SidebarGroup label="Workspace">
  <SidebarItem onPress={() => setActive("home")} icon={<Home />} isActive={active === "home"}>Home</SidebarItem>
  <SidebarItem onPress={() => setActive("inbox")} icon={<Inbox />} badge={4} isActive={active === "inbox"}>Inbox</SidebarItem>
</SidebarGroup>
```

### Icon rail

48px rail: icons only, labels as inline-end tooltips (and still in the accessible name). Click Admin to peek.

Usage fragment · Supply the application values shown below.

```tsx
<SidebarProvider collapsed={collapsed} onCollapsedChange={saveToCookie}>
  <SidebarColumn><Sidebar aria-label="Main">…</Sidebar></SidebarColumn>
</SidebarProvider>
```

### Mobile

Below 768px the sidebar is a sheet: place SidebarTrigger in your header.

Usage fragment · Supply the application values shown below.

```tsx
<SidebarProvider>
  <div className="flex h-(--size-step-12) items-center gap-2 border-b border-border px-2">
    <SidebarTrigger className="inline-flex" />
    <span>Willow</span>
  </div>
  <SidebarColumn><Sidebar aria-label="Main">
    <Brand />
    <SidebarContent>…</SidebarContent>
  </Sidebar></SidebarColumn>
</SidebarProvider>
```

### Framework links

Use asChild to render your router's link (e.g. Next's Link for prefetching) with item styles.

Usage fragment · Supply the application values shown below.

```tsx
// Link = your router's link component (Next, React Router, …)
<SidebarItem asChild icon={<FolderKanban />} isActive={pathname.startsWith("/projects")}>
  <Link href="/projects">Projects</Link>
</SidebarItem>
```

### Views on one page

Rows that switch a mailbox, view or filter without leaving the page: aria-current="true" selects the row and announces it as the current item, not the current page.

Usage fragment · Supply the application values shown below.

```tsx
<SidebarItem icon={<Inbox />} aria-current={view === "inbox" ? "true" : undefined} onPress={() => setView("inbox")}>
  Inbox
</SidebarItem>
```

### Totals and attention

A quiet total is plain text, on the current row too. A plain `count` needs attention, so it is solid on every row. A row can open a popover or a menu.

Usage fragment · Supply the application values shown below.

```tsx
<SidebarItem icon={<Inbox />} count={12} countTone="quiet" isActive>New</SidebarItem>
<SidebarItem icon={<Shield />} count={3}>On hold</SidebarItem>
<PopoverTrigger>
  <SidebarItem icon={<Bell />} count={2} badgeLabel="2 unread">Notifications</SidebarItem>
  <Popover aria-label="Notifications">…</Popover>
</PopoverTrigger>
```

### Primary action

The app's one main action above the first group: a full-width primary button, an icon button in the rail.

Usage fragment · Supply the application values shown below.

```tsx
<SidebarContent>
  <SidebarAction href="/book" icon={<Plus />}>New shipment</SidebarAction>
  <SidebarGroup label="Shipping">…</SidebarGroup>
</SidebarContent>
```

### Account menu

The signed-in person at the foot: one full-width row that opens the account menu above it. The avatar alone in the rail.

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

### Row states

Pinned and disabled rows.

Usage fragment · Supply the application values shown below.

```tsx
// The parent app shell gives Sidebar its width using --sidebar-width or --sidebar-width-collapsed.
<SidebarProvider><SidebarTrigger /><Sidebar><SidebarHeader>Assistant</SidebarHeader><SidebarContent><SidebarGroup label="Assistant"><SidebarSection label="More"><SidebarItem href="/reports" isDisabled disabledReason="Paused">Reports</SidebarItem></SidebarSection></SidebarGroup></SidebarContent><SidebarFooter><SidebarToggle /></SidebarFooter></Sidebar></SidebarProvider>
```

### Assistant empty recents

The empty state appears only when there are no saved chats.

Usage fragment · Supply the application values shown below.

```tsx
<SidebarGroup label="Recents"><p>Saved chats appear here.</p></SidebarGroup>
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

- Slots: `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "itemSize": {
      "type": "string",
      "enum": [
        "md",
        "lg"
      ],
      "description": "Item height in the whole sidebar: `lg` uses the list row height.",
      "default": "md"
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

- `sidebar/row-states` — Pinned and disabled rows.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
