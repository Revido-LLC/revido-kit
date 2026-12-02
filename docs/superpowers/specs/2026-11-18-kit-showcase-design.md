# Kit showcase: an instant generated page, a generator that follows the Kit, and a brand editor — design

Date: 2026-11-18. Re-baselined 2026-12-02 on the chat-first site (Kit 0.15.1, site `staging` at
`3dae07c`; see "Re-baseline" below). Status: draft; the re-baseline calls need product-owner
approval. Extends
`2026-11-18-ai-page-generation-design.md` (the "generator design"), which stays authoritative for
the generator architecture, tiers, magic-link sign-in, handoff package, sharing and rollout. This
document adds the landing experience, the "follows the Kit" quality system, and the brand and theme
editor, and it says where it changes the generator design. Spans `Revido-LLC/revido-kit` (site)
and `Revido-LLC/revido-kit-builder` (private builder Worker).

## Re-baseline (2026-12-02)

The site changed under this design after it was written. The intent and the quality system below
still hold; the landing, the brand editor and the scope of "phase 4" do not, so they are revised
in place and marked "(re-baselined)". This section is the delta.

**What shipped since 2026-11-18** (verified against `staging` and the live site):

- The package is `@revido/kit` (0.15.1); the old `@revido-llc/kit` scope is frozen.
- **The home is now a chat-first, Kit-built workspace:** `RevosShowcase` (a hand-built working
  project table with an edit drawer, built from Kit components), `BrandHero` ("Make it look like
  you": describe a style in words, or pick one of three directions, Orbit, Grove and Ember, and
  watch a live preview), `BuilderWorkspace` (chat on the left, page preview on the right, ready
  prompts, three starters: projects, clients, billing) and `HomeSections`. `/build` is the same
  workspace as its own page. The builder chat **already supports multi-turn refinement**, and the
  composer already states the anonymous limit ("3 AI requests per session each UTC day").
- **A brand model and editor exist:** `BrandGuide`/`themeFromGuide`/`brandPromptSuffix`
  (`site/src/features/brand/brand-model.ts`), `brand-directions.ts` (the three directions and a
  text parser, `guideFromDescription`), `BrandGuideDialog`, and a `revido-kit-brand` entry in
  `localStorage`. The guide carries brand, neutral, four semantic colours, three radii, density,
  body and heading fonts and notes, and is already sent to the generator as context.
- Generation itself is unchanged: the builder still picks from a fixed catalog (13 types, 43
  candidates) and three starters; nothing is validated against the Kit and nothing is sandboxed.
  This is still the quality problem the product owner described.
- **Release mechanics are stricter:** the site and the builder move to a new Kit version as a
  matched pair (`parseStudioManifest` requires equal `kitVersion` and `kitDocsHash`), the router
  keeps old tabs working through `STUDIO_ROUTE_VERSIONS`, and **Cloudflare allows at most two
  versions in a deployment** (learned during the 0.15.1 cutover, 2026-12-02), so the previous
  Kit and the new Kit are the only two that can be live together. The checked-in builder
  production workflow still deploys with generation off; the 0.14.1 and 0.15.1 releases were
  uploaded as candidate versions with `GENERATION_ENABLED` and `STUDIO_COMPOSER_READY` set on the
  version. That is the phase 0 gap, now with evidence.

**What this changes in the design:**

1. **The hero stays.** `RevosShowcase` is already a real, Kit-built, interactive page that renders
   instantly with no builder call, so goal 1 is met for the first screen. The generated showcase
   pages move to where they were always needed anyway: the **builder's empty state**. Choosing a
   ready prompt fills the preview pane instantly from a stored page; typing runs a live
   generation. No second hero, no second prompt box.
2. **The brand editor is extended, not built.** The three directions become about eight presets,
   the description box and `BrandGuideDialog` stay (the dialog's "Advanced" content is already
   there), and what is new is logo drop, colour paste, URL import and contrast adjustment feeding
   the same `BrandGuide`. No new panel, no second model.
3. **The sandbox takes the guide, not a bespoke theme schema.** The theme crossing into the sandbox
   is a validated projection of `BrandGuide` and the frame builds CSS with the same
   `themeFromGuide` the site uses, so the live brand studio, the preview and the handoff cannot
   disagree. Plan 1 is updated to match.
4. **Chat refinement is not a non-goal any more**; it ships. Refinement through the sandbox (edit
   the stored code, not re-pick from the catalog) is generator v2 work, not a landing task.
5. **Phase 4 shrinks and gains a deliverable:** the home is largely Kit-native already, so site
   cleanup is mostly the Kit's restyle rules in CI, plus a redesign of the components pages (own
   spec, `2026-12-02-components-page-design.md`).
6. **Constraints from the cutover** (above) apply to every phase: sandbox bundles and showcase
   pages are versioned with the Kit, a release is a matched pair, and nothing may assume more
   than two live Kit versions.

## Intent and why

In the product owner's words, kit.revido.co "does not convince anyone to use this": the
generations are weak, they do not follow the Kit, and the site itself does not follow the Kit.
What should convince a first-time visitor is, in their words, to "instantly see a real generated
page built with the Kit", then type their own prompt (with ready prompts to start from), and then
make it theirs with a theme editor that is a "wow": drop a logo or a URL and the whole page
becomes their brand.

Two audiences, as in the generator design: developers evaluating the Kit (is it real, accessible,
idiomatic, something I would put in my repo) and vibecoders (speed, wow, a handoff to their own
agent). Success is the generator design's handoff measure (prompt copied, code downloaded, install
copied), plus: share of visitors who change the theme, share who import a brand, and time from
landing to first interaction.

## Goals

1. **Instant proof (re-baselined).** The first screen already shows a real, interactive,
   Kit-built page (`RevosShowcase`), with no model call and no builder call. What is added: the
   builder's empty state shows real pages generated by the same pipeline visitors use, rendered
   from stored code, so a visitor sees what the generator produces before spending a request.
2. **Type or pick (re-baselined).** The builder's existing composer and ready prompts. Ready
   prompts fill the preview pane instantly with a stored generated page; typed prompts run live
   generation (generator design, anonymous tier).
3. **Follows the Kit, provably.** Generated code uses only Kit components and props that exist,
   Kit tokens and the Kit's styling rules, and this is checked by a validator before anything is
   shown, not hoped for.
4. **Brand it (re-baselined).** The existing brand studio restyles the live page without
   regenerating it. Added: about eight presets, logo drop, colour paste and URL import all feeding
   the same `BrandGuide`, and contrast that stays accessible. The theme travels into the handoff
   as `createTheme()` code.
5. **The site is itself built from the Kit (re-baselined).** True of the home today; remaining
   gaps are closed by running the Kit's restyle rules in the site's CI (phase 4).

## Non-goals

- Saving pages or accounts for anything beyond the generator design's sign-in. (Chat refinement
  was a non-goal here; it has since shipped and is generator v2's concern.)
- Storing uploaded logos or images anywhere. They are processed in the browser and discarded.
- Rendering a target site in a headless browser to read its CSS, in this version.
- Custom font upload; arbitrary Google Fonts.
- Rebuilding the docs on the Kit. The components pages get their own spec
  (`2026-12-02-components-page-design.md`); the home is already Kit-native.

## Anti-goals (failure even if it technically works)

- A showcase that looks better than what a visitor's own prompt produces, so trying it feels like
  bait and switch.
- The URL import becoming a general-purpose fetch proxy or an SSRF path into anything.
- A theme a visitor can choose that fails contrast, or a theme editor that only changes one
  accent and leaves the page looking unchanged.
- A landing page that is blank or broken when the builder is down. The showcase must work with
  the builder unreachable.
- Showing generated code that the Kit's own rules would reject.

## Constraints

- Kit version lockstep and the generator design's sandbox rules apply unchanged: iframe with
  `sandbox="allow-scripts"`, no `allow-same-origin`, strict CSP, typed `postMessage` only.
- What the Kit already provides at runtime (`@revido/kit`, version in `KIT_VERSION`):
  `createTheme`, `renderThemeCss`, `contrastReport`, `contrastRatio`, `clampToSrgb`, `hexToOklch`
  (`/tokens`); `registry.json` (components and props); per-component Markdown `docs/<slug>.md` and
  `llms.txt`; `eslint/restyle` and `eslint/restrictions`; `compose/validate-spec`. Theming is pure
  CSS variables plus `.dark`, so a theme change needs no re-render of component code.
- **Closed styling surface (my call).** The sandbox ships the Kit's precompiled CSS and no
  runtime Tailwind compiler. Generated code therefore uses Kit components with their props plus
  a closed safelist of layout and spacing utilities that exist in that CSS; arbitrary utility
  classes, inline `style` and raw colour or pixel values are rejected. This is also what "follows
  the Kit" means. The builder confirms the safelist (see Left to the builder).
- Cloudflare Workers: the URL lookup runs in the builder Worker, under its admission coordinator.
- The builder's existing identity, admission, spend and kill-switch controls cover every new
  endpoint. Generation stays always on in production (generator design, owner decision).
- **Matched releases, two live Kits at most (added 2026-12-02).** A Kit upgrade deploys the site
  and the builder as a pair behind `STUDIO_ROUTE_VERSIONS`; Cloudflare caps a deployment at two
  versions. Showcase pages, the sandbox bundle and the validator are tied to one `KIT_VERSION` and
  must be re-validated on every upgrade before the pair is cut over.

## Approaches considered

**Landing hero.** (A) Pre-generated showcase rendered live from stored code. (B) Generate on page
load. (C) A plus a "replay" that builds the stored page in progressively. **Chosen: A**, with C as
a later enhancement. B is not instant, costs per visitor and risks a bad first impression.

**URL brand import.** (A) The builder Worker fetches and parses the page. (B) A third-party brand
API. (C) Logo and colour only. **Chosen: A**, with C's logo path as the base and the fallback.

**Logo colour extraction.** Client-side in the browser (nothing uploaded) rather than a server
image service.

## Design

### Showcase

- A set of about eight showcase pages (list below). Each is stored as `{id, title, prompt,
  code, kitVersion}` in the site repository and built into the static export. They render in the
  same sandbox as live generations, so what visitors see is what the pipeline produces.
- **Authored by a script that runs the real pipeline.** Per page it generates N candidates (my
  call: N=4) with the **anonymous-tier model** and a human picks one; the pick is committed. If
  the anonymous tier cannot clear the generator design's quality floor, the showcase is built
  from the curated starting points that design already requires as a fallback, and it does not
  claim to be cheap-tier output. The script runs when authoring or refreshing a page, not on
  every release.
- **CI gate, every release:** each stored page is re-validated (compiles, conformance, renders)
  at the new `KIT_VERSION`. A page that fails is regenerated with the script (and a human pick)
  before that release ships; pages that still pass are untouched, so patch releases do not wait
  on a pick.
- **Honesty:** each page shows its prompt, a "Generated by Kit Builder from this prompt" label,
  and the copy-prompt and code actions from the generator design.
- **Resilience:** the home and the stored showcase pages render with the builder unreachable (the
  site already has a designed "no studio" state); only typed generation degrades, with a plain
  message. Stored pages must not depend on the builder's Studio module being loaded.
- **Ready prompts (re-baselined)** are the builder's existing example chips and starters
  (today: three chips and the projects, clients and billing starters), grown to the showcase set.
  Clicking one fills the preview pane instantly from the stored page (client side, no request).
  Editing the prompt and sending runs a live generation in the same chat. Ready prompts are the
  showcase prompts: one set, no drift. Proposed set (the product owner edits): agency project
  dashboard, billing and invoices, team directory, settings, customer support inbox, analytics
  overview, onboarding checklist, pricing page.
- **Where it shows (re-baselined).** The home keeps its hero (`RevosShowcase`) and brand studio;
  the showcase lives in the builder section of the home and on `/build`, which stay one
  component (`BuilderWorkspace`). Typing generates in place with no navigation, as today.

### Typed generation

Per the generator design, with this decision from the product owner (2026-11-18): **if no cheap
model clears the anonymous quality floor, anonymous visitors do not get custom generation; they
sign in to generate.** In that case an anonymous typed prompt is matched to the nearest showcase
page (shown instantly, labelled as a starting point) with a clear "Sign in to generate your own"
action that leads to the magic link and the strong-model tier. The prompt box, the limits copy and
the sign-in call to action are built to work in either mode, selected by configuration, so
nothing is rebuilt if the cheap model later passes. The showcase in this mode is built from the
curated starting points and the strong model's output is never presented as anonymous-tier output.
Additions: the prompt box shows the anonymous tier's limits plainly
and offers sign-in when capped; a streaming progress line while generating; on failure, the
previous page stays visible. The theme the visitor has chosen is passed to the generator as
context so generated copy and imagery stay on brand, and it is applied by CSS, never baked into
code.

### Following the Kit (conformance)

- **Context given to the model:** retrieval over the Kit's per-component docs and `registry.json`
  props, `llms.txt`, and the Kit rules from `site/AGENTS.md`, plus 2-3 gold examples (generator
  design).
- **Conformance validator (server, before display), in addition to the generator design's
  safety validation:** every JSX element imported from `@revido/kit` must exist in
  `registry.json`; every prop must exist and enum values must be valid; no inline `style`; no
  raw colours or pixel values; `className` limited to the safelist; the Kit's restyle and
  restriction rules apply, either by running the Kit's ESLint rules if they work inside a Worker
  or by equivalent AST checks with parity tests against those rules.
- **Repair:** up to two bounded attempts (generator design) that feed back conformance errors,
  compile errors and runtime render errors.
- **Measurement:** extend the builder's private quality harness with the 50-prompt corpus.
  Report compile rate, conformance rate and visual review per tier. The generator design's gates
  stand; showcase pages must pass conformance at 100%.

### Brand and theme editor

- **Panel contents (re-baselined; my call):** the existing surfaces stay: the "describe a style"
  box and directions in `BrandHero`, and `BrandGuideDialog` with its Advanced fields. Added to
  them: presets grown from three (Orbit, Grove, Ember) to about eight, named by mood in the same
  voice; a brand-colour picker with hex; "surprise me" and reset; and the import sources below. Radius
  stays the guide's three values (control, card, dialog), set by a single slider that scales them
  together, with the numbers still editable under Advanced. Fonts are the typefaces the site
  already self-hosts. On phones the dialog is already a sheet-sized surface.
- **Applying a theme (re-baselined):** `themeFromGuide(guide)` builds the theme and the Kit's
  `themeVariables`/`renderThemeCss` render it; the site applies the variables to the preview,
  and the sandbox receives a validated projection of the guide as a typed `theme` message and
  builds the same CSS with the same function. No regeneration, target under 100 ms from input to
  repaint. Dark mode toggles the `.dark` class inside the sandbox.
- **Accessibility:** run `contrastReport(theme)` on each change. If the chosen brand fails the
  Kit's AA matrix, adjust lightness in OKLCH while keeping hue (using the Kit's colour helpers),
  show a quiet "adjusted for contrast" note, and never block the visitor (my call).
- **Logo or image drop (client side):** accept PNG, JPEG, WebP, SVG up to 2 MB; decode to a canvas
  (rasterize SVG), downsample, quantize in OKLCH, discard near-white, near-black and
  low-chroma colours, and take the most prominent chromatic colour as the brand. A fully greyscale
  logo yields "this logo has no colour; pick one" with the picker focused. Nothing is uploaded.
- **Colour paste:** hex, `rgb()`, `oklch()`.
- **URL import:** `POST /api/brand-from-url` on the builder Worker, behind the same identity and
  admission as generation, with its own small quota (proposed: 10 lookups per day anonymous, 30
  signed in) and Turnstile when anonymous. The Worker accepts `https` URLs only, hostnames only
  (no IP literals, no `localhost` or internal suffixes, no credentials in the URL, port 443),
  follows at most three redirects and re-validates each hop, with a 4 second total timeout, a
  512 KB cap on the HTML and a 1 MB cap on the icon, and checks content types. It reads
  `<meta name="theme-color">`, the web manifest `theme_color`, and the best of `apple-touch-icon`,
  `icon` and `og:image`. It returns only a whitelisted JSON object `{themeColor?, iconDataUrl?,
  siteName?}` and never passes a response body through. The browser then runs the logo extraction
  on `iconDataUrl`. Precedence: a chromatic `theme-color` that passes contrast, then the icon's
  dominant colour, otherwise "We couldn't read that site; drop its logo instead." URLs are not
  logged or stored.
- **Handoff:** the generator design's "Copy prompt" and "Download code" include the chosen theme
  as a `createTheme({...})` call and the CSS import, so the visitor's tweaks land in their project.
- **Share links** carry a compact theme object (colours, radius, density, font) alongside the code.

### Landing composition (re-baselined)

The home composition is the shipped one: hero with a working Kit-built project (`RevosShowcase`),
the brand studio ("Make it look like you"), the builder (chat plus preview), then the working
examples, benefits and getting-started sections. This design changes only the builder's empty
state (stored generated pages behind ready prompts) and what the brand studio can import. Copy
stays as shipped unless the product owner asks for a change.

### Analytics (additions to the generator design)

`showcase_chip_clicked`, `theme_changed` (control kind only), `brand_import_started/succeeded/failed`
(kind: logo, colour, url; never the URL or file), `contrast_adjusted`. No prompt, URL, image or
code content.

## Phases

0. Reconcile the production release pipeline with always-on generation (generator design,
   first task). **Still open as of 2026-12-02:** the builder's `production-release.yml` deploys
   generation-disabled and the live releases were uploaded by hand as candidate versions; the
   archive upload needs R2 S3 keys that only CI holds. Make the workflow produce the same
   candidate (generation on, version uploaded at 0%) so a release does not depend on one person's
   login.
1. Generator v2: sandbox, safety and conformance validation, repair loop, evaluation harness,
   tiers (generator design plus the conformance section above). Plan 1 (sandbox and validator
   foundation) is re-baselined and unchanged in purpose.
2. Showcase pipeline and the builder's empty state: stored pages, posters, ready prompts, the
   "sign in to generate" mode. (Re-baselined: no new landing.)
3. Brand editor extensions: presets, colour and logo import, then URL import (builder endpoint),
   handoff and share links.
4. Site cleanup and the components pages: the Kit's restyle ESLint rules in the site's CI, and
   the components page redesign (`2026-12-02-components-page-design.md`). The components page
   work is independent of phases 0 to 3 and can ship first. **Status 2026-12-02:** the components
   page shipped ahead of the rest, in two PRs (the index, #80; the rail, breadcrumbs and neighbours by
   job, #82) and is live; the restyle-rules-in-CI half of this phase is still open.

Each phase ships behind flags and independently. The showcase can only be produced once phase 1
works.

## Security and testing

- Everything in the generator design's security list, plus theme-message handling: the sandbox
  accepts only a typed `theme` message carrying CSS from a fixed template over validated values,
  never arbitrary CSS from the parent.
- URL import tests, with a stubbed fetch: `localhost`, `127.0.0.1`, `[::1]`, `169.254.169.254`,
  internal suffixes, IP literals, non-443 ports, credentials in the URL, redirects to private
  hosts, oversized HTML or icon, wrong content types, slow responses, and an icon that is an SVG
  with script (must only ever be used as an image).
- Logo extraction with fixtures: strongly coloured, multi-colour, greyscale, mostly-white with a
  small mark, transparent PNG, huge image, SVG.
- Contrast: property tests over brand colours confirm that after adjustment every pair in the
  Kit's matrix passes in light and dark.
- Landing e2e: hero renders with `/api/*` blocked; chip swap; typed generation with a stub;
  theme change repaints inside the sandbox; the theme appears in the copied prompt.
- Performance: hero largest paint at or under 2.5 s (p75, mid-range mobile on 4G); theme change
  under 100 ms.
- Conformance: a deliberately non-conforming sample for each rule is rejected by the validator.

## Left to the builder

Models, retrieval design, validator tooling (ESLint in a Worker versus equivalent AST checks),
the exact safelist of utilities, colour quantization algorithm, the font list, the preset
palettes, prompt wording, the showcase generation script and its human-pick interface, panel
layout details, and how to stage the work.

## Decisions made by the product owner (2026-11-18)

- Hero approach A (pre-generated showcase), with typed prompts and ready prompts; the theme
  editor's signature moment is brand-from-anything (logo or URL); URL import is approach A (our
  own Worker fetch).
- **If the cheap model is not good enough, anonymous visitors sign in to generate** (see Typed
  generation) rather than the platform paying for a stronger anonymous model.

## Calls made after the builder check (builder's calls, not agreed with the product owner)

- **Where things live.** The site repository is being prepared to go public and must not depend on
  private builder code, and the hero must work with the builder down. So: the **sandbox runtime
  bundle (Kit + React + the loader) and the sandbox origin are built and served from the site
  side** from public packages only; **showcase artifacts are committed in the site repository** as
  data; and the **conformance validator is a public module** that depends only on the Kit
  (`registry.json`, the Kit's ESLint rules, the safelist). It is implemented once and consumed by
  the site CI gate and by the builder at the same `KIT_VERSION`, so the two cannot drift. The
  builder keeps what is private: model calls, admission, quotas, URL lookup, the safety validator
  and the evaluation harness. Where the shared validator is published (a new subpath of
  `@revido/kit` versus a small separate public package) is the builder's call; a new public Kit
  subpath adds to the package's API surface and needs an explicit review.
- **Refresh, not regeneration, per release** (see Showcase): revalidate and regenerate only the
  pages that fail.
- **The existing brand guide is extended, not replaced or duplicated (re-baselined).** The site
  has `BrandGuide`, `BrandGuideDialog`, `BrandHero`, `themeFromGuide`, `brandPromptSuffix` and a
  `revido-kit-brand` entry in `localStorage`. They stay the one model and the one editor; the
  imports and presets in this design write into the same guide. Stored guides keep working: the
  schema only grows. There is one prompt-context path, `brandPromptSuffix`.
- **Hero poster.** Each showcase page also has a pre-rendered image (made when the page is
  authored) shown instantly and swapped for the live sandbox when it is ready, so first paint does
  not wait for the sandbox runtime. The 2.5 s largest-paint figure is a measured target with an
  alert, not a release blocker in the first version.
- **What the theme restyles.** The generated page in the sandbox and the brand studio's own live
  preview, not the surrounding site chrome, which stays Revido. (The brand hero's "try a preset on
  this site" stage already works this way; whole-site themeing stays a non-goal.)

## Still needs the product owner

- The final ready-prompt and showcase list, the five new preset names (the existing three are
  Orbit, Grove and Ember), and which fonts to offer.
- The daily URL-lookup limits above are proposals.
- Re-baseline calls to confirm: keep `RevosShowcase` as the hero and put the generated showcase in
  the builder's empty state; extend the existing brand studio instead of building a new panel; the
  sandbox theme message is a projection of `BrandGuide`.
