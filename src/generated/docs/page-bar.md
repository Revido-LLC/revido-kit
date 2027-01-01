# PageBar

> The app shell's compact top bar: breadcrumb trail ending in the page title (the
page's h1 by default), the page's count, the page's actions (from `PageHeader`, on
`md` up, where the sidebar shows) and app-wide controls on the right.

- Status: **stable**
- Category: Layout
- Import: `import { PageBar } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/page-bar

The app shell's compact top bar: breadcrumb trail ending in the page title (the
page's h1 by default), the page's count, the page's actions (from `PageHeader`, on
`md` up, where the sidebar shows) and app-wide controls on the right. Below `md` the trail
collapses to a back link to the parent and the title.
The title keeps its full text on hover and keyboard focus when truncated.
The breadcrumb/title gutter matches PageContent: 16px, 24px from md. On phones the controls stand closer together and
to the edge, so more of the title fits.

In an app shown in a part of a page, put a `KitViewportScope` around it: `md` is then the width of that part.

Needs a `PageProvider` above both the bar and the pages. The root carries
`group/page-bar` and, while its actions slot has anything in it, `data-has-actions`, so trailing controls can compact
themselves with an `md:group-data-has-actions/page-bar:` class (below `md` the actions are not in the bar).
It looks at the slot itself, so actions an app portals into `[data-slot=page-bar-actions]` count too.
Do not ask for the same with `:has()` on the bar: a browser then styles the whole page again for every
small change on it.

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
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `headingLevel` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | `1` | Title level. Use 2–6 when embedding an app shell inside another page. Embedded bars do not add a banner landmark; the page's own bar is one when it stands outside `<main>`. |
| `leading` | `ReactNode` |  | Before the title, e.g. `<SidebarTrigger />` (shown below md). |
| `titleSize` | `PageBarTitleSize` | `"default"` | Type of the page title and of the ancestor trail before it, as one line. `default` is the compact 13px bar title; `large` is the 20px page-title size (as PageHeader's h1) for apps whose bar is the page's only visible title; `medium` is 16px, for such a bar where the title shares its row with other controls. |
| `trailing` | `ReactNode` |  | After the page actions: app-wide controls (search, notifications, account). |

See [Page](https://kit.revido.co/components/page.md) for the complete composition.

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

- [ViewToolbar](https://kit.revido.co/components/view-toolbar.md)
- [Breadcrumbs](https://kit.revido.co/components/breadcrumbs.md)
- [SegmentedControl](https://kit.revido.co/components/segmented-control.md)
- [Sidebar](https://kit.revido.co/components/sidebar.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `leading`, `trailing`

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
            "x-kit": "node",
            "description": "Name of the level. Text that does not fit ends in an ellipsis; an element cuts its own text."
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
    "trailing": {
      "x-kit": "node",
      "description": "After the page actions: app-wide controls (search, notifications, account)."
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
      "description": "Title level. Use 2–6 when embedding an app shell inside another page. Embedded bars do not add a banner landmark; the page's own bar is one when it stands outside `<main>`.",
      "default": 1
    },
    "titleSize": {
      "type": "string",
      "enum": [
        "default",
        "medium",
        "large"
      ],
      "description": "Type of the page title and of the ancestor trail before it, as one line.\n`default` is the compact 13px bar title; `large` is the 20px page-title size (as\nPageHeader's h1) for apps whose bar is the page's only visible title; `medium`\nis 16px, for such a bar where the title shares its row with other controls.",
      "default": "default"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    }
  },
  "additionalProperties": false,
  "required": [
    "crumbs"
  ]
}
```

## Candidates

- `page-bar/page-with-key-figures` — Put the numbers people check first between the header and the content.

## Unsupported props

- `crumbs[].onAction` — Event handler; use component events/actions with an app binding.
