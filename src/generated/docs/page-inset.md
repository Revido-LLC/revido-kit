# PageInset

> Gives the page padding (16px, 24px from md) back inside an edge surface: a
readable split-view pane or a row inside a PageEdge.

- Status: **stable**
- Category: Layout
- Import: `import { PageInset } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/page-inset

Gives the page padding (16px, 24px from md) back inside an edge surface: a
readable split-view pane or a row inside a PageEdge. Adds no vertical padding.
Never use it as a direct child of a Page — the page already has the padding.

## When to use

- Use PageInset in Page.

## When not to use

- Use Page for the full pattern.

## Keyboard

- The layout adds no focus stop; Tab follows links and controls supplied in its slots.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  | Content rendered inside the page inset; provide it when composing its body or slots. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

See [Page](https://kit.revido.co/components/page.md) for the complete composition.

## Examples

### Page with key figures

Shows PageInset in the Page pattern. Use it when composing that part of Page.

Usage fragment · Supply the application values shown below.

```tsx
<PageProvider>
  <PageBar crumbs={[{ label: "Invoices" }]} />
  <PageContent>
    <Page>
      <PageHeader title="Invoices" count={12} />
      <PageSummary items={[{ label: "Overdue", value: "1", tone: "danger" }, { label: "Due this week", value: "3" }]} />
      <PageInset>Harbor Studio has one overdue invoice.</PageInset>
    </Page>
  </PageContent>
</PageProvider>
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
      "description": "Content rendered inside the page inset; provide it when composing its body or slots."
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

- `page-inset/page-with-key-figures` — Put the numbers people check first between the header and the content.
