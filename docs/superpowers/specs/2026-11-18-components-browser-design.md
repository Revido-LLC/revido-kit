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

## Addendum: hand a component to your AI agent (2026-11-18, requested by the product owner)

**Research** (sources checked 2026-11-18): documentation sites converge on one pattern, a per-page
menu with *Copy page as Markdown*, *View as Markdown*, and *Open in Claude / ChatGPT / Cursor* buttons that
prefill a short prompt pointing at the page's `.md` URL. Cursor documents `https://cursor.com/link/prompt?text=`
and `cursor://anysphere.cursor-deeplink/prompt?text=` (10,000 characters after URL-encoding; the user confirms
before it runs). Claude documents `claude://claude.ai/new?q=` (about 14,000 characters); `https://claude.ai/new?q=`
and `https://chatgpt.com/?q=` are widely used but not officially documented. `llms.txt` is the lightweight index
agents read; `llms-full.txt` is usually too big for a context window.

**Decision (builder's call, delegated by the owner):**
- The Kit already publishes a Markdown page per component (`@revido-llc/kit/docs/<slug>.md`: description,
  when to use, keyboard, props, every example with code, tokens, related) and an `llms.txt` with the Kit-wide
  styling rules. The site serves them at `/components/<slug>.md` and `/llms.txt`, generated at build time with
  links rewritten from the Kit's own `/design/...` paths to `https://kit.revido.co/...`.
- A **Use with AI** menu on every component page: *Copy prompt* (works with any agent: Claude Code, Cursor, Codex,
  Lovable), *Copy page as Markdown*, *View as Markdown*, and *Open in Claude / ChatGPT / Cursor*. Deep links carry a
  short prompt that points at the `.md` URL, so they stay far below every length limit.
- *Copy prompt* is self-contained: task, exact install (`@revido-llc/kit@<version>`), provider and CSS setup,
  the import and a representative example, the Kit's styling rules quoted from `llms.txt`, and the two URLs.
- Not in scope: an MCP server, `llms-full.txt`, per-example prompts.
