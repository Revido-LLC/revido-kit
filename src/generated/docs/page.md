# Page

> The page frame every screen uses: top bar (title, count, page actions) → view toolbar → summary → content.

- Status: **stable**
- Category: Layout
- Import: `import { Page, PageBar, PageHeader, PageTitle, PageProvider, PageContent, PageEdge, PageInset, PageSummary, PageCount } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/page

Every page's body, in this order: `PageHeader` (title, count, page actions)
→ `ViewToolbar` (lists: search, Filter and Display together) → `PageSummary`
(optional metrics) → content. One vertical rhythm (gap-4) and one width
rule for the whole app; PageContent owns the 16px / md:24px gutter. Pages
never add outer padding, containers or a title, and their children never
add side spacing: the padding belongs to the page, once. Use width="narrow"
for forms/settings/docs, and bleed when a board, split view or editor must
reach the panel edges — wrap that surface in PageEdge (Kanban boards break out
on their own); everything else stays inside the padding. Every Page and
Tabs/TabPanel is a boundary: nested bleeding pages never pull content across
a potentially clipping ancestor. Put bleed on the Page outside Tabs, not
inside its panel. Without a gutter provider nothing breaks out.
`data-bleed` reports an effective escape; `data-gutter` reports whether the
body is inset or reaches the panel edge (scrolling surfaces preserve it).

## When to use

- Every page. Wrap the app shell in PageProvider with one PageBar; each page renders <Page> with a <PageHeader>.
- Lists: PageHeader count + ViewToolbar (search, filters, view switch) + optional PageSummary.
- Forms, settings, documents: <Page width="narrow">.
- Boards and split views: <Page bleed fill> with the edge surface wrapped in <PageEdge> (Kanban boards mark themselves). Every other child — headers, toolbars, tables, cards, custom rows — keeps the gutter automatically.

## When not to use

- A second h1 in the body — the bar's title is the page's only h1.
- Repeating the item count in the body (it's the count badge) or putting view switches in PageHeader (they go in ViewToolbar).
- Route-owned padding or containers: PageContent owns the single 16px / md:24px inset, and Page owns gap-4. Use gaps between siblings, then container padding; only PageEdge and edge Kanban boards use breakout margins.

## Keyboard

- The layout adds no focus stop; Tab follows links and controls supplied in its slots.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  | The page's header and content. |
| `bleed` | `boolean` | `false` | Lets edge surfaces inside — a board, split view or editor wrapped in PageEdge, or a Kanban board — break out to the horizontal panel edges. The page itself keeps the shell padding, so headers, tables, cards and custom rows need no spacing of their own. Ignored with narrow or after another Page / Tabs has consumed the nearest gutter. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `fill` | `boolean` | `false` | Fill the panel height and let the content scroll inside (boards, split views). Default: the page grows and the shell scrolls. |
| `width` | `"full" \| "narrow"` | `"full"` | `full` (default): use all available width inside the shell gutter. `narrow`: forms, settings, documents — centered, readable width. |

## Examples

### List page

PageBar + Page: the title and count become the bar's h1; page actions are labelled buttons in the bar wherever the sidebar shows (md+) and collapse to a '+' (primary) and a far-end ⋯ menu after app controls on phones. Layout, grouping and ordering live in one Display control in the ViewToolbar; metrics in PageSummary.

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

### Narrow page (settings, forms)

Shows narrow page (settings, forms) with Page. Use it for every page. Wrap the app shell in PageProvider with one PageBar; each page renders <Page> with a <PageHeader>.

Usage fragment · Supply the application values shown below.

```tsx
<Page width="narrow">
  <PageHeader title="Profile" primaryAction={{ label: "Save", icon: <Check />, onPress: save }} />
  <TextField label="Name" />
</Page>
```

### Full-bleed board

The page keeps one padding. Only the PageEdge board breaks out to the panel edges; every other row — even custom ones — stays aligned with the PageBar without spacing of its own.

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

### Page with key figures

Put the numbers people check first between the header and the content.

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

### Title for the page bar

Render PageTitle on a record page to name it in the bar when the body already shows its own heading.

Usage fragment · Supply the application values shown below.

```tsx
<PageTitle title="Clients" count={18} />
```

### Item count badge

Place PageCount after a heading you build yourself; screen readers hear the number with its title.

Usage fragment · Supply the application values shown below.

```tsx
<PageCount title="Clients" count={18} />
```

### Large page title

`titleSize="large"` sets the bar title and its ancestor trail to the page-title size, as one line.

Usage fragment · Supply the application values shown below.

```tsx
<PageProvider>
  <PageBar titleSize="large" crumbs={[{ label: "Settings", href: "/settings" }, { label: "My details" }]} />
  <PageContent>{children}</PageContent>
</PageProvider>
```

### Medium page title

`titleSize="medium"` sets the bar title and its ancestor trail to 16px, between the compact bar and a large title.

Usage fragment · Supply the application values shown below.

```tsx
<PageProvider>
  <PageBar titleSize="medium" crumbs={[{ label: "Settings", href: "/settings" }, { label: "My details" }]} />
  <PageContent>{children}</PageContent>
</PageProvider>
```

### Long record title

A narrow record frame preserves the full title on pointer hover and keyboard focus.

Usage fragment · Supply the application values shown below.

```tsx
<PageProvider>
  <PageBar crumbs={[{ label: "Projects", href: "/projects" }, { label: record.name }]} />
  <PageContent><Page><PageHeader title={record.name} /></Page></PageContent>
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
      "description": "The page's header and content."
    },
    "width": {
      "type": "string",
      "enum": [
        "full",
        "narrow"
      ],
      "description": "`full` (default): use all available width inside the shell gutter.\n`narrow`: forms, settings, documents — centered, readable width.",
      "default": "full"
    },
    "bleed": {
      "type": "boolean",
      "description": "Lets edge surfaces inside — a board, split view or editor wrapped in PageEdge,\nor a Kanban board — break out to the horizontal panel edges. The page itself\nkeeps the shell padding, so headers, tables, cards and custom rows need no\nspacing of their own. Ignored with narrow or after another Page / Tabs has\nconsumed the nearest gutter.",
      "default": false
    },
    "fill": {
      "type": "boolean",
      "description": "Fill the panel height and let the content scroll inside (boards, split\nviews). Default: the page grows and the shell scrolls.",
      "default": false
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
  "x-kit-aria": true,
  "required": [
    "children"
  ]
}
```

## Candidates

- `page/page-with-key-figures` — Put the numbers people check first between the header and the content.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
