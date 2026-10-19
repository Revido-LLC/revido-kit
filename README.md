# Revido Kit

Tokens, themes and React Aria components for the Revido ERP and the client
apps Revido builds: cobalt on warm grays, Inter, an 11px text floor, WCAG 2.2
AA in light and dark. The live reference is the team-only hub at `/design`;
agents read `src/generated/llms.txt` and `src/generated/docs/<component>.md`.

> Published privately to **GitHub Packages** as `@revido-llc/kit`. Inside this
> monorepo `apps/web` and `apps/mcp-api` consume the same **exact pinned registry
> version**, just like client apps. Every change is verified as a packed tarball in a fresh Next.js and Vite app
> (`pnpm --filter @revido-llc/kit smoke`, CI job `kit-package`).

## Install

The package is private to the Revido-LLC GitHub org. Point the scope at
GitHub Packages in the app's `.npmrc`:

```ini
@revido-llc:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

- **Locally:** `NODE_AUTH_TOKEN` = a GitHub **classic** personal access token
  with `read:packages` (GitHub Packages doesn't accept fine-grained tokens).
- **GitHub Actions in another repo:** `permissions: packages: read` and
  `NODE_AUTH_TOKEN: ${{ secrets.GITHUB_TOKEN }}` — and grant that repo access
  once under the package's *Package settings → Manage Actions access*.
- **Hosted builds (Railway, Vercel…):** a machine user's classic token in
  `NODE_AUTH_TOKEN`.

```bash
pnpm add -E @revido-llc/kit@0.1.1
pnpm add lucide-react motion
pnpm add -D tailwindcss @tailwindcss/postcss   # or @tailwindcss/vite
```

Peers: React 19, `lucide-react`, `motion`, Tailwind CSS v4 (and Next.js 16 for
the `/next` entries). Don't install `react-aria-components` separately — the
Kit pins it; a second copy breaks overlay triggers.

## Registry pins and local development

After a version is published, run `pnpm kit:pin <x.y.z>` at the repository root.
It updates both consumers, installs, verifies the GitHub Packages tarball and
matching lockfile pins, then regenerates the MCP gateway's Kit catalog
(`kit:sync`). Commit the regenerated `apps/mcp-api/src/mcp/kit/*.generated.ts`
files with the pins. `pnpm kit:pin <x.y.z> --dry-run` previews without
changing files or installing. Do not run a real pin before that version exists.
The production guard rejects ranges, workspace links and mismatched pins.

For live Kit edits, run `pnpm kit:dev`; this temporarily switches both consumers
to `workspace:*`. Next.js enables source transpilation only in this mode.
`pnpm kit:dev --off` restores the exact saved registry pins and lockfile, then
installs with `--frozen-lockfile`. It preserves unrelated manifest edits and
refuses to overwrite a lockfile changed by another dependency operation.
Do not commit development mode. Both commands support `--dry-run`.

Before local installs, source `. ./scripts/kit-install-auth.sh`. It preserves
an injected `NODE_AUTH_TOKEN`, otherwise silently exports the owner's
`gh auth token`. Devbox, setup and `/doctor` use this helper. If neither works,
it reports the required `read:packages` access without printing credentials.
Railway's portal service needs `NODE_AUTH_TOKEN` in its build variables;
mcp-api passes the variable as an install-stage Docker ARG (or BuildKit secret),
writes a temporary `.npmrc`, and removes it in the same RUN. The final image
contains no auth ARG, ENV or `.npmrc`.

Staging publishes unpublished Kit versions with tag `next` after Changesets
has prepared the version. Pending changesets and already-published versions
skip publication. Main promotes `latest` to the exact version the ERP pins;
it never rebuilds the package.

The `/design` hub and MCP resolve their data from the installed package:
`/examples`, `/registry.json`, `/docs.json`, `/r.json`, `/manifest.json`,
`/tokens.json`, `/llms.txt`, and `/docs/<component>.md`. The ERP drawer fixture
uses `/examples/record-drawer`. Server tools use
`/editor/codec`, `/compose/validate-spec`, `/compose/adapters` and
`/agent/validate-command` without loading React UI.

## Setup

**1. CSS** — once, in your global stylesheet:

```css
@import "tailwindcss";
@import "@revido-llc/kit/css";             /* tokens (light + .dark), theme, plugins, class scanning */
@import "@revido-llc/kit/css/fonts.css";   /* only outside Next.js — see Fonts */
```

`@revido-llc/kit/css` brings the React Aria Tailwind variants, the animation
utilities and `@source` for the Kit's own files — nothing else to configure.
Dark mode: put `class="dark"` on `<html>`.

**2. Provider** — wrap the app once so links and `href` buttons use your router:

```tsx
// Next.js (App Router)
import { NextKitProvider } from "@revido-llc/kit/next";
<NextKitProvider>{children}</NextKitProvider>

// Anything else
import { KitProvider } from "@revido-llc/kit";
<KitProvider navigate={(href) => router.push(href)} locale="nl-NL">{children}</KitProvider>
```

The provider also sets up motion: `LazyMotion` (features load after the first
paint) and `MotionConfig reducedMotion="user"`. Sheet, Peek, Calendar and
Disclosure animate with motion's `m` components, which don't move without
`LazyMotion`. If your app already wraps the tree in its own `LazyMotion` (the
ERP does), pass `motion={false}`. Animate your own elements with `m.div` so they
share the lazily loaded features.

Next.js doesn't need `transpilePackages` for the published package (the smoke
test builds without it). Server components can import pure components (Badge,
Card, `cn`…) from the root; interactive ones are client components already.

## Page frame

Build every screen from the `Page` family so titles, actions, toolbars and spacing sit in the same place:

```tsx
// app shell, once
<PageProvider>
  <PageBar crumbs={crumbsFromRoute} leading={<SidebarTrigger />} trailing={<AppControls />} />
  <PageContent><Page fill>{children}</Page></PageContent>
</PageProvider>

// a list page
<Page>
  <PageHeader title="Deals" count={deals.length}><Button size="sm"><Plus /> New deal</Button></PageHeader>
  <ViewToolbar aria-label="Deal filters" display={<SegmentedControl aria-label="Deal view" size="sm" hideLabelsBelow="sm" … />}>
    <SearchField aria-label="Search deals" … /><FilterButton … /><FilterChips … />
  </ViewToolbar>
  <PageSummary items={[{ value: "€48,000", label: "pipeline" }]} />
  …
</Page>
```

The bar's title is the page's only `h1`; record pages pass the record name as `title` (and `ancestors`
with real names when the route has ids). Without a `PageProvider`, `PageHeader` renders a classic header.

## Lint

Install the optional ESLint peers in your app:

```bash
pnpm add -D eslint eslint-plugin-better-tailwindcss
```

```js
// eslint.config.mjs
import { kitEslint } from "@revido-llc/kit/eslint";
export default [...kitEslint({ tailwindEntry: "src/app/globals.css", allowRawScales: ["src/charts/**"] })];
```

The rules are the same ones the Revido ERP runs. Messages are written as fix
instructions for people and coding agents; `eslint --fix` applies the safe
rewrites.

## For coding agents

Start with `@revido-llc/kit/llms.txt` and `@revido-llc/kit/docs/<component>.md`
(resolved through the installed package), or the matching component Markdown at `/design`.
When the Revido MCP gateway is connected, use `search_kit`,
`get_kit_component`, `get_kit_tokens`, and `validate_kit_snippet` to look up
components and tokens and check UI snippets. Run `validate_kit_snippet` (or the
Kit ESLint preset) before finishing, and fix every issue.

## Compose pages from a manifest

`@revido-llc/kit/compose` is optional. The core entry never imports it; ordinary
specs load neither the agent runtime nor TipTap. To render editor specs, install
the Kit's optional editor peers and register `editorComponentMap` from
`@revido-llc/kit/compose/editor`. Its fixed lazy entries load the editor engine
only when an editor node renders; ordinary `/compose` consumers do not need those peers.
Apps can extend the manifest
and pass an explicit `components` map to register their own React components.
The map replaces the defaults; import `componentMap` from `/compose` and pass
`components={{ ...componentMap, MyComponent }}` to explicitly extend them.
For editor specs, use `components={{ ...componentMap, ...editorComponentMap }}`.

```tsx
import { manifest } from "@revido-llc/kit/manifest";
import { KitRenderer, validateSpec } from "@revido-llc/kit/compose";

const spec = {
  kitVersion: manifest.kitVersion, schemaVersion: 1 as const, root: "badge",
  elements: { badge: { type: "Badge", props: { tone: "success", children: { $data: "record.label" } } } },
};
const validation = validateSpec(manifest, spec);
// Unresolved bindings are checked again against the prop schema when rendered.
<KitRenderer spec={spec} data={{ record: { label: "Ready" } }} />;
```

Specs are flat graphs of registered components. `children` contains element ids;
`slots` maps declared names to an id or list of ids. Literal values and read-only
`{ $data: "record.name" }` / `{ $state: "drawer.open" }` bindings are portable.
Paths allow dot notation and numeric array indices, with no expressions or
prototype traversal. Missing data and invalid nodes show a visible placeholder;
valid siblings can render while a partial spec arrives. Invalid versions return
an upgrade error. `validateSpec(manifest, spec, { limits })` bounds elements, depth
and serialized bytes; `{ resolved: true }` validates already-resolved data strictly.

An element's `on` maps a declared event to `{ action, args, target, actor?,
baseVersion? }`. `onAction(command)` receives a Step 2 command, including unique
id/idempotency key and Kit/schema versions. The app authorizes and persists it.
When using `AgentBridge`, wire `onAction={kit.agent.run}` (or the nearest bridge's
`run`) and register the target with the optional agent adapters. The policy then
applies, including proposal defaults and the destructive-action approval floor.
The renderer alone performs no writes and installs no agent runtime.

```ts
import { composePage } from "@revido-llc/kit/compose";

const result = await composePage({
  manifest, candidates: manifest.components.flatMap((component) => component.candidates),
  prompt: "A summary of these records",
  decide: (question) => question.options[0]!.id, // rules, a person or an app-owned model adapter
  limits: { maxElements: 100, maxDepth: 16, maxDecisions: 12, timeoutMs: 5_000 },
  signal: abortController.signal,
});
```

`decide` receives `stage`, `prompt`, a detached valid `spec`, an abort `signal`, and
`options` with exact ids/labels/candidate trees. Return one offered id. The stages
are root → sections → elements → props → layout; `$finish` ends additions, `$keep`
keeps props/layout, and `$reverse` is offered only for a valid alternate order.
Candidates supply all copy and data; the prompt is decision context, never a
source of invented values. Candidate trees can also contain named slots and event
envelopes. The returned `stopReason` is `complete`, `invalid_id`, `timeout`, `error`,
`aborted`, `limit`, `no_candidates` or `invalid_candidate`; failures retain the
last valid partial spec, including an empty graph before a root was selected.

To use Jev through json-render, implement **the adapter in the consuming app**:
convert `question.options` into its evaluator/composer's choices, pass the prompt
and signal to that app-owned integration, and return the selected option id.
Map an evaluator's returned choice back to the original id rather than returning
generated JSX or copy. The Kit does not depend on Jev, json-render or A2UI, makes
no model calls and makes no network requests. `fromJsonRenderSpec`,
`toJsonRenderSpec` and `fromA2UI` only convert JSON shapes, retaining versions,
bindings, slots and events; use `validateSpec` after converting external input.
The Revido hub's Spec playground and Compose demos use scripted decisions;
ERP product screens do not use composition.

## Fonts

| Family | Used for | Where it comes from |
|---|---|---|
| **Inter 4.1** (variable 100–900 + italic) | All UI text | Shipped in `@revido-llc/kit/fonts` (upstream rsms/inter, SIL OFL 1.1) |
| **System monospace** | Code blocks only | SF Mono / Menlo / Consolas — nothing to load |

The Revido look uses two Inter features, `cv11` (single-storey a) and `ss01`
(open digits), switched on by `base.css` via `--font-features`. Google Fonts
and Fontsource builds of Inter **drop** these — use the files in the Kit.

**Next.js** — load through next/font (preload + size-adjusted fallback):

```tsx
// app/layout.tsx
import { revidoFont } from "@revido-llc/kit/next/font";

export default function RootLayout({ children }) {
  return <html className={revidoFont.variable}>…</html>;
}
```

Skip `fonts.css` on Next.js. `revidoFont` lives in its own entry on purpose:
`@revido-llc/kit/next` is a `"use client"` module, and re-exported from there a
server layout would get a client reference with no `.variable`.

**Vite, Remix, Astro, …** — `@import "@revido-llc/kit/css/fonts.css"` registers
`"Inter Variable"` with `@font-face`; the bundler copies the woff2 files.

**A client's own typeface** — load it your usual way, then theme the Kit:

```ts
import { createTheme } from "@revido-llc/kit/tokens";

createTheme({
  name: "acme",
  font: { sans: '"Geist", system-ui, sans-serif', features: "normal" },
});
```

`features: "normal"` turns off Inter's cv11/ss01 for fonts that don't have them.

## Theming

Each build chooses main colors for `brand`, `gray`, `error`, `warning`, `success`,
and `info`. Override only the colors it needs:

```ts
createTheme({ name: "acme", colors: { brand: "#16A34A" } });
```

A color can be a hex string or `{ l, c, h }` OKLCH channels. The Kit generates
a 12-step scale for each color (20 steps for gray), emitted as CSS variables
such as `--brand-500` and Tailwind utilities such as `bg-brand-500`. Semantic
tokens reference scale steps separately for light and dark mode. Components
must use semantic tokens; raw scale steps are reserved for charts and
illustrations. Tests enforce the WCAG AA contrast matrix for any brand.

## Utilities

`@revido-llc/kit/css` adds two Tailwind classes:

| Class | Use for |
|---|---|
| `scrollbar-subtle` | Thin, token-coloured scrollbar on large scroll areas (boards, columns, long panels). |
| `scroll-fade-x` | Fades the edge of a horizontally scrolling row (tab bars, chip rows) where more content is hidden; no fade when it fits. Pair it with a hidden scrollbar. Pure CSS (scroll-driven animation); browsers without scroll timelines show no fade. |

## Developing the Kit

See [CONTRIBUTING.md](./CONTRIBUTING.md). `pnpm --filter @revido-llc/kit dev`
regenerates token CSS on save; `build` regenerates tokens and docs;
`build:package` builds `dist/` (what `pnpm pack` ships) and `smoke` proves the
packed tarball in fresh Next.js and Vite apps.
