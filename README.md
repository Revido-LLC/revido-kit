# Revido Kit

Accessible React components, design tokens, and light and dark themes.
Revido Kit is available on the [public npm registry](https://www.npmjs.com/package/@revido/kit) under the MIT license.
Browse every component, live example and the quickstart at [kit.revido.co](https://kit.revido.co). Built by [Revido](https://revido.co).

## Install

Existing projects can still use the versions they pinned under `@revido-llc/kit`. To move to the new scope, update your dependency, imports, and stylesheet paths together.

All four package managers install the current public release from npm without registry credentials, and pin that exact version.

| Package manager | Install command |
| --- | --- |
| npm | `npm install --save-exact @revido/kit` |
| pnpm | `pnpm add --save-exact @revido/kit` |
| Yarn | `yarn add --exact @revido/kit lucide-react motion` |
| Bun | `bun add --exact @revido/kit` |

For a working Next.js project, use the [public starter template](https://github.com/Revido-LLC/revido-kit-starter-public).
It includes a projects table, an edit drawer, and a repo-local guide for coding agents.
The [quickstart](https://kit.revido.co/docs) covers CSS, fonts, and providers for existing apps.

Peers are React 19, `lucide-react`, `motion` 14.14.0 or later and Tailwind CSS v4. Next.js is optional
and needed only for `/next`. TipTap is optional: `/editor` needs it, and so do `/examples`
and the `/examples/*` paths that show the editor or a component built on it (Editor,
Conversation, Message, ModelPicker, PageHeader, PropertyEditor, the RecordDrawer family
and their parts).
`/map` shows Google Maps and needs no extra package, only a key; see [Maps](#maps).
Apps that preview PDFs should also install pdf.js; see [PDF previews](#pdf-previews).
The Kit pins React Aria; do not install a second copy.

## Develop and release

Use Node 22 and pnpm 9.15. Run `pnpm install`, `pnpm build`, `pnpm typecheck`,
and `pnpm test`. Start the standalone Vite playground with `pnpm playground`.
`pnpm smoke` builds and tests fresh npm/Vite and pnpm/Next consumers of the packed
artifact. See [releases, local development and consumer upgrades](docs/releases.md)
for changesets, staged publication, dist-tag promotion, and consumer checks.

Coding agents can read `dist/generated/llms.txt` and `dist/generated/docs/<component>.md`
inside the installed package. The Markdown includes component APIs and examples.
Those same resources are available through package subpaths:
`/examples`, `/registry.json`, `/docs.json`, `/r.json`, `/manifest.json`,
`/tokens.json`, `/llms.txt`, and `/docs/<component>.md`. The ERP drawer fixture
uses `/examples/record-drawer`. Server tools use
`/editor/codec`, `/compose/validate-spec`, `/compose/adapters`, `/phone`, `/address` and
`/agent/validate-command` without loading React UI.

## Setup

`npx @revido/kit init` does the steps below in one go: the stylesheet, the [lint rules](#lint), the provider
and a script for [`revido check`](#check). In an app without the Kit it first adds the package, with the app's own
package manager. It shows every change before it writes, leaves what is there alone, and tells you what to do by hand when a file is too unusual to change. Run it again after an update. Without a terminal, for an agent or in CI, add `--yes`: there is nobody to confirm the changes.

**1. CSS** — once, in your global stylesheet:

```css
@import "tailwindcss";
@import "@revido/kit/css";             /* tokens (light + .dark), theme, plugins, class scanning */
@import "@revido/kit/css/fonts.css";   /* only outside Next.js — see Fonts */
```

`@revido/kit/css` brings the React Aria Tailwind variants, the animation
utilities and `@source` for the Kit's own files — nothing else to configure.
Dark mode: put `class="dark"` on `<html>`.

**2. Provider** — wrap the app once so links and `href` buttons use your router:

```tsx
// Next.js (App Router)
import { NextKitProvider } from "@revido/kit/next";
<NextKitProvider>{children}</NextKitProvider>

// Anything else
import { KitProvider } from "@revido/kit";
<KitProvider navigate={(href) => router.push(href)} locale="nl-NL">{children}</KitProvider>
```

`locale` controls React Aria translations and date/number formatting. Translate
Kit-owned copy separately with `messages`; use existing `label`, `emptyState`,
`cancelLabel`, and similar props for app-owned labels and content:

```tsx
import { KitProvider, type KitMessages } from "@revido/kit";

const messages = {
  "Display options": "Weergaveopties",
  "{label}, customised": "{label}, aangepast",
  "Select row {row}": "Rij {row} selecteren",
  "Retry": "Opnieuw proberen",
} satisfies KitMessages;

<KitProvider locale="nl-NL" messages={messages}>{children}</KitProvider>;
```

`NextKitProvider` accepts the same `messages` prop. Missing keys keep English
defaults. Nested `KitProvider messages={...} motion={false}` merges overrides for a subtree.
Message values are strings with `{name}` placeholders or functions for plural
rules. See [LOCALIZATION.md](./LOCALIZATION.md) for every component/key and the
existing override props, also shipped as `@revido/kit/docs/localization.md`.

The provider also sets up motion: `LazyMotion` (features load after the first
paint) and `MotionConfig reducedMotion="user"`. Sheet, Peek, Calendar and
Disclosure animate with motion's `m` components, which don't move without
`LazyMotion`. If your app already wraps the tree in its own `LazyMotion` (the
ERP does), pass `motion={false}`. Animate interaction-mounted elements with
`m.div` so they share the lazily loaded features. Server-rendered content uses
`<Reveal>` or `animate-enter` for an entrance; its CSS ends visibly without
hydration and shows content immediately under reduced motion.

Next.js doesn't need `transpilePackages` for the published package (the smoke
test builds without it). Server components can import pure components (Badge,
Card, `cn`…) from the root; interactive ones are client components already.

### Next.js Cache Components

New Next.js apps have `cacheComponents: true`. `next build` then stops with "unstable value
`Date.now()`" or "`new Date()`" on a page that shows a Calendar, RangeCalendar, DatePicker,
DateRangePicker, TimeField or WeeklyHoursEditor: React Aria reads the current date while it renders, also when
you pass a value. Wrap the component in `<Suspense>`, with a fallback of the same size so
nothing moves when it appears:

```tsx
import { Suspense } from "react";
import { DatePicker, Skeleton } from "@revido/kit";

<Suspense fallback={<Skeleton className="h-14" />}>
  <DatePicker label="Due date" />
</Suspense>
```

`h-14` fits a labelled field, `h-82 w-64` a one-month Calendar. `Message`, `MessageGroup`,
`Timeline` and `groupChatMessages` compare their dates with the current time: wrap them the same
way, or pass `now`. `WorkSteps` and the activity in `RecordCommentStream` read the time too and take
no `now`, so wrap those.

## PDF previews

`FilePreview` and `FilePreviewDialog` show PDFs in the browser's own viewer. For the Kit's full viewer (clean
fit-to-width pages, zoom, a page limit, the same on every browser and on phones) the app supplies pdf.js. The Kit does
not install it, because it is large and only apps that preview PDFs need it.

Install pdf.js in the app:

```bash
npm install pdfjs-dist
```

Add this file, with the import of the worker exactly as written:

```ts
// pdf-loader.ts
"use client";

import { setPdfLoader } from "@revido/kit";

setPdfLoader(async () => {
  const [pdfjs, worker] = await Promise.all([
    import("pdfjs-dist"),
    // @ts-expect-error pdf.js ships this file without types
    import("pdfjs-dist/build/pdf.worker.min.mjs"),
  ]);
  return { pdfjs, worker };
});
```

Import it once from a client module that runs before a preview opens: the component that shows previews, or the
client component that holds your providers. In Next.js that module needs `"use client"`; importing the file from a
server component only does nothing for the browser.

```tsx
"use client";

import "./pdf-loader";
```

pdf.js is downloaded when the first PDF is shown, not before. The loader can be set before or after a preview opens, and
more than once: an open preview switches to the full viewer, and one that already renders pages is left alone.

Without a loader, a PDF opens in the browser's own viewer, in a frame named after the file, with a link that opens it
in a new tab. Differences from the full viewer:

- `maxPages` and the Kit's zoom buttons do not apply; the browser's own controls do.
- **Phones.** Where the browser has no PDF viewer (`navigator.pdfViewerEnabled` is not `true`, as on most Android
  phones) the `fallback` is shown, which in `FilePreviewDialog` is the download button. Safari on iPhone and iPad is
  known to show only the first page of a framed PDF; the new-tab link shows them all. Set the loader if your users open
  PDFs on phones.
- **Content-Security-Policy.** The frame loads a `blob:` URL, so a page with a policy needs
  `frame-src 'self' blob:` (or `blob:` in `child-src` or `default-src` when there is no `frame-src`). If the policy
  blocks the frame, the `fallback` is shown instead. Chromium shows the PDF even with `object-src 'none'`; Safari may
  apply the page's `object-src` to it, so test Safari if you use one. The full viewer uses no frame and needs neither.
- **Keyboard.** Keys pressed inside the browser's viewer belong to it, so Escape closes a dialog only when the focus is
  outside the frame.

The Kit always passes the file's bytes (`blob`) to the browser as `application/pdf`, so a file that is really a web page
cannot run in your app. `src` is never opened for a PDF: without `blob`, the `fallback` is shown.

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

## Check

`npx @revido/kit check` shows how far an app uses the Kit, and where it does not:

```text
Revido Kit 0.40.0 check

Score 96 of 100: 412 elements in 58 files, 19 findings.

                     Found  Baseline    New
Kit components           4         4      0
Restyled components     12        11      1
Spacing                  3         3      0

Restyled components. Use the prop the message names; className is for placement only.
  src/billing/plan.tsx:31:15  restyle  …
```

The score is the share of elements without a finding. The check runs the Kit's [lint rules](#lint) through the
app's own ESLint (9 or 10), so your ignores, options and `eslint-disable` comments count. Tests and stories are left out.

An app that already has findings starts with a baseline, and gets better from there:

1. `npx @revido/kit check --save` writes today's findings to `kit-baseline.json`. Commit it.
2. From then on only findings above the baseline fail the check, per file and per rule.
3. After fixing or deleting some, run `--save` again. The baseline can only get smaller, except for a rule that came with a newer Kit or got stricter in it:
   its findings are listed but do not fail the check until the next `--save` takes them in.

`npx @revido/kit init` puts it in front of your `build` script, so an app with a new finding is not built, by people, by agents or
in a deploy. ESLint and its plugins have to be installed where you build, as TypeScript is. By hand:

```json
"build": "revido check && next build"
```

An exception needs its reason. `{/* eslint-disable-next-line revido-kit/no-own-part -- the client sends this date as text */}` is fine;
the same comment without the words after `--` is a finding of its own.

`npx @revido/kit check src/billing` checks one folder or file, `--all` lists every finding and `--json` prints the result as data.

### Upgrade

After an update of the Kit, `npx @revido/kit upgrade` does the work that has one answer. It rewrites old import paths, and
repairs what the [lint rules](#lint) find and can repair without a choice: a size on a Lucide icon becomes `Icon`, a class
with an equal prop becomes that prop, an icon button gets the words of its tooltip as its name, and `w-[320px]` becomes
`w-80`, the same size at the usual root of 16px. It needs a clean git tree (`--force` skips that), `--dry-run` only shows what
it would do, and it respects the rules and lines your app turned off. What needs words or a decision is counted, and
`check --all` lists it.

In 0.46.0 wrong use became an error. To take an app there: run `upgrade`, fix what your type check then reports, and fix what is left of the
lint findings or accept today's with `revido check --save` (and, when your CI runs ESLint itself, `eslint --suppress-rule`, which
`upgrade` prints for you). New ones stop the build from then on.

Read the changes before you commit them. Three kinds can be seen: an `Icon` has the line weight of the Kit, a little thinner
than Lucide's own; text in `text-primary` gets the text shade of that color, which is easier to read; and a `Button` with
`target="_blank"` or `download` really opens a new tab or downloads.

## Lint

`npx @revido/kit init` sets this up. By hand: install the optional ESLint peers in your app. The preset works on ESLint 9 and 10:

```bash
pnpm add -D eslint eslint-plugin-better-tailwindcss
```

```js
// eslint.config.mjs
import { kitEslint } from "@revido/kit/eslint";
export default [...kitEslint({ tailwindEntry: "src/app/globals.css", allowRawScales: ["src/charts/**"] })];
```

The preset also sets two rules of ESLint itself, `no-restricted-imports` and `no-restricted-syntax`. ESLint keeps
only the last list of a rule, so if your config has its own, put the Kit's preset above it to keep yours, or add
yours to a list that has both.

The rules are the same ones the Revido ERP runs. Messages are written as fix
instructions for people and coding agents; `eslint --fix` applies the safe
rewrites.

`revido-kit/no-kit-restyle` reports `className` classes that override what a Kit
component owns (colour, type, spacing, size, shape) and names the prop to use.
Options:

- `restyle`: `"error"` (default), `"warn"` or `"off"`.
- `strictRestyle`: components that always error (`revido-kit/no-kit-restyle-strict`),
  even when `restyle` is `"off"`. When you add a component here, rename its disable
  comments to `revido-kit/no-kit-restyle-strict`.
- `margins`: `"error"` (default), `"warn"` or `"off"` for `revido-kit/no-margin`, below.
- `cutOffButtons`: `"error"` (default), `"warn"` or `"off"` for `revido-kit/no-cut-off-button`: a `Button` is one
  line high, so one that holds a column, a line break or blocks under each other needs `height="content"`.
- `ownParts`: `"error"` (default), `"warn"` or `"off"` for `revido-kit/no-own-part`, below.
- `allowOwnParts`: parts this app may write itself: `"heading"`, `"date"`, `"status"`, `"confirm"`, `"person"`, `"icon-size"`.
- `misuse`: `"error"` (default), `"warn"` or `"off"` for `revido-kit/no-misuse`, below.
- `kitImportSources`: extra import paths (re-export shims) whose components count as
  Kit components; an entry ending in `*` is a prefix match.

Titles of dialogs, sheets and alert dialogs start at the same edge in every app, so
`no-kit-restyle` also reports `text-center`, `justify-center` and the like on their
header, title and description.

`revido-kit/no-margin` reports margins as spacing, on every element: `m-*`, `mt-*`,
`-mx-*`, `space-x-*`, `space-y-*` and margins in an inline `style`. Space siblings with
the parent's `gap-*`, then use padding on the container that owns the inset. Zero values
such as `m-0` are fine. When only a margin can do it, say why on the same line or the
line above:

```tsx
{/* spacing-exception: the table runs to the edge of its padded page */}
<div className="-mx-4">
```

`revido-kit/no-own-part` reports the small things every app writes again, each a little different on every screen,
and names the part of the Kit for it:

| Written by hand | Use |
| --- | --- |
| A heading with its own size: `<h2 className="text-lg font-semibold">` | `SectionHeading`, with a count, a line of text and actions |
| `toLocaleDateString()`, `Intl.DateTimeFormat`, `format()` of date-fns in a screen | `<DateText value={…} />`, or `formatDate()` for a string: "30 Dec 2026", and "2 hours ago" within the last week |
| A tone picked from a status: `<Badge tone={status === "paid" ? "success" : "neutral"}>` | One `defineStatuses({ … })` with the words and colors, shown with `<Status of={…} value={…} />` |
| `window.confirm()`, `alert()`, `prompt()` | `const confirm = useConfirm()`, then `if (await confirm({ title: "Delete the task?", danger: true }))`; `toast` to tell something |
| An `Avatar` with the same name beside it | `<PersonName name={…} src={…} />` |
| A size on a Lucide icon: `<Check className="size-4" />` | `<Icon as={Check} size="md" />`: xs 12, sm 14, md 16, lg 20, xl 24px |

`revido-kit/no-misuse` reports a Kit part that is there but cannot do its work. Most of this is in the types too, so
[TypeScript already refuses it](#types). It says so only when the code shows it for
sure: an element with `{...props}`, or a part of your own around it, is left alone.

| Found | What it needs |
| --- | --- |
| A field, a group of choices, an icon button or a dialog without a name | `label`, `aria-label` or a title inside. A placeholder and a tooltip are no names |
| `DataTable`, `DataGrid` or `ListView` without an empty state | `emptyState`, or `renderEmptyState` on `ListView`: say what belongs there and how to add it |
| `value`, `isSelected`, `selectedKey`, `isOpen` or `isExpanded` without its handler | The handler, or the `default…` prop when the app does not need the value |
| A prop that does nothing where it stands: `errorMessage` without `isInvalid`, `disabledReason` without `disabled`, `target` without `reloadDocument`, `value` beside `defaultValue` | The prop it waits for |

`eslint --fix` makes the repairs that change nothing people see, except that text in `text-primary` gets the text shade of that
color. The others are suggestions in your editor, and
[`revido upgrade`](#upgrade) makes those with one answer. `isInvalid` stays a suggestion: an invalid field also stops its form
from being sent, so clear the error when people change the value.

## Types

The components ask for what they need to work, so a mistake is a type error, with what to do in the message:

```tsx
<TextField placeholder="Email" />
// Property 'label' is missing … "⚠ No name. Add `label`. Are the words already on the page? Point to them with `aria-labelledby` …"
```

| Refused | Write |
| --- | --- |
| A field, a group of choices, a checkbox, a switch or an icon button without a name | `label`, words inside, or `aria-label` |
| A value or open state that never changes, such as `value` without `onChange` or `isOpen` without `onOpenChange` | The handler, or the `default…` prop |
| `errorMessage` without `isInvalid`, `disabledReason` without `disabled`, `target` or `download` without `href` and `reloadDocument` | The prop it waits for |
| A prop that the component does not have | The one it has |

A part of your own that hands on its props stays as it is: `<TextField {...props} />` with `props: TextFieldProps` is fine. The
name goes on the part itself, because the types cannot see what is around it: write `<Checkbox>Billable</Checkbox>` and not a `<label>`
around it, `aria-label` and not hidden text in an icon button, and give a field in a labelled row of your own a `label`, or the `id` or
`aria-labelledby` that connects it. What only the page can show, such as the title inside a dialog or an empty state
beside a list, is left to the [lint rules](#lint). `validateSpec` of
`@revido/kit/compose` asks the same of JSON pages, with the code `incomplete`.

## For coding agents

Start with `@revido/kit/llms.txt` and `@revido/kit/docs/<component>.md`
(resolved through the installed package), or the same pages at [kit.revido.co](https://kit.revido.co/llms.txt).
`npx @revido/kit find <words>` searches the installed version and `npx @revido/kit docs <Component>`
prints one page, so an agent never has to guess an API. Before finishing, `npx @revido/kit check <files>` shows
what does not follow the Kit, with the fix.
When the Revido MCP gateway is connected, use `search_kit`,
`get_kit_component`, `get_kit_tokens`, and `validate_kit_snippet` to look up
components and tokens and check UI snippets. Run `validate_kit_snippet` (or the
Kit ESLint preset) before finishing, and fix every issue.

Use props for visual styling (colour, type, spacing, size, shape) and keep
`className` for placement only (width, position, flex/grid placement):
Card `padding`, Label `tone`/`size`, Button `variant`, Input `size`. The
`revido-kit/no-kit-restyle` rule fails the lint; fix each finding by switching to the
prop it names. Use `// eslint-disable-next-line revido-kit/no-kit-restyle -- <reason>`
only when no prop fits. `validate_kit_snippet` does not check restyles, so run ESLint
or `npx @revido/kit check` too.

For layout spacing, use a parent `gap-*` first, then padding on the container
that owns an inset. Margins, `space-x-*` and `space-y-*` are not used for spacing:
`revido-kit/no-margin` reports them. An exception needs a `spacing-exception: <reason>`
comment. Kit's own are few, such as the `PageEdge` and `KanbanBoard` breakouts, where
padding cannot widen a child through a page gutter.

Input-like controls use `size="sm" | "md" | "lg"` and
`variant="default" | "subtle" | "ghost"` where applicable. Follow the
[surface tier and motion rules](./docs/consistency-rules.md): page `background`,
card `background-raised`, input `background-control`, floating `popover`, and
modal `background-dialog`. Tables are cards: rows on `background-raised` under a light
`background-input-subtle` header band. Server-rendered entrances use `Reveal` or
`animate-enter`, never JS initial opacity zero.

The parent owns a component's outer width, height, minimum/maximum size, and
position. Put readable width caps on an inner content container. Internal
controls use Kit size tokens such as `--size-control`; fixed internal marks and
handles use `--size-step-*`. Fixed-size identities such as Avatar and Icon use
their `size` prop. Set overlay widths with `size`
props mapped to Kit tokens: Popover, Menu, Dialog, Sheet, and Peek accept them.
Do not pass raw width classes to overlay surfaces.

Align with flex/grid and gaps, without `top-px`, `-top-0.5`, translation nudges,
or absolute positioning for ordinary layout. Use `absolute` only for genuine
overlays such as focus rings, scroll fades, badges, and drag handles. Put
`// position-exception: <reason>` immediately before each overlay class.

Use Kit's semantic stacking layers: `z-raised`, `z-sticky`,
`z-sticky-header`, `z-sticky-corner`, `z-popover`, `z-overlay`, `z-modal`,
`z-toast`, and `z-tooltip`. Backdrops sit at `z-overlay`, panels at
`z-modal`, and nested menus/popovers mount inside the panel. Avoid numeric
z-index utilities and inline numeric `zIndex`.

Use logical direction classes for reading order: `ps`/`pe`, `ms`/`me`,
`start-*`/`end-*`, `border-s`/`border-e`, `rounded-s`/`rounded-e`,
`text-start`/`text-end`, and `scroll-ps`/`scroll-pe`. Use logical inline
properties such as `insetInlineStart`. Physical left/right is for chart axes
and fixed screen edges only, with a `// direction-exception: <reason>` comment.

## Compose pages from a manifest

`@revido/kit/compose` is optional. The core entry never imports it; ordinary
specs load neither the agent runtime nor TipTap. To render editor specs, install
the Kit's optional editor peers and register `editorComponentMap` from
`@revido/kit/compose/editor`. Its fixed lazy entries load the editor engine
only when an editor node renders; ordinary `/compose` consumers do not need those peers.
The renderer knows every Kit component without the `manifest` prop. For components
of your own, pass `extendManifest(runtimeManifest, [...])`, with `runtimeManifest` from
`/compose` and `extendManifest` from `/manifest`; the complete `manifest` works too, but
adds over a megabyte to the bundle. Also pass an explicit `components` map to register their own React components.
The map replaces the defaults; import `componentMap` from `/compose` and pass
`components={{ ...componentMap, MyComponent }}` to explicitly extend them.
For editor specs, use `components={{ ...componentMap, ...editorComponentMap }}`.

```tsx
import { manifest } from "@revido/kit/manifest";
import { KitRenderer, validateSpec } from "@revido/kit/compose";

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
import { composePage } from "@revido/kit/compose";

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
| **Inter 4.1** (variable 100–900 + italic) | All UI text | Shipped in `@revido/kit/fonts` (upstream rsms/inter, SIL OFL 1.1) |
| **System monospace** | Code blocks only | SF Mono / Menlo / Consolas — nothing to load |

The Revido look uses two Inter features, `cv11` (single-storey a) and `ss01`
(open digits), switched on by `base.css` via `--font-features`. Google Fonts
and Fontsource builds of Inter **drop** these — use the files in the Kit.

**Next.js** — load through next/font (preload + size-adjusted fallback):

```tsx
// app/layout.tsx
import { revidoFont } from "@revido/kit/next/font";

export default function RootLayout({ children }) {
  return <html className={revidoFont.variable}>…</html>;
}
```

Skip `fonts.css` on Next.js. `revidoFont` lives in its own entry on purpose:
`@revido/kit/next` is a `"use client"` module, and re-exported from there a
server layout would get a client reference with no `.variable`.

**Vite, Remix, Astro, …** — `@import "@revido/kit/css/fonts.css"` registers
`"Inter Variable"` with `@font-face`; the bundler copies the woff2 files.

**A client's own typeface** — load it your usual way, then theme the Kit:

```ts
import { createTheme } from "@revido/kit/tokens";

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
illustrations. The Kit picks white or dark text on the brand, and keeps text, focus
rings and dots readable. A very light brand, such as amber, still makes a button that
is faint against the page: `contrastReport(theme)` lists each pair that falls short of
WCAG AA, so check it for a new brand.

### Look

Corners, shadows, lines and page shade are separate values with the Revido look
as their defaults. Change one, or combine them for a softer or sharper look; every
component follows, so nothing needs a class or a CSS override.

| Value | Default | Changes |
|---|---|---|
| `radius.button` | `8` | Buttons, icon buttons, segmented tabs, button toolbars (px); `9999` makes them pills |
| `radius.badge` | `9999` (pill) | Badges, tags and chips |
| `radius.control`, `.card`, `.dialog` | `8`, `12`, `16` | Fields and menu items, cards, dialogs (px) |
| `radius.composer` | `18` | Sheet of a raised composer (px) |
| `shadow.card` | `1` | Card shadow: `0` is flat, `0.5` half as dark |
| `shadow.hover` | `1` | Lift and halo of hovered fields, checkboxes, switches and clickable cards |
| `shadow.control` | `1` | Depth of outlined buttons, fields and icon tiles: a fine lower edge and a small shadow. `0` is flat |
| `shadow.button` | `1` | Depth of primary buttons: a fine edge, a light top and a small brand shadow. `0` is flat |
| `border.subtle`, `.default`, `.strong`, `.input` | `1` | Line strength: `0.5` is half as strong, `2` twice; `input` is the field border |
| `surface.page` | `{ light: 25, dark: 950 }` | Page gray. Light: `0` (white), `25` or `50`. Dialogs and drawers are white. Dark: `925` (lighter) or `950` |
| `surface.canvas` | `{ light: 75, dark: 975 }` | Gray behind the app shell. Light: `0`, `25`, `50`, `75` or `100`. Dark: `925`, `950`, `975` or `1000` (darkest) |
| `frame.inset` | `0` | Room (px) around the page in `AppFrame`: `0` is edge to edge, `8` makes the page a raised sheet. Drawers keep the same distance from the window |
| `frame.radius` | `16` | Corners (px) of that sheet |
| `chat.surface` | `"page"` | Background behind the messages of a conversation |
| `chat.incoming` | fits the surface | Received bubbles: soft gray on the page, white on a tinted surface |
| `chat.outgoing` | `"brand-solid"` | Sent bubbles: the full brand color with white or dark text, whichever reads better. `"brand"` is a soft tint |
| `chat.border`, `chat.radius` | `0`, `20` | Strength of a line around bubbles, bubble corners (px) |
| `sidebar.surface` | `"canvas"` | Sidebar background |
| `sidebar.current` | `"neutral"` | The current item: a `"neutral"` or `"brand"` tint, or `"raised"`, a lifted surface with a brand icon |
| `sidebar.marker` | `0` | Width (px) of a brand bar on the outer edge beside the current item, 8 at most |
| `avatar.color` | `"neutral"` | Initials without a photo: `"neutral"` gray, or `"auto"` for a soft color picked from the name |
| `font.labels` | `"uppercase"` | Small group labels in menus, lists and the sidebar: `"uppercase"` or `"sentence"` |

```ts
// A softer look: pill buttons, flat surfaces, light lines, a white page.
createTheme({
  name: "acme",
  radius: { button: 9999 },
  shadow: { card: 0, hover: 0, control: 0, button: 0 },
  border: { strong: 0.6 },
  surface: { page: 0 },
});
```

```ts
// An app shell with depth from surfaces instead of lines: a white sheet on a cool gray frame.
createTheme({
  name: "acme",
  colors: { gray: { hue: 262, chroma: 0.02 } },
  surface: { page: { light: 0, dark: 925 }, canvas: { light: 100 } },
  frame: { inset: 8, radius: 16 },
  sidebar: { current: "raised" },
  avatar: { color: "auto" },
  shadow: { button: 1 },
});
```

`frame` needs the page inside `AppFrame`, which fills a flex parent with a height (`<div className="flex h-dvh">`); the other values work everywhere.

Backgrounds of a part go by role, so they fit both modes and text on them stays
readable: `"page"`, `"canvas"`, `"raised"` (like a card), `"sunken"` or `"brand"`
(a light tint of the brand color). `chat.outgoing` also takes `"brand-solid"`.

**Per mode.** `shadow.hover`, `shadow.control`, `shadow.button`, every `border` value, `chat.surface`,
`.incoming`, `.outgoing`, `.border`, `sidebar.surface`, `sidebar.current` and
`avatar.color` take one value for both modes, or one each. A mode you leave out keeps its default:

```ts
createTheme({
  name: "acme",
  border: { strong: { light: 0.6 } }, // dark mode keeps its lines
  chat: { surface: "canvas", outgoing: { light: "brand" }, radius: 12 }, // dark mode keeps the full brand color
  sidebar: { surface: "brand", current: "brand", marker: 3 },
});
```

`surface.page` and `surface.canvas` have their own steps in each mode, so one number, as in `page: 0`, is
the light one.

Menus and dialogs keep their shadow because they float over other content. In dark
mode field borders never get weaker, so contrast holds.
Avatars, counts, switches, sliders and calendar days stay round in every theme. For
a field beside buttons in a toolbar, set `shape="button"`: it follows `radius.button`.

### Apply a theme to the whole app

Write the theme to a CSS file and import it after the Kit:

```js
// scripts/kit-theme.mjs, run with `node scripts/kit-theme.mjs` after a theme or Kit change
import { writeFileSync } from "node:fs";
import { clampToSrgb, createTheme, renderTokensCss } from "@revido/kit/tokens";

const theme = createTheme({ name: "acme", colors: { brand: "#16A34A" }, radius: { button: 8 } });
// Next to your global stylesheet:
writeFileSync("src/app/kit-theme.css", renderTokensCss([theme], clampToSrgb));
```

```css
/* src/app/globals.css */
@import "tailwindcss";
@import "@revido/kit/css";
@import "./kit-theme.css"; /* after the Kit, so its values win */
```

### See a theme

[kit.revido.co/playground](https://kit.revido.co/playground) is the theme editor. Click
any part of a real screen to change it, in light and dark, and take the theme along as
code, CSS, JSON or text for your agent. The address holds the whole view, with each
value under its `createTheme` name, so a link opens exactly what you saw and an agent
can open one without clicking:

`https://kit.revido.co/playground?show=button,badge&radius.button=8&shadow.card=0&mode=both`

| Parameter | Value |
|---|---|
| `show` | Component slugs such as `button,date-picker`, or a screen such as `inbox` or `invoice-review` |
| `radius.*`, `shadow.*`, `border.*`, `surface.*`, `frame.*`, `chat.*`, `sidebar.*`, `avatar.color`, `font.labels`, `font.sans` (one of the editor's fonts, such as `geist`), `density`, `colors.*` | Theme values; colors as six hex digits, `colors.categories=7C3AED,0D9488` for a list, `radius.button=pill` for a full pill, `border.strong.dark=1` for one mode, `surface.page=0` for the light step |
| `mode` | `light`, `dark` or `both` |
| `compare` | `1` shows the unchanged Kit beside it, `0` hides it. On by default with `bare` |
| `examples` | `1` shows every documented example |
| `bare` | `1` shows only the components, for a screenshot |
| `screen` | `1` shows the first one alone and fills the window with it, like the real app: `?show=inbox&screen=1` |

The page names anything in the address it could not use. For a script, wait for
`[data-playground][data-ready=true]`, then capture each `[data-specimen]`.

### Apply a theme to one region

Use a theme snapshot when a preview, embedded app, or downloadable project
needs to keep its theme across portalled overlays:

```tsx
import { KitThemeScope } from "@revido/kit";
import { createKitThemeSnapshot, createTheme } from "@revido/kit/tokens";

const theme = createKitThemeSnapshot(
  createTheme({ name: "acme", colors: { brand: "#16A34A" } }),
  "dark",
);

<KitThemeScope theme={theme}><Workspace /></KitThemeScope>
```

Serialize the snapshot with the project and load it into the same scope in the
downloaded app.

### Show an app in a part of a page

Responsive parts follow the window. In a preview, a split view or a docs page an
app has less room than that, so put `KitViewportScope` around it:

```tsx
import { KitViewportScope } from "@revido/kit";

<KitViewportScope className="h-full"><Workspace /></KitViewportScope>
```

`AppFrame`, `Sidebar`, `PageProvider`, `PageBar`, `PageHeader`, `PageContent`,
`PageInset`, `PageEdge`, `ResponsivePanel`, `FilterButton` and `DisplayOptions`
then take their layout from the width of that region, and a `Sheet` opens inside
it. Dialogs, popovers and menus still have the whole window. For your own parts
use `at-sm:`, `at-md:`, `at-lg:`, `below-sm:` and `below-md:` in place of `sm:`,
`md:`, `lg:`, `max-sm:` and `max-md:`; without a scope they mean the same. What is
`fixed` inside the region stays in it.

## Utilities

`@revido/kit/css` adds two Tailwind classes:

| Class | Use for |
|---|---|
| `scrollbar-subtle` | Thin, token-coloured scrollbar on large scroll areas (boards, columns, long panels). |
| `scroll-fade-x` | Fades the edge of a horizontally scrolling row (tab bars, chip rows) where more content is hidden; no fade when it fits. Pair it with a hidden scrollbar. A scroll-driven animation in CSS. In a browser without scroll timelines the Kit's own components keep their fades with a small script; an element of yours shows none there, unless you set `--kit-fade-start` and `--kit-fade-end` to a width. |
| `scroll-fade-y` | The same for a region that scrolls up and down, such as a list with a maximum height. |

## Developing the Kit

See [CONTRIBUTING.md](./CONTRIBUTING.md). `pnpm --filter @revido/kit dev`
regenerates token CSS on save; `build` regenerates tokens and docs;
`build:package` builds `dist/` (what `pnpm pack` ships) and `smoke` proves the
packed tarball in fresh Next.js and Vite apps.

## One-time codes

`OneTimeCodeField` is the segmented "one box per digit" input for 2FA / TOTP and email or SMS verification codes. `length` defaults to 6 and `groupSize={3}` renders `123 456`. Typing advances, Backspace on an empty box goes back, ← / → move, and pasting or autofilling a whole code into any box fills every box (spaces and dashes are dropped). Use `onComplete(code)` to submit as soon as the last box is filled, `name` to post the whole code through one hidden input, and `isInvalid` with `errorMessage` after a rejected code. Each box is named from the `Digit {index} of {count}` message.

## Chat conversations

Use the [chat component family](./CHAT.md) for incoming/outgoing conversations:
`ChatThread`, `ChatMessageGroup`, `ChatBubble`, `ChatDaySeparator`,
`ChatUnreadDivider`, `ChatSystemNotice`, `ChatComposerShell` and the pure
`groupChatMessages` helper are exported from the package root. See the generated
`docs/chat-thread.md` and the mixed EN/NL examples for composition and localization.

For controlled comment, chat or document editors, root exports `useDraftSync`,
`createDraftSync` and `DraftStatus` coordinate debounced saves, transient retries,
offline recovery and app-owned version conflicts. The editor remains immediately
editable while the initial server load fences writes. See [draft persistence](./CHAT.md#draft-persistence)
for load/save contracts, late-load merging, flush and English/Dutch status copy.

## Email

To show an email someone received or sent, use `EmailMessage`, and `EmailThread` for a conversation with one subject.
To send one, use `renderEmail` from `@revido/kit/email`; to write one, use the editor with `profile="email"`.

- The body is `text`, or `children` for HTML the app has sanitised, in `<Prose density="compact">`. A wide table scrolls inside the email.
- `to`, `cc` and `bcc` are lists of `{ email, name?, isMe? }`. The line under the sender always mentions a copy.
- In an `EmailThread` the newest and unread emails start open and older ones fold. A body mounts on first opening, so a component in it can load it.
- Give the thread `defaultExpanded={false}` for a list of threads that open in place.
- `status="draft"` is a prepared email that has not been sent.

## Message review and shell controls

Use `SegmentedControl emphasis="primary" size="lg"` for the main workspace view. Its default neutral treatment is unchanged. `CommandTrigger` opens an app-owned command palette; it is a button, with optional `onSearchText` for type-to-search.

`MessagePreview` separates editable prepared prose from an always-visible `supporting` slot (for example a calculated quote), with independent `details`, `notice` and `actions` slots. It never parses prices or initiates sending. It is the bubble of `ChatBubble status="draft"` on its own: use that one between other messages. `ListRowButton` is the button counterpart of the GridList-backed `ListRow`, for ordinary lists that do not need grid selection.

`ChatBubble` accepts semantic outgoing `tone`, a single `accent`, and `header`, `media` and `footer` slots. Bubbles look the same for every channel; show an icon and name for the channel in your own header. Inside a sent bubble the Kit's text, link, border and layer colors mean the bubble's own colors, so Kit content reads on any brand; put status colors in a `Badge`. Consumers must sanitize rich HTML before passing children; Kit does not parse email or choose recipients. `Notice actionLayout="separate"` keeps Undo/Retry as a distinct focusable button; its message is not an action. All draft, quote approval and delivery state stays with the application.

`ResponsivePanel` keeps inline content in the document on larger screens and owns focus containment, restoration and the named dialog on phones. The application decides whether dismissal is allowed and retains its controlled draft. Use the existing `ChatComposerShell` for editor/action layout inside it; use `Sheet` for content that is always modal.

## Maps

`@revido/kit/map` shows Google Maps with Kit markers, routes, areas, a picker for one exact point and a list-and-map layout.
It is a separate entry: apps that do not import it ship none of it, and no Google or map
package is needed. Google's own code loads with the first page that has a map on it, also when that
map is still hidden behind a switch or a tab.

1. In the Google Cloud console, turn on the **Maps JavaScript API** and create an API key for the browser.
2. Every visitor can read this key, so limit what it can do:
   - restrict it to the **Maps JavaScript API** only;
   - restrict it to your own website addresses, including the ones you test on;
   - set a daily limit on map loads, so a mistake or misuse cannot run up a large bill.
3. Create a **map ID** (type JavaScript). Markers need one. The Kit always draws image tiles, so raster and vector both work. Its map style may follow light and dark mode.
4. Put one `MapProvider` around the part of the app that shows maps:

```tsx
import { MapMarker, MapProvider, MapView } from "@revido/kit/map";

<MapProvider apiKey={googleMapsKey} mapId={googleMapId}>
  <div className="flex h-(--size-step-96)">
    <MapView label="Delivery address" defaultCenter={address} fitTo={[address]}>
      <MapMarker position={address} label="Market Street 60" />
    </MapView>
  </div>
</MapProvider>
```

Give the parent of a map a height of at least 16rem. In a lower one the bottom of the map is cut off, and Google's terms
ask that its logo there stays visible.

Read the key and the map ID from your app's settings, not from the source code. Without a key
the map says that it is not set up yet and requests nothing, so the page still works. Google
charges for each map it creates: the Kit creates one only when it becomes visible, and uses
closed maps again. If your app has a Content-Security-Policy, follow
[Google's guide](https://developers.google.com/maps/documentation/javascript/content-security-policy)
for what to allow.

| Part | Use for |
|---|---|
| `MapProvider` | The key and map ID for every map below it |
| `MapView` | The map itself, with zoom buttons, live traffic and `fitTo` to bring points into view |
| `MapMarker` | A pin, with an optional number or icon; a button when it has `onPress` |
| `MapRoute` | A line through points, or along an encoded polyline from a routing service |
| `MapArea` | A named shape, such as a delivery zone; a button when it has `onPress` |
| `MapAreaEditor` | Drawing and changing one area with a finger, a mouse or the keyboard |
| `MapPinPicker` | Choosing one exact point by tap, arrow keys, device location or map center |
| `MapSplit` | A list next to a map, or one at a time behind a switch on small screens |
| `useMapStatus` | Knowing when a map cannot be shown, so you can offer something else |

All of them are beta: their API may still change.

Before you save an area, check it with `areaProblem(points)`: it returns `"too-few"`, `"crossing"` or `null`.

## Phone numbers

`PhoneField` pairs a searchable dialling code picker (`+31`, with the country name in the list) with a national number input that formats as you type (`06 12345678` in NL). Its value is E.164 (`+31612345678`) or `""`; pasting `+44 20 7946 0958` or `0031 6 …` switches the country. `defaultCountry` (default `NL`), `countries` and `preferredCountries` shape the list, and the field shows an error after it is left or its form is submitted when the number isn't a real number for its country. Error texts and the picker's name come from the message catalog (`Country code: {country} (+{code})`, `Enter a phone number.`, `Enter a valid phone number.`) or `errorMessage`.

Validate on the server with the same rules, without React: `import { isValidPhoneNumber, parsePhoneNumber } from "@revido/kit/phone"`. Both use `libphonenumber-js` full metadata, which rejects unallocated ranges rather than only checking length (about 56 kB gzip, loaded only when PhoneField or `/phone` is imported).

## Addresses

`AddressFields` is a postal address form that follows the selected country: which fields show, their rows and order, which are required, their labels (`ZIP code`, `Eircode`, `State`, `Prefecture` …), the postcode pattern with a real example as placeholder, a state/province list where the country has one (US, CA, IT, ES, AU …), and a separate house number (plus an addition in NL and BE) where that is the norm (`HOUSE_NUMBER_COUNTRIES`: NL, BE, LU, DE, AT, CH, DK, PL, CZ, SK). Elsewhere the number is part of the street line. It is controlled: `value` is a plain `AddressValue` (`country`, `street`, `houseNumber`, `houseNumberAddition`, `addressLine2`, `dependentLocality`, `city`, `state`, `postalCode`, `sortingCode`) and `onChange` reports the next value with `isValid` and the issues. `errors` shows per-field server messages; built-in errors appear after a field is left or its form is submitted. Labels and errors are catalog messages; `addressMessagesNl` is the Dutch catalog.

Apps shape it without restyling: `addressLines` (1–3 street lines; `addressLine2` stays a shorthand), `fields` (per-field `maxLength`, `required` and `hidden`, e.g. a carrier's 35-character label limit, failing validation with `tooLong`), `optionalFields="hide"`, `stateValue` (store a listed state as its `key`, `isoCode` or `name`), `stateList={false}` (free-text state), `countryPosition` (`start`, `end` or `none`) and `leading` / `trailing` / `before` / `after` for app fields around and between the address rows.

Use the same rules without React: `import { addressFormatFor, validateAddress, validatePostcode, formatAddressLines, normalizeAddress } from "@revido/kit/address"`. Pass the same options (`addressLines`, `fields`, `stateValue` …) so the server checks exactly what the form checked; `normalizeAddress` trims and rewrites the state before saving. The layout and rules come from a trimmed snapshot of Google's Address Data Service (libaddressinput metadata, the data behind Chrome and Android address forms; CC BY 4.0, see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)), bundled offline (about 26 kB gzip, loaded only when AddressFields or `/address` is imported). `pnpm build:address-data` refreshes it.
