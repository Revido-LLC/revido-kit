# PageBarItem

> PageBarItem is a part of Page.

- Status: **stable**
- Category: Layout
- Import: `import { PageBarItem } from "@revido/kit";`
- Live docs: /design/components/page-bar-item

## When to use

- Use PageBarItem in Page.

## When not to use

- Use Page for the full pattern.

## Keyboard

- The layout adds no focus stop; Tab follows links and controls supplied in its slots.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  | The one trailing control this priority applies to. |
| `className` | `string` |  | Extra classes for the wrapper; it is `display: contents` until its priority hides it. Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `priority` | `PageBarPriority` | `"always"` | `always` (default) never hides; `high` hides below 22rem of bar width (320px phones); `low` below 40rem (phones, small tablets). |

See [Page](/design/components/page.md) for the complete composition.

## Examples

### One row at 320, 390, 768 and 1280

Shows PageBarItem in the Page pattern. Use it when composing that part of Page.

Usage fragment · Supply the application values shown below.

```tsx
<PageBar crumbs={[{ label: "Billing", href: "/billing" }, { label: "Invoices" }]} leading={<SidebarTrigger />}
  search={<SearchTrigger label="Search Revido" shortcut="mod+k" expandFrom="3xl" onPress={openPalette} />}
  trailing={<><PageBarItem priority="low"><RevButton /></PageBarItem><NotificationBell /><AccountMenu /></>} />
<PageHeader title="Invoices" count={51} primaryAction={{ label: "New invoice", href: "/invoices/new" }} />
```

## Tokens

- `--header-height` — Compact top bar height (breadcrumb + actions). (44px)
- `border-border-subtle`
- `--background` — Role: page surface tier. Main content surface (the inset panel). Default page background. (oklch(0.99 0.0022 75) / dark oklch(0.165 0.005 75))

## Related

- [ViewToolbar](/design/components/view-toolbar.md)
- [Breadcrumbs](/design/components/breadcrumbs.md)
- [SegmentedControl](/design/components/segmented-control.md)
- [Sidebar](/design/components/sidebar.md)

## Agent readiness

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "priority": {
      "type": "string",
      "enum": [
        "always",
        "high",
        "low"
      ],
      "description": "`always` (default) never hides; `high` hides below 22rem of bar width (320px phones); `low` below 40rem (phones, small tablets).",
      "default": "always"
    },
    "className": {
      "type": "string",
      "description": "Extra classes for the wrapper; it is `display: contents` until its priority hides it. Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "children": {
      "x-kit": "node",
      "description": "The one trailing control this priority applies to."
    }
  },
  "additionalProperties": false,
  "required": [
    "children"
  ]
}
```

## Candidates

- `page-bar-item/list-page#page-provider` — PageBar + Page: the title and count become the bar's h1; page actions are labelled buttons in the bar wherever the sidebar shows (md+) and collapse to a '+' (primary) and a far-end ⋯ menu after app controls on phones. Layout, grouping and ordering live in one Display control in the ViewToolbar; metrics in PageSummary. (documented: Prop crumbs is not a literal or binding.)
