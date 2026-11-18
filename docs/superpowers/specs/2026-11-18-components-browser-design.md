# Components browser for kit.revido.co — design (approved)

Date: 2026-11-18. Status: approved by the product owner, ready for planning. Scope: `site/` only.

## Intent and why
`/components` is the page developers judge the Kit by. Today it is a flat grid of 264 text-only
cards with no preview and no navigation, and each component page is a long prose document. The
product owner wants it to feel like Untitled UI's component browser: a persistent left sidebar
built from the Kit itself, browsable by category, with big live previews.

## Goals
- A left sidebar, built from the Kit's own `Sidebar` parts, on every `/components/*` page:
  search on top, 7 collapsible category groups listing all 264 components, active item highlighted.
- An overview where every component is a card with a live preview thumbnail, its name and
  "N examples".
- Detail pages with a breadcrumb, title plus stable/beta badge, description, previous/next within the
  category, and each example as a block with Preview | Code tabs over a large canvas, followed by when
  to use, props, keyboard and related components.
- The site stays built with the Kit (the existing compliance tests keep passing), works at phone
  width (sidebar becomes a slide-over), and in light and dark.

## Non-goals
- No new Kit components, registry fields or data; everything comes from `@revido-llc/kit/registry.json`
  and the existing example modules (260 of 264 components already have live previews, all have examples).
- No generated screenshots, no build-time image step.
- No changes to `/examples`, `/build`, `/docs`, or the studio.

## Anti-goals
- A page that loads 260 live previews at once and janks.
- Hand-rolled navigation or raw HTML controls instead of Kit components.
- Breaking existing deep links (`/components/<slug>` stay valid) or the preview routes
  (`/preview/<slug>/<n>`) that e2e tests use.

## Approaches
1. **Live thumbnails, rendered lazily (chosen).** Each card renders the real preview only when
   scrolled into view, scaled down and non-interactive. On-brand, no build step. Cost: some JavaScript,
   bounded by lazy rendering.
2. Generated screenshots. Static and light, but a Playwright step at build time and 260 images to keep
   in sync with every Kit release.
3. Text-only cards with counts. Cheapest, but it misses the point of the redesign.

## Design
- **Shell:** `site/src/app/components/layout.tsx` wraps all `/components/*` routes in the Kit's
  `SidebarProvider` + `Sidebar` (search field, one `SidebarGroup` per registry category, one
  `SidebarItem` per component linking to `/components/<slug>`). Search reuses `searchComponents`. The
  active item follows the pathname and is scrolled into view. On narrow screens the sidebar is a
  slide-over opened from a menu button.
- **Overview (`/components`):** heading and one-line intro, then each category as a section of cards:
  lazy live thumbnail, name, "N examples". Cards link to the detail page.
- **Detail (`/components/[slug]`):** breadcrumb, title and status badge, description, prev/next arrows
  within the category, then per example a Preview | Code tabbed block (Kit `Tabs`), then the existing
  documentation sections restyled to the new layout.
- **Data:** a small `site/src/features/catalog/` helper groups the registry by category (stable
  ordering), finds prev/next, and counts examples; unit tested.

## Constraints
- Next.js static export; no server code. Kit components only for UI (compliance tests enforce it),
  colours from Kit tokens, logical direction utilities, Kit spacing rules from `site/AGENTS.md`.
- Existing e2e tests for components, preview and navigation keep passing, or are updated with the
  behaviour they intentionally change.
- Deploy is the manual `wrangler deploy` of `site/` after CI, as for the last release.

## Left to the builder
Exact card sizing and thumbnail scale, the lazy-render mechanism (IntersectionObserver), collapse
defaults, and how the Code tab sources its snippet from the registry's `examples[].code`.
