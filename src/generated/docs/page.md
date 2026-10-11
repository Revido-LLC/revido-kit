# Page

> The page frame every screen uses: top bar (title, count, page actions) → view toolbar → summary → content.

- Status: **stable**
- Category: Layout
- Import: `import { Page, PageBar, PageHeader, PageTitle, PageProvider, PageContent, PageSummary, PageCount } from "@revido-llc/kit";`
- Live docs: /design/components/page

Every page's body, in this order: `PageHeader` (title, count, page actions)
→ `ViewToolbar` (lists: search, Filter and Display together) → `PageSummary`
(optional metrics) → content. One vertical rhythm (gap-4) and one width
rule for the whole app; pages never invent their own outer spacing or title.

## When to use

- Every page. Wrap the app shell in PageProvider with one PageBar; each page renders <Page> with a <PageHeader>.
- Lists: PageHeader count + ViewToolbar (search, filters, view switch) + optional PageSummary.
- Forms, settings, documents: <Page width="narrow">.

## When not to use

- A second h1 in the body — the bar's title is the page's only h1.
- Repeating the item count in the body (it's the count badge) or putting view switches in PageHeader (they go in ViewToolbar).

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  |  |
| `className` | `string` |  |  |
| `fill` | `boolean` | `false` | Fill the panel height and let the content scroll inside (boards, split views). Default: the page grows and the shell scrolls. |
| `width` | `"full" \| "narrow"` | `"full"` | `full` (default): lists, boards, tables — full-bleed. `narrow`: forms, settings, documents — centered, readable width. |

## Examples

### List page

PageBar + Page: the title and count become the bar's h1; page actions are labelled buttons in the bar wherever the sidebar shows (md+) and collapse to a '+' (primary) and a ⋯ menu next to the title on phones. Layout, grouping and ordering live in one Display control in the ViewToolbar; metrics in PageSummary.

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

```tsx
<Page width="narrow">
  <PageHeader title="Profile" primaryAction={{ label: "Save", icon: <Check />, onPress: save }} />
  <TextField label="Name" />
</Page>
```

## Tokens

- `--header-height` — Compact top bar height (breadcrumb + actions). (44px)
- `border-border-subtle`
- `--background` — Main content surface (the inset panel). Default page background. (oklch(0.99 0.0022 75) / dark oklch(0.165 0.005 75))

## Related

- [ViewToolbar](/design/components/view-toolbar.md)
- [Breadcrumbs](/design/components/breadcrumbs.md)
- [SegmentedControl](/design/components/segmented-control.md)
- [Sidebar](/design/components/sidebar.md)
