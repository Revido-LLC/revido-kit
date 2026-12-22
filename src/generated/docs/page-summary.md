# PageSummary

> A list page's metrics in one quiet line under the `ViewToolbar` —
"€48k pipeline · €21k forecast · 2 overdue".

- Status: **stable**
- Category: Layout
- Import: `import { PageSummary } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/page-summary

A list page's metrics in one quiet line under the `ViewToolbar` —
"€48k pipeline · €21k forecast · 2 overdue". Not the item count (that's the
count badge next to the title) and not for KPIs that need a card.

## When to use

- Use PageSummary in Page.

## When not to use

- Use Page for the full pattern.

## Keyboard

- The layout adds no focus stop; Tab follows links and controls supplied in its slots.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` (required) | `PageSummaryItem[]` |  | Items rendered by the page summary; provide them when configuring its content. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

See [Page](https://kit.revido.co/components/page.md) for the complete composition.

## Examples

### List page

Shows PageSummary in the Page pattern. Use it when composing that part of Page.

Usage fragment · Supply the application values shown below.

```tsx
// app shell, once
<PageProvider>
  <PageBar crumbs={crumbsFromRoute} leading={<SidebarTrigger />} trailing={<AppControls />} />
  <PageContent>{children}</PageContent>
</PageProvider>

// a page
<Page>
  <PageHeader
    title="Deals"
    count={deals.length}
    secondaryActions={[{ label: "Export", icon: <Download />, onPress: exportCsv }]}
    primaryAction={{ label: "New deal", onPress: openNewDeal }}
  />
  <ViewToolbar aria-label="Deal filters" filters={<FilterChips fields={fields} value={filters} onChange={setFilters} />} display={<DisplayOptions layouts={layouts} orderings={orderings} value={display} defaultValue={defaults} onChange={setDisplay} />}>
    <SearchField aria-label="Search deals" value={query} onChange={setQuery} />
    <FilterButton fields={fields} value={filters} onChange={setFilters} />
  </ViewToolbar>
  <PageSummary items={[{ value: "€48,000", label: "pipeline" }, { value: "€21,300", label: "forecast", tone: "primary" }]} />
  <DealList deals={deals} />
</Page>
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

### Props schema

```json
{
  "type": "object",
  "properties": {
    "items": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "description": "Stable key; defaults to the label."
          },
          "value": {
            "x-kit": "node"
          },
          "label": {
            "type": "string"
          },
          "tone": {
            "type": "string",
            "enum": [
              "default",
              "primary",
              "danger"
            ],
            "description": "`primary` for the headline metric, `danger` for something needing attention."
          },
          "icon": {
            "x-kit": "node"
          }
        },
        "required": [
          "value",
          "label"
        ],
        "additionalProperties": false
      },
      "description": "Items rendered by the page summary; provide them when configuring its content."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    }
  },
  "additionalProperties": false,
  "required": [
    "items"
  ]
}
```

## Candidates

- `page-summary/page-with-key-figures` — Put the numbers people check first between the header and the content.
