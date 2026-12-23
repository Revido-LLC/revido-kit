# PageEdge

> An edge surface inside a bleeding Page — a board, split view or full-width editor —
that breaks out of the page padding to reach the panel edges.

- Status: **stable**
- Category: Layout
- Import: `import { PageEdge } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/page-edge

An edge surface inside a bleeding Page — a board, split view or full-width editor —
that breaks out of the page padding to reach the panel edges. Nothing else does: the
page keeps one padding for every other child. Outside a bleeding Page it is a plain
wrapper. Kanban boards break out on their own; use PageInset inside for a readable pane.

## When to use

- Use PageEdge in Page.

## When not to use

- Use Page for the full pattern.

## Keyboard

- The layout adds no focus stop; Tab follows links and controls supplied in its slots.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  | Content rendered inside the page edge; provide it when composing its body or slots. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

See [Page](https://kit.revido.co/components/page.md) for the complete composition.

## Examples

### Full-bleed board

Shows PageEdge in the Page pattern. Use it when composing that part of Page.

Usage fragment · Supply the application values shown below.

```tsx
<PageContent>
  <Page bleed fill>
    <PageHeader title="Delivery" primaryAction={{ label: "New task" }} />
    <ViewToolbar aria-label="Delivery filters"><SearchField aria-label="Search tasks" /></ViewToolbar>
    <PageEdge><Board /></PageEdge>
    <p>Any other row keeps the gutter</p>
  </Page>
</PageContent>
```

## Tokens

- `--header-height` — Compact top bar height (breadcrumb + actions). (44px)
- `border-border-subtle`
- `--background` — Role: page surface tier. Main content surface (the inset panel). Default page background. (oklch(0.99 0.0022 75) / dark oklch(0.165 0.005 75))

## Related

- [ViewToolbar](https://kit.revido.co/components/view-toolbar.md)
- [Breadcrumbs](https://kit.revido.co/components/breadcrumbs.md)
- [SegmentedControl](https://kit.revido.co/components/segmented-control.md)
- [Sidebar](https://kit.revido.co/components/sidebar.md)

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
    "children": {
      "x-kit": "node",
      "description": "Content rendered inside the page edge; provide it when composing its body or slots."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    }
  },
  "additionalProperties": false,
  "required": [
    "children"
  ]
}
```

## Candidates

- `page-edge/list-page#page-provider` — PageBar + Page: the title and count become the bar's h1; page actions are labelled buttons in the bar wherever the sidebar shows (md+) and collapse to a '+' (primary) and a far-end ⋯ menu after app controls on phones. Layout, grouping and ordering live in one Display control in the ViewToolbar; metrics in PageSummary. (documented: Prop crumbs is not a literal or binding.)
