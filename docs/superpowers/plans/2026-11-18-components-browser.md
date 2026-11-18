# Components Browser Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild `kit.revido.co/components` as an Untitled UI-style browser: a persistent left sidebar built from the Kit's `Sidebar`, an overview of live-preview cards, and detail pages with Preview | Code tabs.

**Architecture:** A shared `app/components/layout.tsx` renders the sidebar (client component fed a slim registry list) beside the page. The overview and detail pages are server components over `@revido-llc/kit/registry.json`; previews are client components that load `@revido-llc/kit/examples/<slug>` through the existing `loadPreview`. Pure grouping/neighbour logic lives in one tested module.

**Tech Stack:** Next 16 static export, React 19, `@revido-llc/kit` 0.10.2 (`SidebarProvider`, `Sidebar`, `SidebarSection`, `SidebarItem`, `SidebarTrigger`, `SearchField`, `Tabs`/`TabList`/`Tab`/`TabPanel`, `Breadcrumbs`, `Badge`, `Card`, `Link`, `Button`), vitest (plain `*.test.ts`, no DOM), Playwright e2e.

**Spec:** `docs/superpowers/specs/2026-11-18-components-browser-design.md`

## Global Constraints

- Site only (`site/`); no Kit, registry or builder changes. Static export: no server runtime, no new dependencies.
- UI is built from Kit components only; the existing `site/src/features/kit-compliance.test.ts` must keep passing (no raw `<button|a|input|textarea|select|table|dialog|details>`, no hex or colour functions in CSS, no restyling Kit components).
- Spacing with flex/grid `gap`, logical direction utilities, named z-layers (`site/AGENTS.md`).
- Deep links `/components/<slug>` and `/preview/<slug>/<n>` stay valid; unknown slug still 404s.
- Headings and hooks existing e2e rely on stay: h1 = component name; "Consider an alternative", "Keyboard interaction", "Props", `.doc-preview [data-slot="badge"]`, import line text, related-link hrefs, sidebar search labelled "Search components" with empty text "No components found."
- Works from 320px to 1440px and in light and dark. Node 22, pnpm 9.15.
- Playwright e2e starts `next dev --port 3187` and fails if another `next dev` runs in `site/`; run e2e from a clean `git worktree` in that case.

## Review Focus

1. Overlay-type components (Dialog, Sheet, Popover, Toast, Command dialog…) as card thumbnails escaping their card, covering the page, or locking scroll. Expected: contained in the card, page scrolls normally. (Task 3)
2. All ~260 live previews mounting at once on the overview. Expected: only cards near the viewport mount. (Task 3)
3. Deep link to a component inside a collapsed category. Expected: its category opens, the item is current and visible. (Task 2)
4. Sidebar search with no matches, regex characters, or a very long query. Expected: "No components found.", no crash, clearing restores the groups. (Task 2)
5. A component with no live preview (4 of 264) or whose registry example names do not match the live module. Expected: docs and code still render with a clear note, no crash. (Task 4)

---

### Task 1: Browse helpers

**Files:**
- Create: `site/src/features/catalog/browse.ts`
- Test: `site/src/features/catalog/browse.test.ts`

**Interfaces:**
- Produces (used by Tasks 2-4):
  - `interface BrowseComponent extends SearchComponent { status: string; exampleCount: number }` (`SearchComponent` from `./search`)
  - `interface CategoryGroup { category: string; label: string; components: BrowseComponent[] }`
  - `const CATEGORY_ORDER: readonly string[]` = `['actions','forms','data-display','navigation','layout','feedback','overlays']`
  - `categoryLabel(category: string): string`
  - `toBrowseComponents(entries: readonly {slug:string;component:string;category:string;description:string;status:string;examples:readonly unknown[]}[]): BrowseComponent[]`
  - `groupByCategory(components: readonly BrowseComponent[]): CategoryGroup[]`
  - `neighbors(components: readonly BrowseComponent[], slug: string): { prev: BrowseComponent | null; next: BrowseComponent | null; category: string } | null`
  - `exampleLabel(count: number): string`

- [ ] **Step 1: Write failing tests in `browse.test.ts`** using the real registry (`import registry from '@revido-llc/kit/registry.json'`):
  - `categoryLabel('data-display')` is `'Data display'`, `'actions'` is `'Actions'`, `'foo-bar'` is `'Foo bar'`.
  - `groupByCategory(toBrowseComponents(registry.components))` returns the 7 labels in `CATEGORY_ORDER` order with sizes `{actions:8,forms:43,'data-display':80,navigation:35,layout:40,feedback:15,overlays:43}`; each group's components are sorted by `component` case-insensitively; a synthetic component with category `zzz` is appended last; an empty input returns `[]`.
  - `neighbors`: the first component of a group has `prev === null`; the last has `next === null`; a middle one returns the adjacent entries by the group's sorted order; neighbours never cross a category; unknown slug returns `null`.
  - `exampleLabel(0)` is `'No examples'`, `(1)` is `'1 example'`, `(3)` is `'3 examples'`.
- [ ] **Step 2: Run** `pnpm --filter @revido-kit/site exec vitest run src/features/catalog/browse.test.ts`. Expected: FAIL (module not found).
- [ ] **Step 3: Implement the interface above in `browse.ts`.** `toBrowseComponents` maps `examples.length` to `exampleCount`. Sorting must be stable and locale-independent enough for tests (`localeCompare` with `{sensitivity:'base'}`).
- [ ] **Step 4: Run the same command.** Expected: PASS.
- [ ] **Step 5: Commit** `feat(site): group registry components by category for browsing`.

---

### Task 2: Sidebar shell

**Files:**
- Create: `site/src/app/components/layout.tsx`, `site/src/features/catalog/components-sidebar.tsx`
- Modify: `site/src/app/globals.css` (shell styles), `site/e2e/discovery.spec.ts` (search test only if it no longer passes)
- Test: `site/e2e/components-browser.spec.ts`

**Interfaces:**
- Consumes: `toBrowseComponents`, `groupByCategory`, `categoryLabel`, `BrowseComponent` (Task 1); `searchComponents` from `./search`.
- Produces: `ComponentsSidebar({components}: {components: readonly BrowseComponent[]}): JSX.Element` (`'use client'`), and the layout contract: every `/components/*` page renders as `<div className="components-shell">` containing the sidebar and `<div className="components-main">{children}</div>`. The sidebar is `aria-label="Components"` and contains a search field labelled "Search components".

- [ ] **Step 1: Write failing e2e tests** in `components-browser.spec.ts`:
  - `lists every category with its components`: on `/components` the sidebar shows section headers `Actions, Forms, Data display, Navigation, Layout, Feedback, Overlays`; expanding `Actions` shows `Button`.
  - `reveals the current component for a deep link` (Review Focus 3): `/components/calendar` opens the `Forms` section, the `Calendar` item has `aria-current="page"` and is within the viewport; other sections stay collapsed.
  - `search filters and clears` (Review Focus 4): typing `badge` shows an item `Badge` and hides unrelated groups; `zzzzqq` shows `No components found.`; `(*[\\` and a 300-character string show a result or the empty text without console errors; clearing the field restores the sections.
  - `keeps the sidebar while navigating`: click `Button`, URL is `/components/button`, sidebar still present, `Button` current.
  - `phone`: at 375px the sidebar is hidden, a button named `Open components menu` opens it, choosing an item navigates and closes it; at 320, 375 and 414 `document.documentElement.scrollWidth <= innerWidth`.
- [ ] **Step 2: Run** `pnpm --filter @revido-kit/site test:e2e -g "components-browser"`. Expected: FAIL.
- [ ] **Step 3: Implement `ComponentsSidebar`.** Use `SidebarProvider` > `Sidebar` > `SidebarHeader` (SearchField) + `SidebarContent` with one controlled `SidebarSection` per group (`expanded` state seeded with the active category from `usePathname()` and re-opened whenever the pathname changes) and `SidebarItem href isActive` per component; when the query is non-empty render one flat "Results" `SidebarGroup` from `searchComponents` instead; scroll the active item into view (`block:'nearest'`) after navigation. Phone: `SidebarTrigger` named "Open components menu" in a bar visible below `md` only.
- [ ] **Step 4: Implement `layout.tsx`** (server): build `toBrowseComponents(registry.components)` and render the shell. Style `.components-shell` / `.components-main` in `globals.css` with flex and `gap`; the rail is sticky beneath the 76px header (64px at ≤700px) and scrolls independently; main content keeps the existing `.document` width cap.
- [ ] **Step 5: Run** the Step 2 command plus `pnpm --filter @revido-kit/site test` (compliance). Expected: PASS. If `discovery.spec.ts` "searches components" fails because the overview search moved into the sidebar, update that test to use the sidebar search with the same label and empty text.
- [ ] **Step 6: Commit** `feat(site): components pages get a Kit sidebar with search and categories`.

---

### Task 3: Overview with lazy live thumbnails

**Files:**
- Create: `site/src/features/catalog/use-in-view.ts`, `site/src/features/catalog/component-thumbnail.tsx`, `site/src/features/catalog/component-card.tsx`
- Modify: `site/src/app/components/page.tsx`; delete `site/src/features/catalog/component-catalog.tsx` and its now-unused CSS (`.catalog-search`, `.component-grid`, `.component-card*`) if nothing else uses them.
- Test: `site/e2e/components-overview.spec.ts`

**Interfaces:**
- Consumes: `groupByCategory`, `exampleLabel`, `BrowseComponent` (Task 1); `loadPreview(slug)` from `features/examples/load-preview` (returns the example module or `null`; `module.meta.preview?: () => ReactNode`).
- Produces:
  - `useInView<T extends Element>(options?: { rootMargin?: string }): [ref: React.RefCallback<T>, inView: boolean]` — becomes true on first intersection and never reverts.
  - `STATIC_THUMBNAILS: ReadonlySet<string>` in `component-thumbnail.tsx` (starts empty; slugs listed render a neutral placeholder instead of a live preview).
  - `ComponentThumbnail({slug}: {slug: string})` — `<div data-thumbnail="pending|ready|static|failed">`; mounts the preview only once in view, scaled down inside a fixed-height box (CSS transform contains fixed-position descendants), `aria-hidden`, `inert`, non-interactive; never throws.
  - `ComponentCard({component}: {component: BrowseComponent})` — Kit `Card` with the thumbnail, name, and `exampleLabel`, linking to `/components/${slug}`.

- [ ] **Step 1: Write failing e2e tests** in `components-overview.spec.ts`:
  - `renders every category with a card per component`: 7 `h2` sections, 264 links into `/components/`.
  - `mounts thumbnails lazily` (Review Focus 2): right after load `[data-thumbnail="ready"]` count is between 1 and 30 while 264 cards exist; after scrolling to the bottom the ready count is greater but cards stay 264.
  - `thumbnails never take over the page` (Review Focus 1): scroll the whole page in viewport-sized steps; throughout, `getComputedStyle(document.body).overflow` is not `hidden`, no `[role="dialog"]` is visible outside a thumbnail box, and the console has no errors; at 375px `scrollWidth <= innerWidth`.
  - `a card opens its component`: clicking the `Button` card goes to `/components/button`.
- [ ] **Step 2: Run** `pnpm --filter @revido-kit/site test:e2e -g "components-overview"`. Expected: FAIL.
- [ ] **Step 3: Implement `useInView`** with `IntersectionObserver` (default `rootMargin: '200px'`), disconnecting after the first hit.
- [ ] **Step 4: Implement `ComponentThumbnail` and `ComponentCard`** to the interface above; a component with no preview (`loadPreview` null or no `meta.preview`) renders its description in the box with `data-thumbnail="static"`.
- [ ] **Step 5: Rewrite `app/components/page.tsx`**: `h1` "Components", a one-line intro with the total count, then per `groupByCategory` group a `<section aria-labelledby>` with `h2` label, component count, and a responsive grid of `ComponentCard`.
- [ ] **Step 6: Run** the Step 2 command and `pnpm --filter @revido-kit/site test`. Expected: PASS. If an overlay component misbehaves in the scroll test, add its slug to `STATIC_THUMBNAILS` and rerun; list added slugs in the commit message.
- [ ] **Step 7: Commit** `feat(site): components overview with lazy live previews`.

---

### Task 4: Detail pages

**Files:**
- Create: `site/src/features/catalog/component-header.tsx`, `site/src/features/catalog/example-blocks.tsx`
- Modify: `site/src/app/components/[slug]/page.tsx`, `site/src/app/globals.css`
- Test: `site/e2e/components-detail.spec.ts`

**Interfaces:**
- Consumes: `neighbors`, `categoryLabel`, `toBrowseComponents` (Task 1); `loadPreview`; the registry entry's `examples: {name; description?; code}[]`, `status`, `category`.
- Produces:
  - `ComponentHeader({component, prev, next}: {component: BrowseComponent; prev: BrowseComponent | null; next: BrowseComponent | null}): JSX.Element` — Kit `Breadcrumbs` (Components › category label › name), `h1` name, status `Badge`, description, previous/next links named `Previous: <name>` and `Next: <name>` (omitted when null, never crossing categories).
  - `ExampleBlocks({slug, examples}: {slug: string; examples: readonly {name: string; description?: string; code: string}[]}): JSX.Element` (`'use client'`) — one block per example with Kit `Tabs` (`Preview` | `Code`), live render matched to the registry example by `name` from `module.examples`; if no example matches but `module.meta.preview` exists, the first block's Preview shows it; otherwise Preview says "No live preview for this example."; Code tab shows the snippet and a `Copy code` button that writes it to the clipboard and reads `Copied` briefly.

- [ ] **Step 1: Write failing e2e tests** in `components-detail.spec.ts`:
  - `header shows breadcrumb, status and neighbours`: for `button`, breadcrumbs contain `Components` and `Actions`, a status badge, `Previous` absent and `Next:` link href equals the `/components/<slug>` that `neighbors()` returns (import `browse.ts` and the registry in the test).
  - `examples switch between preview and code`: on `/components/button` the first example block shows a live button under `Preview`; selecting `Code` shows text containing `<Button`; arrow keys move between the two tabs.
  - `copy code writes the snippet`: with clipboard permission granted, clicking `Copy code` leaves the clipboard equal to the visible snippet and the button reads `Copied`.
  - `degrades without a preview` (Review Focus 5): pick `registry.components.find(c => !c.hasPreview)`; the page responds 200, shows its `h1`, the Code tab and the documentation headings, and logs no uncaught errors.
  - Existing `component-preview.spec.ts` and `component-reference.spec.ts` pass unchanged.
- [ ] **Step 2: Run** `pnpm --filter @revido-kit/site test:e2e -g "components-detail|component-preview|component-reference"`. Expected: new tests FAIL.
- [ ] **Step 3: Implement `ComponentHeader` and `ExampleBlocks`** to the interfaces above.
- [ ] **Step 4: Rewrite `[slug]/page.tsx`**: header, then the existing `ComponentPreview` hero (keeps `.doc-preview`), then `ExampleBlocks` replacing the old code-only "Examples" section, then the unchanged documentation sections (When to use, Consider an alternative, Import, Keyboard interaction, Props, Related exports, Related components) in a single readable column; remove the `Card` wrapper and "All components" back link (the sidebar replaces it).
- [ ] **Step 5: Run** the Step 2 command and `pnpm --filter @revido-kit/site test`. Expected: PASS.
- [ ] **Step 6: Commit** `feat(site): component pages with preview and code tabs`.

---

### Task 5: Verify, review visually, ship

**Files:** none new (fixes go to the owning task's files); screenshots stay out of the repo.

- [ ] **Step 1: Full checks** in `site/`: `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm build` (342+ pages generate), then the whole e2e suite from a clean worktree of the branch. Expected: all pass.
- [ ] **Step 2: Visual review** with the built export served locally (`python3 -m http.server` in `site/out`): overview and a detail page (Button, Calendar, Dialog) at 1440, 768 and 375 px in light and dark; fix any spacing, overflow or contrast issue in the owning task's files and re-run Step 1.
- [ ] **Step 3: Push and open a PR into `staging`** (`gh pr create`), enable Auto-fix, wait for required `kit-checks`, then merge.
- [ ] **Step 4: Deploy the site only** from merged `staging` (no builder change, so no version lockstep): `cd site && pnpm build && pnpm dlx wrangler@4.157.0 deploy --config wrangler.production.jsonc` with `CLOUDFLARE_ACCOUNT_ID=1d2bc8e0d0a0d8b38bcab4e9d73b3d65`. Record the previous site version first (`wrangler deployments status --name revido-kit-site-production`) for `wrangler rollback`.
- [ ] **Step 4b: Verify live:** `/components` and `/components/button` return 200 with the security headers, the sidebar and cards render in the browser, and `/api/health` still reports generation on.

---

### Task 6: Hand a component to your AI agent (addendum, after Task 4)

**Files:**
- Create: `site/src/features/catalog/agent-prompt.ts`, `site/scripts/build-agent-docs.ts`, `site/src/features/catalog/agent-menu.tsx`
- Modify: `site/package.json` (`prebuild` and `predev` run `build:agent-docs`), `site/.gitignore` (generated Markdown), `site/public/_headers` (+ its test), `site/src/app/docs/page.tsx` (short "Use with AI agents" section), the header placement in `[slug]/page.tsx`
- Test: `agent-prompt.test.ts`, `build-agent-docs.test.ts`, `e2e/components-agent.spec.ts`

**Interfaces:**
- Produces: `buildAgentPrompt(input: {name; slug; description; version; importLine; exampleName?; exampleCode?; baseUrl?}): string`; `agentLinks(input: {slug; name; baseUrl?}): {markdownUrl; claude; chatgpt; cursor}`; `rewriteKitLinks(markdown: string, baseUrl?: string): string`; `AgentMenu({component, example}): JSX.Element`.
- Consumes: Task 1 (`BrowseComponent`), Task 4 (`ComponentHeader` gains an `actions?: ReactNode` slot).

**Review Focus:** URL-encoding of prompts with quotes/newlines/unicode; deep-link URLs stay under 8,000 characters for every component; clipboard denied falls back to a visible, selectable prompt; components with no examples still produce a valid prompt; `.md` opens as text in a browser (content type); every rewritten link in the generated Markdown resolves to a real file.

- [ ] Steps: TDD each builder (RED, GREEN), then the generator, then the menu with its e2e, then `_headers` and docs; verify live after deploy with `curl` on `/llms.txt` and `/components/button.md`.
