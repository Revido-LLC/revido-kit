"use client";

import { PageCount, PageTitle } from "./page-header";
import { Check, Clock, Download, LayoutGrid, List } from "lucide-react";
import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { useScrollStop } from "../../lib/use-scroll-stop";
import { Badge } from "../badge/badge";
import { FilterButton, FilterChips, type FilterValue } from "../filter-bar/filter-bar";
import { DEMO_FIELDS } from "../filter-bar/view-controls.demo";
import { Icon } from "../icon/icon";
import { SectionHeading } from "../section-heading/section-heading";
import { SearchField } from "../search-field/search-field";
import { DisplayOptions, type DisplayChoice, type DisplayValue } from "../display-options/display-options";
import { StatusIcon } from "../status-icon/status-icon";
import { TextField } from "../input/text-field";
import { ViewToolbar } from "../view-toolbar/view-toolbar";
import { Page, PageContent, PageEdge, PageInset, PageSummary } from "./page";
import { PageBar } from "./page-bar";
import { PageHeader } from "./page-header";
import { PageProvider } from "./page-context";

// Live examples sit inside a documentation page, so their bars take a headingLevel: the page keeps one h1 and one
// banner. The code shown beside them is for a real page, where the bar is both.
const DEALS = [
  { id: "D-31", title: "Willow internal tools", status: "in-progress", value: "€24,000" },
  { id: "D-29", title: "Globex mobile v2", status: "in-review", value: "€18,500" },
  { id: "D-27", title: "Initech data platform", status: "todo", value: "€5,500" },
] as const;

const VIEWS: DisplayChoice[] = [
  { id: "board", label: "Board", leading: { kind: "icon", icon: <LayoutGrid /> } },
  { id: "list", label: "List", leading: { kind: "icon", icon: <List /> } },
];

const DISPLAY_DEFAULT: DisplayValue = { layout: "list", ordering: { field: "updated", direction: "desc" }, properties: [] };

function ListPageExample() {
  const [display, setDisplay] = useState<DisplayValue>(DISPLAY_DEFAULT);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<FilterValue>({});
  return (
    <div className="w-full overflow-hidden rounded-card border border-border bg-background text-start">
      <PageProvider>
        <PageBar headingLevel={4} crumbs={[{ label: "Revenue", href: "#" }, { label: "Deals" }]} trailing={<Badge size="sm">app controls</Badge>} />
        <PageContent>
          <Page>
            <PageHeader
              title="Deals"
              count={DEALS.length}
              secondaryActions={[{ label: "Export", icon: <Download /> }]}
              primaryAction={{ label: "New deal" }}
            />
            <ViewToolbar
              aria-label="Deal filters"
              filters={<FilterChips fields={DEMO_FIELDS} value={filters} onChange={setFilters} />}
              display={
                <DisplayOptions
                  layouts={VIEWS}
                  orderings={[{ id: "updated", label: "Updated" }, { id: "value", label: "Value" }]}
                  toggles={[{ id: "archived", label: "Show archived" }]}
                  value={display}
                  defaultValue={DISPLAY_DEFAULT}
                  onChange={setDisplay}
                />
              }
            >
              <SearchField aria-label="Search deals" placeholder="Search deals…" value={query} onChange={setQuery} className="min-w-(--size-step-32) flex-1 basis-48 sm:max-w-sm" />
              <FilterButton fields={DEMO_FIELDS} value={filters} onChange={setFilters} />
            </ViewToolbar>
            <PageSummary
              items={[
                { value: "€48,000", label: "pipeline" },
                { value: "€21,300", label: "forecast", tone: "primary" },
                { value: "1", label: "overdue", tone: "danger", icon: <Icon as={Clock} size="xs" tone="inherit" /> },
              ]}
            />
            <ul className="overflow-hidden rounded-card border border-border-subtle">
              {DEALS.map((deal) => (
                <li key={deal.id} className="flex h-row items-center gap-3 border-b border-border-subtle px-3 text-body last:border-b-0">
                  <span className="w-(--size-step-12) shrink-0 text-xs tabular-nums text-foreground-tertiary">{deal.id}</span>
                  <StatusIcon category={deal.status} />
                  <span className="min-w-0 flex-1 truncate text-foreground" title={deal.title}>{deal.title}</span>
                  <span className="text-xs tabular-nums text-foreground-secondary">{deal.value}</span>
                </li>
              ))}
            </ul>
          </Page>
        </PageContent>
      </PageProvider>
    </div>
  );
}

function NarrowPageExample() {
  return (
    <div className="w-full overflow-hidden rounded-card border border-border bg-background text-start">
      <PageProvider>
        <PageBar headingLevel={4} crumbs={[{ label: "Settings", href: "#" }, { label: "Profile" }]} />
        <PageContent>
          <Page width="narrow">
            <PageHeader title="Profile" primaryAction={{ label: "Save", icon: <Check /> }} />
            <TextField label="Name" defaultValue="Ana Silva" />
            <TextField label="Email" defaultValue="ana@willow.example" />
          </Page>
        </PageContent>
      </PageProvider>
    </div>
  );
}

function BleedPageExample() {
  const board = useScrollStop<HTMLDivElement>("Delivery board");
  return (
    <div className="flex h-(--size-step-80) w-full flex-col overflow-hidden rounded-card border border-border bg-background text-start">
      <PageProvider>
        <PageBar headingLevel={4} crumbs={[{ label: "Projects", href: "#" }, { label: "Delivery" }]} />
        <PageContent>
          <Page bleed fill>
            <PageHeader title="Delivery" primaryAction={{ label: "New task" }} />
            <ViewToolbar aria-label="Delivery filters"><SearchField aria-label="Search tasks" placeholder="Search tasks…" /></ViewToolbar>
            <PageEdge><div {...board} className="scrollbar-subtle flex min-h-0 flex-1 gap-4 overflow-x-auto outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
              {["Planned", "In progress", "Done"].map((status) => (
                <section key={status} className="w-(--size-step-64) shrink-0 rounded-card border border-border-subtle bg-background-raised p-4">
                  <SectionHeading title={status} level={5} size="sm" />
                </section>
              ))}
            </div></PageEdge>
            <div className="text-xs text-foreground-tertiary">A custom footer row needs no spacing of its own.</div>
          </Page>
        </PageContent>
      </PageProvider>
    </div>
  );
}

export const { meta, examples } = defineExamples(
  {
    preview: () => (
      <div className="w-full overflow-hidden rounded-card border border-border-subtle">
        <PageProvider>
          <PageBar headingLevel={2} crumbs={[{ label: "Deals" }]} />
          <Page>
            <PageHeader title="Deals" count={3} />
            <ul>
              <li className="flex h-row items-center gap-2 px-3 text-body"><StatusIcon category="in-progress" /><span>Willow portal</span></li>
            </ul>
          </Page>
        </PageProvider>
      </div>
    ),
    component: "Page",
    samples: {
      PageEdge: `<PageContent>
  <Page>
    <PageHeader title="Hours" />
    <PageEdge><Callout title="Hours are due on Friday" /></PageEdge>
  </Page>
</PageContent>`,
    },
    keyboard: ["The layout adds no focus stop; Tab follows links and controls supplied in its slots."],
    subcomponents: ["PageBar", "PageHeader", "PageTitle", "PageProvider", "PageContent", "PageEdge", "PageInset", "PageSummary", "PageCount"],
    category: "layout",
    status: "stable",
    description: "The page frame every screen uses: top bar (title, count, page actions) → view toolbar → summary → content.",
    whenToUse: [
      "Every page. Wrap the app shell in PageProvider with one PageBar; each page renders <Page> with a <PageHeader>.",
      "Lists: PageHeader count + ViewToolbar (search, filters, view switch) + optional PageSummary.",
      "Forms, settings, documents: <Page width=\"narrow\">.",
      "Boards and split views: <Page bleed fill> with the edge surface wrapped in <PageEdge> (Kanban boards mark themselves). Every other child — headers, toolbars, tables, cards, custom rows — keeps the gutter automatically.",
    ],
    whenNotToUse: [
      "A second h1 in the body — the bar's title is the page's only h1.",
      "Repeating the item count in the body (it's the count badge) or putting view switches in PageHeader (they go in ViewToolbar).",
      "Route-owned padding or containers: PageContent owns the single 16px / md:24px inset, and Page owns gap-4. Use gaps between siblings, then container padding; only PageEdge and edge Kanban boards use breakout margins.",
    ],
    tokens: ["header-height", "border-border-subtle", "background"],
    related: ["ViewToolbar", "Breadcrumbs", "SegmentedControl", "Sidebar"],
  },
  [
    {
      name: "List page",
      description: "PageBar + Page: the title and count become the bar's h1; page actions are labelled buttons in the bar wherever the sidebar shows (md+) and collapse to a '+' (primary) and a far-end ⋯ menu after app controls on phones. Layout, grouping and ordering live in one Display control in the ViewToolbar; metrics in PageSummary.",
      render: () => <ListPageExample />,
      code: `// app shell, once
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
</Page>`,
    },
    {
      name: "Narrow page (settings, forms)",
      description: "Shows narrow page (settings, forms) with Page. Use it for every page. Wrap the app shell in PageProvider with one PageBar; each page renders <Page> with a <PageHeader>.",
      render: () => <NarrowPageExample />,
      code: `<Page width="narrow">
  <PageHeader title="Profile" primaryAction={{ label: "Save", icon: <Check />, onPress: save }} />
  <TextField label="Name" />
</Page>`,
    },
    {
      name: "Full-bleed board",
      description: "The page keeps one padding. Only the PageEdge board breaks out to the panel edges; every other row — even custom ones — stays aligned with the PageBar without spacing of its own.",
      render: () => <BleedPageExample />,
      code: `<PageContent>
  <Page bleed fill>
    <PageHeader title="Delivery" primaryAction={{ label: "New task" }} />
    <ViewToolbar aria-label="Delivery filters"><SearchField aria-label="Search tasks" /></ViewToolbar>
    <PageEdge><Board /></PageEdge>
    <p>Any other row keeps the gutter</p>
  </Page>
</PageContent>`,
    },

    {
      name: "Page with key figures",
      description: "Put the numbers people check first between the header and the content.",
      render: () => (
        <div className="flex w-full flex-col">
          <PageProvider>
            <PageBar headingLevel={4} crumbs={[{ label: "Invoices" }]} />
            <PageContent>
              <Page>
                <PageHeader title="Invoices" count={12} />
                <PageSummary items={[{ label: "Overdue", value: "1", tone: "danger" }, { label: "Due this week", value: "3" }]} />
                <PageInset>Harbor Studio has one overdue invoice.</PageInset>
              </Page>
            </PageContent>
          </PageProvider>
        </div>
      ),
      code: `<PageProvider>
  <PageBar crumbs={[{ label: "Invoices" }]} />
  <PageContent>
    <Page>
      <PageHeader title="Invoices" count={12} />
      <PageSummary items={[{ label: "Overdue", value: "1", tone: "danger" }, { label: "Due this week", value: "3" }]} />
      <PageInset>Harbor Studio has one overdue invoice.</PageInset>
    </Page>
  </PageContent>
</PageProvider>`,
    },
    {
      name: "Title for the page bar",
      description: "Render PageTitle on a record page to name it in the bar when the body already shows its own heading.",
      render: () => (
        <div className="w-full">
          <PageProvider>
            <PageBar headingLevel={4} crumbs={[{ label: "Clients" }]} />
            <PageTitle title="Clients" count={18} />
          </PageProvider>
        </div>
      ),
      code: `<PageTitle title="Clients" count={18} />`,
    },
    {
      name: "Item count badge",
      description: "Place PageCount after a heading you build yourself; screen readers hear the number with its title.",
      render: () => <PageCount title="Clients" count={18} />,
      code: `<PageCount title="Clients" count={18} />`,
    },
    {
      name: "Large page title",
      description: "`titleSize=\"large\"` sets the bar title and its ancestor trail to the page-title size, as one line.",
      render: () => <div className="w-(--size-step-80) max-w-full overflow-hidden rounded-card border border-border"><PageProvider><PageBar headingLevel={4} titleSize="large" crumbs={[{ label: "Settings", href: "#" }, { label: "My details" }]} /><PageContent><Page><p className="text-xs text-foreground-tertiary">The bar is this page's only visible title.</p></Page></PageContent></PageProvider></div>,
      code: `<PageProvider>
  <PageBar titleSize="large" crumbs={[{ label: "Settings", href: "/settings" }, { label: "My details" }]} />
  <PageContent>{children}</PageContent>
</PageProvider>`,
    },
    {
      name: "Medium page title",
      description: "`titleSize=\"medium\"` sets the bar title and its ancestor trail to 16px, between the compact bar and a large title.",
      render: () => <div className="w-(--size-step-80) max-w-full overflow-hidden rounded-card border border-border"><PageProvider><PageBar headingLevel={4} titleSize="medium" crumbs={[{ label: "Settings", href: "#" }, { label: "My details" }]} /><PageContent><Page><p className="text-xs text-foreground-tertiary">The bar is this page's only visible title.</p></Page></PageContent></PageProvider></div>,
      code: `<PageProvider>
  <PageBar titleSize="medium" crumbs={[{ label: "Settings", href: "/settings" }, { label: "My details" }]} />
  <PageContent>{children}</PageContent>
</PageProvider>`,
    },
    {
      name: "Long record title",
      description: "A narrow record frame preserves the full title on pointer hover and keyboard focus.",
      render: () => <div className="w-(--size-step-80) max-w-full overflow-hidden rounded-card border border-border"><PageProvider><PageBar headingLevel={4} crumbs={[{ label: "Projects", href: "#" }, { label: "Willow Mobile App — delivery and implementation" }]} /><PageContent><Page><PageHeader title="Willow Mobile App — delivery and implementation" count={12} /><p className="text-xs text-foreground-tertiary">Focus or hover the title to read the complete name.</p></Page></PageContent></PageProvider></div>,
      code: '<PageProvider>\n  <PageBar crumbs={[{ label: "Projects", href: "/projects" }, { label: record.name }]} />\n  <PageContent><Page><PageHeader title={record.name} /></Page></PageContent>\n</PageProvider>',
    },
  ],
);
