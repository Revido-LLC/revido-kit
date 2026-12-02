# Components page: find by job, see it in your brand — design

Date: 2026-12-02. Status: draft for product-owner approval. Part of phase 4 of
`2026-11-18-kit-showcase-design.md` (re-baselined 2026-12-02); independent of phases 0 to 3 and can
ship first. Builds on `2026-11-18-components-browser-design.md` (the shipped browser). Repository:
`Revido-LLC/revido-kit`, under `site/`.

## Intent and why

The product owner's words: "make sure the components page is awesome", after kit.revido.co
"does not convince anyone to use this". The components index is where a developer decides whether
the Kit is real and complete. Today it is a flat, alphabetical wall of 267 small, dim tiles.

What the live page does today (measured on production, 2026-12-02):

- 130 of the 267 entries are **parts** of another component (`avatar-fallback` is part of
  `Avatar`, `card-action` of `Card`; the registry marks them `composedWith`). They have no preview
  of their own, so they render as blank or text-only tiles. They are almost half of the page. The
  other 137 are real components with a live preview.
- Previews are scaled to at most 62% on a faint grid, so text is tiny and the page reads as dim
  and low-contrast.
- There is no way to find a component by what you want to do. The only grouping is the
  registry's seven categories, and `data-display` alone holds 81 entries (tables, charts, chat,
  attachments, avatars, key hints).
- Every preview ignores the visitor's brand, although the site already has a brand studio.

What should convince a visitor, in the product owner's direction: find the component for a job in
seconds, see it real and readable, and see the whole Kit in their own brand.

## Goals

1. **Every card shows a real, readable component.** The index lists the 137 primary components;
   parts are folded under their parent ("+4 parts") and stay reachable by search, by a "Show
   parts" toggle and from the parent's page. No blank or text-only tiles, except the two that act
   on mount (below).
2. **Find by job.** Search filters the grid in place as you type; job chips ("Collect input",
   "Show records", and so on) narrow it; a status filter (Stable, Beta). The state lives in the
   URL so a filtered view can be shared.
3. **See it in your brand.** The site already has a "Site appearance" control that re-themes the
   whole site, previews included, from page-level CSS variables (verified on production: with a
   saved brand every preview's primary colour follows it). It is tucked in a popover in the
   navigation, so nobody finds it. The components toolbar shows the same presets inline (direction
   swatches, light and dark, fine-tune, reset) as one shared component, so the wall visibly
   changes under the visitor's hands. No reload, no remount, no second theming mechanism.
4. **Start here.** A short curated row of the twelve components most people reach for first,
   shown larger.
5. **Fast and accessible.** Previews mount only near the viewport (as today) and the page stays
   responsive with all 137 mounted; keyboard and screen reader users get the same filters, a live
   result count and a visible focus order.

## Non-goals

- The component detail pages (they are already good) except where the rail and breadcrumbs reuse
  the new job grouping in phase 2.
- A props playground on the index, usage analytics or "most used" ranking from real data (none
  exists; the Start here list is curated).
- A new search backend. The existing client-side ranking in `search.ts` is reused.
- Changing the Kit's registry, categories or component APIs.

## Anti-goals (failure even if it technically works)

- Hiding parts so that they become unreachable. Search, the toggle and the parent page must all
  find them.
- A themed wall where a chosen brand makes previews unreadable. Brand colours already pass through
  the Kit's contrast-safe theme builder; the wall adds no override of its own.
- A page that janks or stalls while scrolling 137 live previews.
- A theme control with no visible way back: when a non-default brand is active, reset is always
  one click away.
- Two competing groupings: categories on one surface, jobs on another, with no clear rule.

## Constraints

- Static export on Cloudflare Workers assets; filter state is client-side, in the URL query
  string, and the page works with JavaScript-disabled crawlers as a plain list (all components in
  the HTML, filtered by script).
- Built from Kit components and Kit tokens; no new raw-pixel CSS where a Kit token or component
  exists (the Kit's restyle rules apply to new code).
- The Kit's registry (`@revido/kit/registry.json`) is the only data source; new site data is a
  small hand-written mapping with tests that keep it complete when the Kit adds components.
- Previews stay inert and hidden from assistive technology (the card's link carries the name), as
  in the shipped thumbnails.
- Existing e2e scans of every component page keep passing against the production export.

## Approaches considered

**A. Task-first with live theming (chosen).** Jobs, filters, a Start here row, readable previews,
and a theme control. Reuses the preview modules, the thumbnail component and the brand model.

**B. Gallery wall.** Large hero compositions per category, long tail behind search. Rejected: it
hides most of the Kit and costs the most design effort.

**C. Basics only.** Larger previews, filters, no theming. Rejected: it fixes the look but not what
the page is for, and it drops the part of the page the product owner cares about most (the Kit in
your own brand).

## Design

### Data: jobs

A site-owned module, `site/src/features/catalog/component-jobs.ts`, defines about nine jobs in
the order people look for them, each with a label and a one-line description. Proposed set (the
product owner edits): Take actions, Collect input, Show records, Chart and measure, Chat and
assistants, Navigate, Structure a page, Give feedback and status, Layer on top (dialogs, sheets,
popovers).

- `jobFor(component)` returns a job. The 137 primary components are mapped by an explicit table.
  A part inherits its parent's job (via `composedWith`). Anything unmapped falls to a default per
  registry category so a new Kit release never produces an invalid page.
- **Tests keep it honest:** every registry component resolves to a job; every key in the table is
  a real slug; every job has at least three primaries; every Start here slug exists and has a
  preview. A Kit upgrade that adds a primary component fails CI until it is placed, the same
  discipline the site already applies to component counts.
- `groupByJob(components, {showParts})` replaces `groupByCategory` on the index. Categories remain
  in the registry and on detail-page breadcrumbs until phase 2.

### Layout

```
Components                                          [ Search or press / ]
137 components, 130 parts, made to be composed.
┌ sticky toolbar ───────────────────────────────────────────────────────┐
│ [All 137][Take actions 6][Collect input 38]…   Status ▾  Parts ◻  Orbit ▾ ☾ │
└────────────────────────────────────────────────────────────────────────┘
Start here
 [Button] [DataTable] [Input] [Select] [DatePicker] [Tabs]   (larger previews)
 [Dialog] [Sheet] [Card] [StatCard] [Conversation] [BarChart]

Collect input · 38
 [card: readable preview, name, one-line use, Stable · 4 examples · +3 parts]
```

- **Toolbar.** Sticky under the site navigation. Search (labelled, `/` focuses it, Escape clears),
  job chips as a radio group with counts that reflect the current search, status filter, a "Show
  parts" toggle (off by default), and the theme control. On phones the chips scroll horizontally
  and the theme control opens as a sheet.
- **Cards.** Roughly 300 px minimum width. The preview stage is taller than today (about 200 px)
  and the scale cap is raised so small components render at or near true size; the stage uses a
  calm surface with the grid retained only as a very light texture. Under the stage: name, a
  one-line "use it when" taken from the first `whenToUse` entry, and a quiet meta line (status,
  example count, parts). The whole card is one link. A part card (only when parts are shown)
  states its parent and links to it.
- **Start here.** Twelve curated slugs (proposed: Button, DataTable, Input, Select, DatePicker,
  Tabs, Dialog, Sheet, Card, StatCard, Conversation, BarChart), larger stages, same inert preview.
- **Empty and error states.** No matches: a message naming the query and a "Clear filters" action;
  a preview that fails to load shows the component's name and description in a designed tile, not
  a blank, and never breaks the page (the shipped preview boundary stays).
- **The two on-mount components** (`attachment-preview`, `editable-title`) keep their designed text
  tile because their live example acts on mount (shipped policy). They are the only text tiles.

### Theme control

The toolbar hosts the site's existing appearance controls inline, extracted into one component
that the navigation popover also uses (no duplicated logic):

- **Direction presets:** the existing brand directions (Orbit, Grove, Ember today; about eight
  after the showcase's brand work), each a small swatch button with a pressed state.
- **Mode:** the existing light and dark toggle. **Fine-tune:** opens the existing
  `BrandGuideDialog`. **Reset style:** clears the saved brand.
- **Applying it:** unchanged. `StudioProvider` already writes the saved guide's Kit theme
  variables onto `<html>`, which every preview inherits, and it persists the guide
  (`revido-kit-brand`). Choosing a preset is a style change with no remount, and it themes the whole
  site, as the nav control does today (my call: one brand across the site, so the builder
  generates in the look the visitor chose while browsing).
- The toolbar states what is shown ("Showing in Grove" or "Kit default") next to the controls.
- Density is not a control here: the guide's density already ships through Fine-tune.

### URL state and filtering

`?q=`, `?job=`, `?status=`, `?parts=1`. A pure function filters and groups
(`filterComponents(components, {query, job, status, showParts})`), reusing `search.ts` for
ranking; when a query is present, results are one ranked list rather than grouped sections, and
parts that match are shown with their parent named. The result count is announced politely.
The state is written with `history.replaceState` so filtering does not fill browser history.

### Performance

Previews mount when near the viewport (existing hook). Theming is CSS variables only. Budget,
measured in the e2e run against the export: scrolling the full page produces no uncaught errors,
no layout shift after a preview mounts (stage height is fixed), and filtering or switching a
preset repaints in under 100 ms on a mid-range laptop profile. If measurement shows long tasks
with all 137 mounted, previews far outside the viewport unmount and leave their stage in place
(the builder's call; designed for but not built unless needed).

## Phases

1. **Index (ships first):** `component-jobs.ts` with tests, folding of parts, filtering and URL
   state, toolbar, cards, Start here, the theme control, e2e and visual checks.
2. **Rail and detail pages (separate PR):** the left rail groups by job with parts nested under
   their parent; breadcrumbs and prev/next follow the same grouping; a detail page's live preview
   follows the chosen brand.

Each phase is a PR into `staging`, green on CI, deployed through the site's normal release path
(a site-only change: it does not touch the builder or the Kit version).

## Testing

- Unit: job table completeness and the invariants above; `filterComponents` (query, job, status,
  parts, combinations, empty result, a part matched by name shows its parent); URL state parse
  and serialise (unknown or malicious values ignored, never thrown).
- e2e against the export: default view shows exactly the primary components and no part tiles;
  "Show parts" adds the 130; a job chip and search narrow the grid and update the URL and the
  announced count; opening a shared filtered URL restores the view; choosing a direction changes
  a theme variable on the grid and survives reload; reset restores the default; no card is blank
  after scrolling (every card is a ready preview or one of the two policy tiles); keyboard-only
  walk through toolbar, chips and first cards; no console errors.
- Visual: screenshots of the index in light and dark and under two presets, at desktop and phone
  widths, reviewed against this document before merge.
- Existing component-page scans and card-count tests are updated to the new counts, not removed.

## Left to the builder

The explicit job table (placing the 137), card dimensions and the exact scale rule, the theme
popover layout, how chips behave on very narrow screens, the Start here stage size, whether
far-offscreen previews unmount, and microcopy.

## Calls made here (mine, for the product owner to confirm)

- **Fold the 130 parts** out of the default view instead of giving them stand-in tiles.
- **Jobs instead of categories** on the index, with a table the site owns; categories stay in the
  registry.
- **The toolbar control is the site's existing appearance**, surfaced where people browse, not a
  new page-local theme. It writes the shared saved brand and themes the whole site, as the nav
  control does.
- **Start here is curated** (no usage data exists).
- **Rail and detail pages are a second PR** so the index can ship alone.

## Still needs the product owner

The job names and the Start here twelve. (Also say so if you would rather the components toolbar
preview a theme on this page only; that would need a page-local mechanism the site does not have.)

## Phase 2 decisions (2026-12-02, mine; the rail, breadcrumbs and neighbours by job)

- **Parts are disclosed by context.** The rail lists the 137 real components; a parent with parts shows a count
  badge, and while the current page is that parent or one of its parts, its parts are nested beneath it in a labelled
  group. The Kit's sidebar has no nesting API, so the indent is site CSS on a wrapper. Parts stay reachable by rail
  search, from the parent's page and from the index's "Show parts".
- **Previous and next walk the rail's order inside one job** (components by name, each followed by its parts): they never
  cross jobs, never skip a part, and a part's neighbours are its siblings.
- **Breadcrumb:** Components, the job (linking to `/components?job=<id>`), the parent for a part, then the component.
- **The rail search is hidden on the index** (the toolbar's filter is the search there) and stays on every detail page
  and in the phone sheet on detail pages.
- **A detail page's live previews already follow the saved brand** (it is written onto `<html>`); phase 2 pins that
  with a test.
- The nav Spotlight still labels results by registry category; moving it to jobs is a follow-up.

