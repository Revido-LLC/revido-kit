# Components page index (phase 1) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The `/components` index lists the 137 real components with readable live previews, folds the 130 parts under their parents, lets visitors find a component by job and search, shows a curated Start here row, and surfaces the site's existing appearance control inline so the whole wall re-themes live.

**Architecture:** A pure model module (jobs, filtering, URL state) feeds one client component that renders the toolbar, the Start here row and the job sections from a server-rendered list, so the static HTML already contains every real component. The theme is not new: `StudioProvider` already writes the saved brand's Kit variables onto `<html>`; the toolbar reuses that through one shared appearance component that the nav popover also uses.

**Tech Stack:** Next 16 static export, React 19.3, TypeScript, Vitest (jsdom docblock plus `@testing-library/react`), Playwright against the dev server (3187) and the production export (3188), Kit components from `@revido/kit`.

**Spec:** `docs/superpowers/specs/2026-12-02-components-page-design.md`. This plan is phase 1 (the index). Phase 2 (rail grouped by job, detail pages following the brand) is a separate plan and PR.

## Global Constraints

- Branch `feat/components-page-v2` (exists, cut from `staging`); everything under `site/` plus `docs/`. Site only: no Kit, builder or version change. No new dependencies.
- Data comes only from `@revido/kit/registry.json`: 267 entries, of which 137 have a preview (`hasPreview`) and 130 carry `composedWith` (parts). Today's category counts (actions 8, forms 44, data-display 81, navigation 35, layout 41, feedback 15, overlays 43) stay true for the rail until phase 2: do not change `groupByCategory` or the rail.
- Built from Kit components; no new restyling of Kit components with colour or size classes; new CSS goes in the existing "Components overview" block of `site/src/app/globals.css` and uses the site's existing variables (`--site-*`) and Kit tokens, no raw colours.
- Previews stay inert and `aria-hidden` (the card link carries the name), mounted only near the viewport (existing `useInView`), and the shipped `PreviewBoundary` and `ACTS_ON_MOUNT` policy stay.
- The server-rendered HTML must list every real component with a working link (works without JavaScript); filtering is client-side after hydration.
- Do not deploy. Merge to `staging` only through a green PR; a production release is a separate step that needs the product owner's go-ahead.

## Review Focus

Failure modes the main tests do not cover, each pinned by a test in the owning task:

1. A part that matches a search is hidden instead of shown with its parent named (Tasks 2, 5).
2. Hostile or malformed URL state (`?job=__proto__`, `?status=x`, a 10,000-character `q`, repeated keys): defaults, never a throw (Task 2).
3. A Kit release adds a data-display component that no table places: it must fail a test, not silently land in the wrong job (Task 1).
4. Changing the theme while a filter is active resets the filters or the scroll position (Tasks 5, 6).
5. A crawler or a visitor with JavaScript off sees an empty or partial list (Task 6).

## File structure

- `site/src/features/catalog/component-jobs.ts` (+ test): the jobs, the data-display overrides, the Start here list, `assignJobs`.
- `site/src/features/catalog/index-model.ts` (+ test): `IndexComponent`, `toIndexComponents`, URL state parse and serialise, `filterComponents`, `jobCounts`.
- `site/src/features/navigation/appearance-panel.tsx` (+ test): the shared presentational appearance controls; `site-appearance.tsx` edited to use it.
- `site/src/features/catalog/index-card.tsx`: the new card (replaces `component-card.tsx`, which is deleted if nothing else imports it); `component-thumbnail.tsx` edited for the stage size and scale.
- `site/src/features/catalog/components-index.tsx` (+ test): the client component (toolbar, Start here, sections, empty state, live region, URL sync).
- `site/src/app/components/page.tsx` edited; `site/src/app/globals.css` edited.
- `site/e2e/components-index.spec.ts` new; `site/e2e/components-overview.spec.ts` updated.

---

### Task 1: Jobs and the Start here list

**Files:**
- Create: `site/src/features/catalog/component-jobs.ts`
- Test: `site/src/features/catalog/component-jobs.test.ts`

**Interfaces:**
- Produces:
  - `type JobId = 'take-actions' | 'collect-input' | 'show-records' | 'chart-and-measure' | 'chat-and-assistants' | 'navigate' | 'structure-a-page' | 'feedback-and-status' | 'layer-on-top'`; `interface Job {id: JobId; label: string; blurb: string}`; `JOBS: readonly Job[]` in that display order with labels Take actions, Collect input, Show records, Chart and measure, Chat and assistants, Navigate, Structure a page, Give feedback and status, Layer on top, and one-sentence blurbs.
  - `CATEGORY_JOB: Record<string, JobId>`: actions → take-actions, forms → collect-input, data-display → show-records, navigation → navigate, layout → structure-a-page, feedback → feedback-and-status, overlays → layer-on-top.
  - `DATA_DISPLAY_JOBS: Record<string, JobId>`: explicit placement for the 41 primary data-display components. `chat-and-assistants`: attachment-card, attachment-chip, chat-reply-preview, chat-thread, citation-marker, context-meter, conversation, file-preview, message, message-preview. `chart-and-measure`: bar-chart, breakdown, grouped-bar-chart, meter, stacked-bar-chart, stat-card, stat-group. `show-records`: amount, avatar, badge, count-chip, data-grid, data-table, description-list, icon, inline-rich-text, inline-status, kbd, list-view, option, project-card, property-value, prose, record-chip, record-preview, record-row, review-row, status-icon, table, timeline, work-item-row.
  - `START_HERE: readonly string[]` = `['button','data-table','input','select','date-picker','tabs','dialog','sheet','card','stat-card','conversation','bar-chart']`.
  - `assignJobs(entries: readonly {slug: string; component: string; category: string; composedWith?: string}[]): Map<string, JobId>`: a primary takes `DATA_DISPLAY_JOBS[slug]` when its category is `data-display`, else `CATEGORY_JOB[category]`; a part takes its parent's job (the primary whose `component` equals `composedWith`), falling back to its own category's job; an unknown category falls back to `show-records`.

- [ ] **Step 1: Write the failing tests** against the real registry (`import registry from '@revido/kit/registry.json'`): `JOBS` has nine unique ids; every `CATEGORY_JOB` value is a job id; **every primary data-display component (has `hasPreview`, no `composedWith`, category `data-display`) is a key of `DATA_DISPLAY_JOBS` and every key of `DATA_DISPLAY_JOBS` is a real primary data-display slug** (this is Review Focus 3); every `START_HERE` slug exists in the registry, has `hasPreview`, and the list has no duplicates and exactly 12 entries; `assignJobs` returns a job for all 267 entries; every job has at least three primaries; a part (`avatar-fallback`) gets the same job as `avatar`; an entry with an unknown category and no parent gets `show-records`; `assignJobs` never throws for a part whose `composedWith` names a component that does not exist.
- [ ] **Step 2: Run** `pnpm --filter @revido-kit/site exec vitest run src/features/catalog/component-jobs.test.ts`. Expected: FAIL (module missing).
- [ ] **Step 3: Implement** the module with the tables above; build the parent lookup once per call from a `component → job` map of primaries.
- [ ] **Step 4: Run** the file. Expected: PASS.
- [ ] **Step 5: Commit** `feat(site): jobs and the Start here list for the components index`.

### Task 2: The index model: components, URL state, filtering

**Files:**
- Create: `site/src/features/catalog/index-model.ts`
- Test: `site/src/features/catalog/index-model.test.ts`

**Interfaces:**
- Consumes: `JobId`, `JOBS`, `assignJobs`, `START_HERE` (Task 1); `searchComponents` from `./search`; `BrowseComponent` from `./browse`.
- Produces:
  - `interface IndexComponent extends BrowseComponent {job: JobId; useWhen: string; isPart: boolean; parent?: {slug: string; name: string}; parts: {slug: string; name: string}[]}` where `useWhen` is the first `whenToUse` entry (or the description when empty).
  - `toIndexComponents(entries: readonly {slug; component; category; description; status; examples: readonly unknown[]; whenToUse: readonly string[]; composedWith?: string; hasPreview: boolean}[]): IndexComponent[]`: sorted by name like `groupByCategory`; `parts` lists a primary's parts, `parent` is set on parts.
  - `interface IndexState {query: string; job: JobId | 'all'; status: 'all' | 'stable' | 'beta'; showParts: boolean}`; `DEFAULT_STATE`.
  - `parseIndexState(search: string): IndexState` and `serializeIndexState(state: IndexState): string` (returns `''` for the default state, otherwise a string starting with `?`, omitting default fields).
  - `type IndexResult = {mode: 'grouped'; groups: {job: Job; items: IndexComponent[]}[]; total: number} | {mode: 'ranked'; items: IndexComponent[]; total: number}`; `filterComponents(items: readonly IndexComponent[], state: IndexState): IndexResult`; `jobCounts(items: readonly IndexComponent[], state: IndexState): Record<JobId | 'all', number>` (counts ignore `state.job` but respect query, status and showParts).

- [ ] **Step 1: Write the failing tests** (real registry): `toIndexComponents` yields 267 entries with 137 non-parts; `avatar` lists `avatar-fallback` among `parts` and `avatar-fallback.parent` is `{slug:'avatar', name:'Avatar'}`. `parseIndexState`: `''` → defaults; `?q=date&job=collect-input&status=stable&parts=1` round-trips through `serializeIndexState`; **hostile input returns defaults and never throws**: `?job=__proto__`, `?job=toString`, `?status=x`, `?parts=maybe`, a `q` of 10,000 characters (truncated to 80), repeated keys (first wins), `?q=%E0%A4%A` (bad percent-encoding). `filterComponents`: the default state is `grouped`, excludes every part, ordered by `JOBS`, with total 137; `showParts` includes the 130; `job` narrows to that job only; `status: 'beta'` keeps only beta; a non-empty query returns `ranked` results; **a query that matches a part by name (`avatar fallback`) returns it even though `showParts` is false**, and the part's `parent` is set (Review Focus 1); a query with no matches returns `ranked` with no items and total 0; a part is placed in its parent's job when `job` is set. `jobCounts` for the default state sums to 137 and `all` equals the total; with `query: 'date'` every count is at most its default.
- [ ] **Step 2: Run** the file. Expected: FAIL.
- [ ] **Step 3: Implement** with pure functions; validate `job` with `Object.hasOwn` on a job-id set and `status` against the three literals; truncate `q` to 80 characters after trimming; reuse `searchComponents` for ranking.
- [ ] **Step 4: Run** the file. Expected: PASS.
- [ ] **Step 5: Commit** `feat(site): components index model with URL state and filtering`.

### Task 3: The shared appearance panel

**Files:**
- Create: `site/src/features/navigation/appearance-panel.tsx`
- Modify: `site/src/features/navigation/site-appearance.tsx`
- Test: `site/src/features/navigation/appearance-panel.test.tsx`

**Interfaces:**
- Consumes: `brandDirections`, `guideForDirection`, `matchingBrandDirection` from `../brand/brand-directions`; `BrandGuide` from `../brand/brand-model`.
- Produces: `appearanceLabel(brand: BrandGuide | null): string` (`'Kit default'` for `null`, the matching direction's title, else `'Custom style'`); `AppearancePanel({brand, setBrand, theme, toggleTheme, onFineTune}: {brand: BrandGuide | null; setBrand: (b: BrandGuide | null) => void; theme: 'light' | 'dark'; toggleTheme: () => void; onFineTune: () => void})` rendering the preset buttons (`aria-pressed` for the active direction, a swatch, `title` with the direction's description), a mode button, a Fine-tune button and a Reset style button (disabled when `brand` is `null`). It is presentational: it reads no context.

- [ ] **Step 1: Write the failing tests** (jsdom, `@testing-library/react`): `appearanceLabel(null)` is `Kit default`, a guide built with `guideForDirection(grove)` is `Grove`, a guide with a changed brand colour is `Custom style`; the panel marks only the matching direction pressed; clicking Ember calls `setBrand` once with `{...guideForDirection(ember, brand), notes: ''}`; Reset is disabled for `null` and calls `setBrand(null)` otherwise; the mode button reads "Dark mode" in light and "Light mode" in dark and calls `toggleTheme`; Fine-tune calls `onFineTune`.
- [ ] **Step 2: Run** the file. Expected: FAIL.
- [ ] **Step 3: Move the markup and handlers out of `SiteAppearance`** into `AppearancePanel` unchanged in behaviour (same class names `site-appearance-presets`, `site-appearance-actions`, `appearance-swatch`) and make `SiteAppearance` render `<AppearancePanel …/>` inside its popover, wiring `useStudio()` values and `onFineTune={() => {setOpen(false); setAdjusting(true);}}`.
- [ ] **Step 4: Run** the new test and the existing `site/e2e/brand-header.spec.ts` plus `site/e2e/brand-editor.spec.ts`. Expected: PASS (the nav control behaves exactly as before).
- [ ] **Step 5: Commit** `refactor(site): one appearance panel for the nav popover and the components toolbar`.

### Task 4: The card and a readable preview stage

**Files:**
- Create: `site/src/features/catalog/index-card.tsx`
- Modify: `site/src/features/catalog/component-thumbnail.tsx`, `site/src/app/globals.css`
- Delete: `site/src/features/catalog/component-card.tsx` once nothing imports it
- Test: `site/src/features/catalog/index-card.test.tsx`

**Interfaces:**
- Consumes: `IndexComponent` (Task 2); `exampleLabel` from `./browse`.
- Produces: `IndexCard({component, size = 'standard'}: {component: IndexComponent; size?: 'standard' | 'large'})`; `ComponentThumbnail` gains an optional `maxScale?: number` (default `0.9`, was a fixed `0.62`) that replaces the hard-coded cap in its `fit` function.

- [ ] **Step 1: Write the failing tests** (jsdom; mock `./component-thumbnail` to a stub so the test needs no preview modules): the card is one link to `/components/<slug>` whose accessible name contains the component name; it shows the `useWhen` line; it shows `+3 parts` (singular `+1 part`) only when `parts.length > 0`; it shows a Beta badge only for beta components; a part card names its parent ("Part of Avatar") and links to its own page; `size: 'large'` adds `data-size="large"`.
- [ ] **Step 2: Run** the file. Expected: FAIL.
- [ ] **Step 3: Implement `IndexCard`** with the Kit `Card variant="interactive"` and `Link variant="subtle"` pattern from the card it replaces (whole-card link through the `::after` overlay), the stage from `ComponentThumbnail`, then name, a two-line-clamped `useWhen`, and a quiet meta line (status, `exampleLabel`, parts). In `component-thumbnail.tsx` take `maxScale` and use it in `fit`. In `globals.css` raise `.thumbnail` to about 200 px (large: about 260 px), keep a fixed height so nothing shifts when a preview mounts, widen `.components-grid` to `minmax(min(100%, 280px), 1fr)`, lighten the grid texture on `.thumbnail`, and style `.components-card-use` (two-line clamp), `.components-card-meta` and `[data-size="large"]`.
- [ ] **Step 4: Run** the file and `pnpm --filter @revido-kit/site exec vitest run src/features/catalog/preview-boundary.test.ts`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(site): readable component cards with use-when line and part counts`.

### Task 5: The index: toolbar, Start here, sections

**Files:**
- Create: `site/src/features/catalog/components-index.tsx`
- Modify: `site/src/app/components/page.tsx`, `site/src/app/globals.css`
- Test: `site/src/features/catalog/components-index.test.tsx`

**Interfaces:**
- Consumes: Tasks 1 to 4; `useStudio` from `../studio/provider`; `BrandGuideDialog` from `../brand/brand-guide`.
- Produces: `ComponentsIndex({components}: {components: readonly IndexComponent[]})` (client component). `page.tsx` stays a server component: it builds `toIndexComponents(registry.components)` and renders `<ComponentsIndex components={…}/>` inside the existing `<main id="main-content" tabIndex={-1} className="components-overview">` and `Page`/`PageHeader` (title "Components", description `137 components, 130 parts, made to be composed.` computed from the data, not hard-coded).

Behaviour: on the first render the state is `DEFAULT_STATE` so the server HTML lists every primary; after mount `parseIndexState(window.location.search)` is applied; each change calls `history.replaceState(null, '', serializeIndexState(next) || location.pathname)`. The toolbar is sticky below the site navigation and holds: a labelled Kit `SearchField` (`/` focuses it when no field is focused, Escape clears), the job chips as one exclusive group (Kit `SegmentedControl` in a horizontally scrollable container, each label with its `jobCounts` value, "All" first), a status `SegmentedControl` (All, Stable, Beta), a "Show parts" Kit `Switch`, and `AppearancePanel` inline with the line `Showing in {appearanceLabel(brand)}`. The Start here row renders the `START_HERE` slugs as `IndexCard size="large"`, shown only in the default state (no query, job `all`, status `all`). Sections: `grouped` results render one section per job (heading, count, the job's blurb, a grid); `ranked` results render one grid with no sections. A visually-hidden `role="status"` region announces `{n} components` (or `No components match "{q}"`); the empty state shows the query and a Clear filters button.

- [ ] **Step 1: Write the failing tests** (jsdom; mock `./component-thumbnail` and `../studio/provider`'s `useStudio` to return `{brand: null, setBrand, theme: 'light', toggleTheme}`): the default render shows 137 card links (`/components/…` hrefs) and none for `avatar-fallback`; Start here shows the 12 named components; typing `avatar fallback` shows `AvatarFallback` with "Part of Avatar" and hides Start here; choosing the Collect input chip shows only components whose job is `collect-input` and the status region announces the count; turning on Show parts shows 267; the empty state names the query and Clear filters restores the list; with `window.location.search` set to `?job=collect-input&q=date` before mount, the filtered view appears after mount; changing a filter calls `history.replaceState` with the serialised string and never `pushState`; **changing the preset (the mocked `setBrand` call) leaves the query and job unchanged** (Review Focus 4).
- [ ] **Step 2: Run** the file. Expected: FAIL.
- [ ] **Step 3: Implement** the component and the page change; add the toolbar, section and empty-state styles to the "Components overview" block of `globals.css` (sticky offset `var(--site-nav-height)`, phone layout where the chips scroll and the toolbar wraps to two rows).
- [ ] **Step 4: Run** the file, then `pnpm --filter @revido-kit/site typecheck` and `pnpm --filter @revido-kit/site lint`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(site): find-by-job components index with live theming`.

### Task 6: e2e, existing tests, visual review

**Files:**
- Create: `site/e2e/components-index.spec.ts`
- Modify: `site/e2e/components-overview.spec.ts`

- [ ] **Step 1: Update `components-overview.spec.ts`** so it matches the new page without losing its protections: the heading list becomes the nine job labels in `JOBS` order; the card count is the number of non-part registry entries (137); the lazy-mount test keeps its two assertions with the new totals; the scroll-through-every-card test, the phone no-horizontal-scroll test and the LauncherButton centring test keep their checks (adjust only the selectors for the new card).
- [ ] **Step 2: Write `components-index.spec.ts`** against the dev server: default view has 137 cards and no part cards, `Show parts` makes it 267; a job chip and a search narrow the grid, update the URL (`?job=…&q=…`) without adding history entries (`page.goBack()` leaves `/components`), and update the announced count; opening `/components?job=collect-input&q=date` directly restores the filtered view; clicking the Grove preset changes the computed `--primary` of a mounted preview's button, survives a reload, and does not clear an active filter or move `scrollY`; Reset style restores the default; after scrolling the whole page every card is a `ready` preview except the `ACTS_ON_MOUNT` tiles (`attachment-preview`, `editable-title`) which show the text tile; with JavaScript disabled (`browser.newContext({javaScriptEnabled: false})`) the page has 137 `/components/` links (Review Focus 5); keyboard walk: Tab reaches search, the chips, the preset buttons and the first card in that order; no console errors or failed requests other than `/api/*`.
- [ ] **Step 3: Run** `pnpm --filter @revido-kit/site exec playwright test e2e/components-index.spec.ts e2e/components-overview.spec.ts e2e/components-browser.spec.ts e2e/components-detail.spec.ts e2e/brand-header.spec.ts`. Expected: PASS. Then run the full unit suite `pnpm --filter @revido-kit/site test` and `pnpm --filter @revido-kit/site build` and the existing production-export scan specs against port 3188. Expected: PASS; name any pre-existing failure by test name.
- [ ] **Step 4: Visual review.** Take screenshots of `/components` in light and dark, under Orbit and Grove, at 1440 and 390 px wide, into the scratchpad directory; compare against the spec's layout sketch and anti-goals (no blank tiles, readable text, themed previews, no layout shift when a preview mounts, toolbar usable on a phone). Fix what the screenshots show before moving on.
- [ ] **Step 5: Commit** `test(site): e2e for the components index and updated overview checks`.

### Task 7: Pull request

- [ ] **Step 1:** Push the branch and open a PR into `staging` titled `feat(site): components index you can search by job and theme live`, with a body that states what changed, the 137/130 split, that previews follow the existing site appearance, how it was verified (list the commands and results), and that it is site-only and not deployed. End the body with the attribution line the session requires.
- [ ] **Step 2:** Bind the PR with the app's PR tools, confirm CI is green, and report; do not merge or deploy without the product owner's instruction.

---

## Not in this plan

- **Phase 2:** the rail grouped by job with parts nested, breadcrumbs and prev/next following the same grouping, and a detail page's live preview following the brand (the preview probably already does, since the brand is page-level).
- Unmounting far-offscreen previews: build only if Task 6 measurements show long tasks with all 137 mounted.
