# Components rail by job (phase 2) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The left rail, the detail-page breadcrumbs and the previous/next links all group components by the same nine jobs the index uses, with parts nested under their parent, so there is one way to browse the Kit instead of two.

**Architecture:** The pure model in `index-model.ts` gains the rail's order and a job-aware neighbour function; the rail (`ComponentsShell`) is rebuilt on `IndexComponent` data; the detail header reads the job and parent from the same data. The category helpers in `browse.ts` become dead and are deleted with their tests.

**Tech Stack:** Next 16 static export, React 19.3, TypeScript, Vitest (jsdom docblock plus `@testing-library/react`, tests named `*.test.ts` using `createElement`), Playwright against the dev server (3187) and the production export (3188), Kit components.

**Spec:** `docs/superpowers/specs/2026-12-02-components-page-design.md` (phase 2). Plan 1 of this work is `2026-12-02-components-page-index.md` (shipped as #80, live).

## Design decisions (mine; the spec fixes the outline, these fill it in)

- **Parts are disclosed by context, not always listed.** The rail lists the 137 real components; a parent that has parts shows a count badge (`SidebarItem count`). When the current page is that parent or one of its parts, its parts appear nested beneath it in an indented, labelled group. The Kit's sidebar has no nesting API, so the indent is site CSS on a wrapper (no class on a Kit component). Parts stay reachable by rail search, from the parent page and from the index's "Show parts".
- **Previous/next walk the rail's order within one job:** components by name, each followed by its parts. They never cross jobs, never skip a part, and a part's neighbours are its siblings.
- **Breadcrumb:** `Components › {job label} › [parent] › component`. The job crumb links to `/components?job=<id>`; a part also links its parent. This replaces the category crumb and the `categoryIndexHref` stop-gap from #80.
- **The rail search is hidden on the index** (the toolbar's "Filter components" is the search there) and stays on every detail page and in the phone sheet on detail pages. This removes the two-search-boxes problem logged as a ruling in phase 1.
- **A detail page's live previews already follow the brand** (the saved brand is written onto `<html>`); this plan adds a test that pins it rather than building anything.
- Job names in the rail use the long labels (Take actions, Collect input, …); the chips on the index keep their short labels.

## Global Constraints

- Branch `feat/components-rail-jobs` (cut from `staging`); site only (`site/` and `docs/`). No Kit, builder or version change. No new dependencies.
- Built from Kit components; no colour or size classes on Kit components; new CSS in the "Components overview" / `catalog-*` blocks of `site/src/app/globals.css`, with logical properties, `gap` instead of margins, and Kit layer tokens (`site/AGENTS.md`).
- The component detail page's content and the previews are unchanged.
- Keep passing: `site` unit suite, `typecheck`, `lint`, `build`, and the full Playwright suite (dev server 3187 and the production export 3188; build the export first). A cold dev server can make a navigation test flake on its first compile; rerun an isolated failing spec before treating it as real.
- Do not deploy. A site release is a separate step that needs the product owner's go-ahead.

## Review Focus

1. A deep link to a **part** page: its parent's job section opens, the parent and its siblings are nested, the part is current and inside the rail's own scroll area, and the page does not scroll (Tasks 2, 4).
2. A parent's count badge equals the number of parts nested under it, and a part is never listed at the top level (Tasks 2, 4).
3. Previous/next at the first and last item of a job, on a parent whose parts follow it, and on a part: never cross jobs, never point at a missing page, never skip a part (Tasks 1, 4).
4. The rail search is absent on the index but present on every detail page and in the phone sheet, and a search still finds parts (Tasks 2, 4).
5. Anything that still links to the removed category anchors or labels (`#category-…`, "Actions" as a section name) (Tasks 3, 4).

## File structure

- `site/src/features/catalog/index-model.ts` (+ test): add `railOrder` and `jobNeighbors`.
- `site/src/features/catalog/components-sidebar.tsx` (+ new `components-sidebar.test.ts`): rebuilt on `IndexComponent`.
- `site/src/app/components/layout.tsx`, `site/src/app/components/[slug]/page.tsx`: pass `IndexComponent` data.
- `site/src/features/catalog/component-header.tsx`: job and parent breadcrumbs, job neighbours.
- `site/src/features/catalog/browse.ts` (+ `browse.test.ts`), `component-jobs.ts` (+ test): delete the dead category helpers and `categoryIndexHref`.
- `site/src/app/globals.css`: nested-parts styles.
- `site/e2e/components-browser.spec.ts`, `components-detail.spec.ts`, `components-index.spec.ts`, `discovery.spec.ts` updated; new `site/e2e/components-rail.spec.ts`.

---

### Task 1: Rail order and job-aware neighbours

**Files:**
- Modify: `site/src/features/catalog/index-model.ts`
- Test: `site/src/features/catalog/index-model.test.ts`

**Interfaces:**
- Consumes: `IndexComponent`, `JOBS`, `Job` (existing).
- Produces:
  - `railOrder(items: readonly IndexComponent[]): {job: Job; entries: IndexComponent[]}[]`: one entry per job in `JOBS` order; `entries` are the job's real components by name, each immediately followed by its parts by name; jobs with no components are omitted.
  - `interface JobNeighbors {job: Job; prev: IndexComponent | null; next: IndexComponent | null}`; `jobNeighbors(items: readonly IndexComponent[], slug: string): JobNeighbors | null`: walks the `entries` of the component's own job; `null` for an unknown slug.

- [ ] **Step 1: Write the failing tests** (real registry): `railOrder` returns nine groups in `JOBS` order whose entries total 267; within a group every part directly follows its parent or a sibling part (no part before its parent) and no entry repeats; the real components in a group are sorted by name; `jobNeighbors('avatar')` has `next` equal to the first part of `avatar` and `prev` a component of the same job; `jobNeighbors` of a part's last sibling has `next` equal to the next real component of that job; the first entry of every job has `prev: null` and the last has `next: null` (check all nine); no neighbour is ever in another job (check every entry of every job); an unknown slug returns `null`; the total of `prev`/`next` links over all 267 entries equals `2 × 267 − 2 × 9`.
- [ ] **Step 2: Run** `pnpm --filter @revido-kit/site exec vitest run src/features/catalog/index-model.test.ts`. Expected: FAIL (functions missing).
- [ ] **Step 3: Implement** both functions with pure code: group `items` by `job`, order each group with a stable pass (real components by name, then insert each component's parts after it, parts by name).
- [ ] **Step 4: Run** the file. Expected: PASS.
- [ ] **Step 5: Commit** `feat(site): rail order and job-aware neighbours`.

### Task 2: The rail by job, with parts nested

**Files:**
- Modify: `site/src/features/catalog/components-sidebar.tsx`, `site/src/app/components/layout.tsx`, `site/src/app/globals.css`
- Test: `site/src/features/catalog/components-sidebar.test.ts`

**Interfaces:**
- Consumes: `IndexComponent`, `railOrder`, `JOBS`, `JobId` (Tasks 1 and existing); `searchComponents`.
- Produces: `ComponentsShell({components, children}: {components: readonly IndexComponent[]; children: ReactNode})`. The layout builds `toIndexComponents(registry.components)` and passes it.

Behaviour: one `SidebarSection` per job (long label, an icon per job from `lucide-react`: take-actions `MousePointer2`, collect-input `ClipboardList`, show-records `Table2`, chart-and-measure `ChartColumn`, chat-and-assistants `MessageSquare`, navigate `Compass`, structure-a-page `PanelTop`, feedback-and-status `MessageCircle`, layer-on-top `Layers`), listing the job's **real** components as `SidebarItem`s; a component with parts shows `count={parts.length}` with a `badgeLabel` such as "3 parts". When the current page (from `usePathname`) is a component with parts or one of those parts, that parent's parts render directly beneath it in `<div className="catalog-part-links" role="group" aria-label="Parts of {name}">`, each a `SidebarItem` (the current one `isActive`). The job of the current page opens (and a collapsed job reopens on navigation within it), as the category did before. On the index route (`/components` or `/components/`) the `SearchField` is not rendered; elsewhere it is, and a non-empty query shows a "Results" group over **all** 267 components, parts included, ranked by `searchComponents`.

- [ ] **Step 1: Write the failing tests** (jsdom; mock `next/navigation` so `usePathname` returns a value set per test, and mock `@revido/kit`'s nothing else): the index route shows nine sections named by `JOBS` labels in order and no searchbox; a detail route shows the searchbox; only real components are top-level links (no link to `avatar-fallback` while on `/components`); `avatar` carries a count badge equal to its number of parts; on `/components/avatar` its parts are nested in a group labelled "Parts of Avatar" and the Avatar link is `aria-current="page"`; on `/components/avatar-fallback` the same group is shown with `AvatarFallback` current and its siblings beside it; the job section of the current page is expanded and the others are collapsed; typing `avatar fallback` in the detail-route searchbox shows `AvatarFallback` under "Results" and hides the sections; an unknown pathname segment renders the rail without throwing; a query of 300 characters and `(*[\` do not throw.
- [ ] **Step 2: Run** the file. Expected: FAIL.
- [ ] **Step 3: Implement** the rebuilt `ComponentsShell` (keep the scroll-into-view effect and the shell structure unchanged), update `layout.tsx`, and add `.catalog-part-links{padding-inline-start:…}` plus the count styling to `globals.css`.
- [ ] **Step 4: Run** the file, then `pnpm --filter @revido-kit/site typecheck`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(site): components rail grouped by job with parts nested`.

### Task 3: Breadcrumbs and neighbours by job; remove the dead category code

**Files:**
- Modify: `site/src/features/catalog/component-header.tsx`, `site/src/app/components/[slug]/page.tsx`, `site/src/features/catalog/browse.ts`, `site/src/features/catalog/browse.test.ts`, `site/src/features/catalog/component-jobs.ts`, `site/src/features/catalog/component-jobs.test.ts`
- Test: `site/src/features/catalog/component-header.test.ts`

**Interfaces:**
- Consumes: `IndexComponent`, `jobNeighbors` (Task 1), `JOBS`.
- Produces: `ComponentHeader({component, prev, next, actions}: {component: IndexComponent; prev: IndexComponent | null; next: IndexComponent | null; actions?: ReactNode})`; the detail page computes `jobNeighbors(items, slug)` instead of `neighbors`. Removed: `groupByCategory`, `neighbors`, `CATEGORY_ORDER`, `categoryLabel`, `CategoryGroup` from `browse.ts` and `categoryIndexHref` from `component-jobs.ts`.

- [ ] **Step 1: Write the failing tests** (jsdom; render `ComponentHeader` with real `IndexComponent` data): the breadcrumb for `button` is `Components › Take actions › Button` with the job crumb linking to `/components?job=take-actions`; for `avatar-fallback` it is `Components › Show records › Avatar › AvatarFallback` with the `Avatar` crumb linking to `/components/avatar`; the previous and next links render the neighbours' names and hrefs, and are absent when `prev`/`next` is `null`; the status badge shows `stable` or `beta`. Update `browse.test.ts` and `component-jobs.test.ts` by deleting the tests of the removed functions.
- [ ] **Step 2: Run** the new file. Expected: FAIL.
- [ ] **Step 3: Implement** the header and page changes, delete the dead functions, and fix any import that breaks (`grep` for each removed name first).
- [ ] **Step 4: Run** `pnpm --filter @revido-kit/site test` and `pnpm --filter @revido-kit/site typecheck` and `lint`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(site): job and parent breadcrumbs and neighbours on component pages`.

### Task 4: e2e and visual review

**Files:**
- Modify: `site/e2e/components-browser.spec.ts`, `site/e2e/components-detail.spec.ts`, `site/e2e/components-index.spec.ts`, `site/e2e/discovery.spec.ts`
- Create: `site/e2e/components-rail.spec.ts`

- [ ] **Step 1: Update the existing specs** so they describe the new rail without losing their protections: the section names become the nine job labels; "Forms"-section expectations for `calendar` become "Collect input" and "Actions" for `button` becomes "Take actions"; the "next" test computes the expected neighbour with `jobNeighbors` instead of hard-coding `chat-message-actions`; the bottom-of-list deep link uses the last entry of `railOrder`; the detail spec's breadcrumb and "last component never crosses" tests use the job and `jobNeighbors`; the phone test opens "Take actions" and moves its searchbox assertion to a detail page; `discovery.spec.ts` keeps working against the rail search on a detail page (fix its route if it relied on the index); `components-index.spec.ts` no longer expects two search boxes.
- [ ] **Step 2: Write `components-rail.spec.ts`** (dev server): the index has no rail searchbox and every detail page has one; the rail lists the 137 real components when every job is expanded and none of the 130 parts; a count badge on Avatar equals its parts; `/components/avatar` nests its parts under it, `/components/avatar-fallback` shows the parent and siblings with the part current and in the rail's viewport and does not scroll the page (Review Focus 1); previous/next across every job: from the first component of each job there is no previous link and the last has no next link, and following Next from a parent lands on its first part; the breadcrumb on a part links its parent; rail search finds `AvatarFallback` on a detail page; **the live preview on a detail page follows the saved brand** (choose Grove with the nav appearance control, then the computed `--primary` of a `[data-slot="button"]` inside the page's preview differs from before and survives a reload); no console errors or failed requests while walking five detail pages; keyboard: Tab from the rail search reaches the first section button.
- [ ] **Step 3: Run** the updated and new specs, then the full suite after `pnpm --filter @revido-kit/site build` (so the 3188 specs read a fresh export). Expected: PASS; name any pre-existing failure.
- [ ] **Step 4: Visual review.** Screenshots of the rail on the index, on `/components/avatar`, on `/components/avatar-fallback` and in the phone sheet, light and dark and under Grove, into the scratchpad; check against the design decisions above (count badges legible, indented parts clearly children, no clipping, no horizontal scroll). Fix what the screenshots show.
- [ ] **Step 5: Commit** `test(site): e2e for the job-grouped rail, nested parts and neighbours`.

### Task 5: Pull request

- [ ] **Step 1:** Add a short "Phase 2 decisions" note to the components spec (the bullets above), push, and open a PR into `staging` titled `feat(site): components rail, breadcrumbs and neighbours by job`, whose body says what changed, how it was verified and that it is site-only and not deployed, ending with the session's attribution line.
- [ ] **Step 2:** Bind the PR with the app's PR tools, wait for green CI, report; do not merge or deploy without the product owner's instruction.

---

## Not in this plan

- A search results page or ranking change that puts primaries above same-rank parts (a deferred minor from phase 1).
- Rail section collapse state persistence across visits.
