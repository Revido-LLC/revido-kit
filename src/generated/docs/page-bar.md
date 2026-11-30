# PageBar

> The app shell's compact top bar: breadcrumb trail ending in the page title (the
page's h1 by default), the page's count, the page's actions (from `PageHeader`, on
`md` up, where the sidebar shows) and app-wide controls on the right.

- Status: **stable**
- Category: Layout
- Import: `import { PageBar } from "@revido/kit";`
- Live docs: /design/components/page-bar

The app shell's compact top bar: breadcrumb trail ending in the page title (the
page's h1 by default), the page's count, the page's actions (from `PageHeader`, on
`md` up, where the sidebar shows) and app-wide controls on the right. Below `md` the trail
collapses to a back link to the parent and the title.
The title keeps its full text on hover and keyboard focus when truncated. The bar is always one row of the
`--header-height` token: the title truncates (its count stays beside it), the leading control and the trailing
controls never shrink, and `PageBarItem` priorities drop optional controls on narrow bars. Apps need no
className overrides to make it fit a phone.
The breadcrumb/title gutter matches PageContent: 16px, 24px from md.

Needs a `PageProvider` above both the bar and the pages. The root carries
`group/page-bar`, so trailing controls can compact themselves while a page
has bar actions: `md:group-has-[[data-slot=page-bar-actions]:not(:empty)]/page-bar:w-(--size-step-9)`.

## When to use

- Use PageBar in Page.

## When not to use

- Use Page for the full pattern.

## Keyboard

- The layout adds no focus stop; Tab follows links and controls supplied in its slots.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `crumbs` (required) | `BreadcrumbItem[]` |  | Where the page sits: ancestors first, the current page last. Usually built from the route. The last item is the fallback title; a `PageHeader` title replaces it (e.g. a record's name instead of "Details"). |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `headingLevel` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | `1` | Title level. Use 2–6 when embedding an app shell inside another page. Embedded bars do not add a banner landmark. |
| `leading` | `ReactNode` |  | Before the title, e.g. `<SidebarTrigger />` (shown below md). |
| `search` | `ReactNode` |  | The global search: a `SearchTrigger`. It leads the trailing controls, collapses to its icon with the bar (a container query on the bar) and, as the most important optional control, only leaves below 22rem like `PageBarItem priority="high"`. |
| `trailing` | `ReactNode` |  | After the page actions: app-wide controls (search, notifications, account). Wrap each in `PageBarItem` to hide the least important ones on narrow bars. |

See [Page](/design/components/page.md) for the complete composition.

## Examples

### List page

Shows PageBar in the Page pattern. Use it when composing that part of Page.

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

- [ViewToolbar](/design/components/view-toolbar.md)
- [Breadcrumbs](/design/components/breadcrumbs.md)
- [SegmentedControl](/design/components/segmented-control.md)
- [Sidebar](/design/components/sidebar.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `leading`, `search`, `trailing`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "crumbs": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "description": "Stable key; defaults to `href`, then the position."
          },
          "label": {
            "x-kit": "node"
          },
          "textValue": {
            "type": "string",
            "description": "Plain-text label for the overflow menu and type-ahead when `label` isn't a string."
          },
          "href": {
            "type": "string",
            "description": "Omit on the current page (the last item)."
          }
        },
        "required": [
          "label"
        ],
        "additionalProperties": false
      },
      "description": "Where the page sits: ancestors first, the current page last. Usually built\nfrom the route. The last item is the fallback title; a `PageHeader` title\nreplaces it (e.g. a record's name instead of \"Details\")."
    },
    "leading": {
      "x-kit": "node",
      "description": "Before the title, e.g. `<SidebarTrigger />` (shown below md)."
    },
    "search": {
      "x-kit": "node",
      "description": "The global search: a `SearchTrigger`. It leads the trailing controls, collapses to its icon with the bar (a container\nquery on the bar) and, as the most important optional control, only leaves below 22rem like `PageBarItem priority=\"high\"`."
    },
    "trailing": {
      "x-kit": "node",
      "description": "After the page actions: app-wide controls (search, notifications, account). Wrap each in `PageBarItem` to hide the least important ones on narrow bars."
    },
    "headingLevel": {
      "type": "number",
      "enum": [
        1,
        2,
        3,
        4,
        5,
        6
      ],
      "description": "Title level. Use 2–6 when embedding an app shell inside another page. Embedded bars do not add a banner landmark.",
      "default": 1
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    }
  },
  "additionalProperties": false,
  "required": [
    "crumbs"
  ]
}
```

## Candidates

- `page-bar/literal-anatomy-1` — Static component anatomy; bind events in the consuming app.

## Unsupported props

- `crumbs[].onAction` — Event handlers are not settable props; use component events/actions with an app binding.
