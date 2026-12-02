# Sandbox and Kit-conformance foundation — Implementation Plan (plan 1 of 5)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A safe, version-locked browser sandbox that renders model-written Kit code, plus a validator that rejects code that does not follow the Kit. Together they are what the generator, the showcase and the theme editor all stand on.

**Architecture:** Generated code is TSX text. The page transpiles it with Sucrase (the host is not the security boundary), then sends the JavaScript over a typed `postMessage` protocol into a `sandbox="allow-scripts"` iframe (no `allow-same-origin`, strict CSP) that holds a prebuilt Kit + React runtime and imports the module from a Blob URL through an import map. Themes cross the boundary as validated values, never CSS; the frame builds the CSS itself from those values with the site's `themeFromGuide` and the Kit's `renderThemeCss`, so the live brand studio and the sandbox share one mapping. A pure validator parses the TSX with `@babel/parser` and checks it against the Kit's own `registry.json` and the Kit's exported restyle and restriction rules.

**Tech Stack:** Next 16 static export, React 19.3, TypeScript, Vitest (jsdom docblock for React), Playwright, Tailwind 4 via the PostCSS API, esbuild (bundling), Sucrase, `@babel/parser`.

**Spec:** `docs/superpowers/specs/2026-11-18-kit-showcase-design.md` (extends `2026-11-18-ai-page-generation-design.md`). This plan covers the spec's "Sandboxed preview" and "Following the Kit (conformance)" sections and the sandbox half of "Where things live". It does **not** cover: model calls, admission, tiers, URL import (builder repo), the showcase pages and the builder's empty state (plan 3), brand-editor extensions and imports (plan 4), or the site cleanup (plan 5). Plan 2 is the builder's generator.

**Re-baselined 2026-12-02** against the chat-first site (Kit 0.15.1, `staging` at `3dae07c`); the spec's "Re-baseline" section is the delta. What changed for this plan: the theme that crosses into the sandbox is a validated projection of the site's existing `BrandGuide` (`site/src/features/brand/brand-model.ts`) and the frame builds CSS with the same `themeFromGuide`, instead of a bespoke `{brand, radius, density, font, mode}` schema. Tasks 4 and 6 are edited to match; Tasks 1 to 3, 5 and 7 to 9 are unchanged. Nothing here touches the shipped home, the brand studio or the builder workspace: the sandbox is new, unused code until plan 3 wires it into the builder's empty state.

## Global Constraints

- Branch off `staging`; all work in `Revido-LLC/revido-kit` under `site/` (plus `docs/`). No builder code. No new public Kit export: the validator lives in `site/src/features/conformance/` and imports nothing from the rest of the site, so it can be lifted into a package later.
- Kit version lockstep: the sandbox runtime is built from the site's installed `@revido/kit`; the frame reports its Kit version and the host rejects a mismatch.
- Sandbox: `sandbox="allow-scripts"` only, **never** `allow-same-origin`; CSP inside the frame `default-src 'none'`, scripts `'self' blob:`, `connect-src 'none'`, images `data:` only, no `unsafe-eval`; host and frame exchange only the typed messages in `protocol.ts`; frame checks `event.source === window.parent`, host checks `event.source === iframe.contentWindow`.
- Imports allowed in generated code: `@revido/kit`, `react`, `react/jsx-runtime`, `lucide-react`, `motion/react`. Nothing else.
- Reuse, do not reimplement, the Kit's rules: `findRestyle`, `classifyClass`, `designRestrictions` from `@revido/kit/eslint`; components and props from `@revido/kit/registry.json`.
- No runtime Tailwind compiler in the sandbox: its CSS is compiled at build time from the Kit plus the closed safelist.
- Pin new dependencies to exact versions (the repo pins exactly); use `pnpm view <pkg> version` and pick the current release.
- Generated build output (`site/public/sandbox/`) is git-ignored and produced by the site's `prebuild` and `predev`.

## Review Focus

Failure modes the tasks' main tests do not cover, each pinned by a test in the task that owns it:

1. A hostile or malformed message (wrong type, huge payload, non-object, extra fields) reaches the frame or the host: ignored, never crashes either side (Tasks 4, 7, 8).
2. Generated code that throws while importing or while rendering: the host gets an `error` message and stays usable; the next `render` works (Task 8).
3. A theme message tries to inject CSS (a `brand` such as `red;} body{display:none`, an unlisted font): rejected, nothing applied (Tasks 4, 8).
4. The validator rejecting valid Kit usage: every documented example in the registry conforms, or is on a named exception list with a reason (Task 3).
5. Kit version skew between host and frame: the host reports `version-mismatch` instead of rendering (Tasks 4, 7).

## File structure

- `site/src/features/conformance/` — `types.ts`, `registry-index.ts`, `safelist.ts`, `classes.ts`, `validate.ts` (+ tests). Pure TS.
- `site/src/features/sandbox/` — `protocol.ts`, `transpile.ts`, `sandbox-frame.tsx` (host component), `frame/entry.tsx` (frame runtime), `frame/frame.html.ts` (template) (+ tests).
- `site/scripts/build-sandbox.mjs` — builds `site/public/sandbox/` (vendor ESM modules, `frame.js`, `frame.html`, `kit.css`).
- `site/scripts/check-conformance.ts` — CLI over files.
- `site/public/_headers`, `site/next.config.ts` (dev-only CORS for `/sandbox/*`), `site/package.json`, `.gitignore` — edits.
- `site/e2e/sandbox.spec.ts` — boundary and protocol e2e.

---

### Task 1: Registry index and import, element and prop conformance

**Files:**
- Create: `site/src/features/conformance/types.ts`, `registry-index.ts`, `validate.ts`
- Test: `site/src/features/conformance/validate.test.ts`
- Modify: `site/package.json` (add `@babel/parser`, exact)

**Interfaces:**
- Produces:
  - `type Violation = {code: ViolationCode; message: string; line: number; column: number}`; `type ViolationCode = 'parse-error' | 'disallowed-import' | 'unknown-component' | 'unknown-prop' | 'spread-props' | 'inline-style' | 'dynamic-class' | 'restricted-class' | 'class-not-allowed' | 'restyle'`.
  - `type ConformanceReport = {ok: boolean; violations: Violation[]; kitComponents: string[]}`.
  - `buildRegistryIndex(registry: {components: {component: string; props?: {name: string}[]; subcomponents?: unknown}[]}): RegistryIndex`; `RegistryIndex = {has(name: string): boolean; hasProp(name: string, prop: string): boolean}`. Component names plus subcomponent names are known; a component with no listed props accepts any prop (documented in a comment).
  - `validatePage(source: string, options?: {registry?: RegistryIndex}): ConformanceReport` (default registry built from `@revido/kit/registry.json`).

- [ ] **Step 1: Write the failing tests** in `validate.test.ts`. First assert the registry premise (`Button` exists in the index; read a real `Button` prop name from `registry.json` in the test so fixtures never hard-code a prop that may not exist). Then cases, each with the exact `code` and a 1-based `line`:
  - a small valid page (`import {Button, Heading} from '@revido/kit'`, a `Button` with a real prop, a `div`) → `ok: true`, `kitComponents` equals `['Button','Heading']`.
  - `import fs from 'node:fs'` and `import x from 'https://evil.test/x.js'` → `disallowed-import`.
  - `import {FancyButton} from '@revido/kit'` used as `<FancyButton/>` → `unknown-component`.
  - `<Button notAProp="x"/>` → `unknown-prop`; `data-testid`, `aria-label`, `key`, `children`, `className`, `id` never flagged as unknown.
  - `<Button {...props}/>` → `spread-props` (a spread cannot be checked); a spread on a plain `div` is allowed.
  - `<div style={{color:'red'}}/>` and `<Button style={...}/>` → `inline-style`.
  - source that does not parse → one `parse-error` with its line, no throw.
  - `export default function Page(){...}` required: a file without a default export of a function → `parse-error` with message `missing default export`.
- [ ] **Step 2: Run** `pnpm --filter @revido-kit/site exec vitest run src/features/conformance/validate.test.ts`. Expected: FAIL, modules not found.
- [ ] **Step 3: Implement `buildRegistryIndex` and `validatePage` in `registry-index.ts` and `validate.ts`** with `@babel/parser` (`sourceType: 'module'`, plugins `jsx`, `typescript`, `errorRecovery: false`) and a small recursive AST walker (no `@babel/traverse`). Track Kit imports by local binding (handle `import {Button as B}`). Cap input at 64 KB (`parse-error: too large`).
- [ ] **Step 4: Run** the test file. Expected: PASS.
- [ ] **Step 5: Commit** `feat(site): registry index and component/prop conformance`.

### Task 2: className conformance and the safelist

**Files:**
- Create: `site/src/features/conformance/safelist.ts`, `classes.ts`
- Modify: `site/src/features/conformance/validate.ts` (call `checkClassNames`)
- Test: `site/src/features/conformance/classes.test.ts`

**Interfaces:**
- Consumes: `Violation`, `validatePage` internals from Task 1; from `@revido/kit/eslint`: `findRestyle(component, classes)`, `designRestrictions` (`{pattern, message}[]`, regex source strings).
- Produces:
  - `SAFELIST_FAMILIES`: the declared families of plain-element utilities (layout `flex|grid|inline-flex|items-*|justify-*|gap-*|flex-*|grid-cols-*|col-span-*`, spacing `p*-*|m*-*|space-*`, sizing `w-*|h-*|min-*|max-*|size-*` over the Tailwind scale plus `full|screen|fit|auto|px`, and `max-w-*` named sizes, typography `text-xs…text-3xl|font-*|leading-*|tracking-*|truncate`, shape `rounded-*|border|border-*|overflow-*`, and the Kit's semantic colour utilities `bg-*|text-*|border-*` over semantic tokens only: `background|card|muted|primary|…` taken from the Kit's token names, never palette steps).
  - `safelistClasses(): string[]` (every concrete class, expanded) and `isSafelisted(token: string): boolean` (handles variant prefixes `sm: md: lg: dark: hover: focus-visible:`).
  - `type ClassNameValue = {kind: 'absent'} | {kind: 'static'; value: string} | {kind: 'dynamic'}`.
  - `checkClassNames(element: {name: string; isKit: boolean; className: ClassNameValue; line: number; column: number}): Violation[]` inside `classes.ts`, called by `validatePage` for each JSX element.

- [ ] **Step 1: Write the failing tests** in `classes.test.ts`:
  - On a Kit element, `className="w-full mt-4"` passes; `className="bg-red-500"` → `restricted-class` (pattern from `designRestrictions`); `className="text-lg font-bold"` on `Button` → `restyle` (from `findRestyle`) with the Kit's hint.
  - On a plain `div`, `className="flex gap-4 p-6"` passes; `className="bg-red-500"` → `restricted-class`; `className="bg-[#ff0000]"` → `restricted-class`; `className="gap-[13px]"` → `restricted-class`; `className="skew-x-12"` (valid Tailwind, not safelisted) → `class-not-allowed`.
  - `className={cls}`, `className={`a ${b}`}`, `className={cond ? 'a' : 'b'}` → `dynamic-class`; `className={'flex gap-2'}` and a template literal with no expressions pass.
  - Every class from `safelistClasses()` passes every `designRestrictions` pattern (no raw colours or arbitrary values leak in) and `safelistClasses().length` is greater than 200 and below 5000.
  - Variant prefixes: `md:flex` passes, `md:bg-red-500` fails.
- [ ] **Step 2: Run** the file. Expected: FAIL.
- [ ] **Step 3: Implement** `safelist.ts` (families declared as data; both `safelistClasses` and `isSafelisted` derive from them so the CSS build and the validator cannot disagree) and `classes.ts`; wire into `validate.ts`.
- [ ] **Step 4: Run** `vitest run src/features/conformance`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(site): className conformance with the Kit's restyle rules and a closed safelist`.

### Task 3: The validator accepts the Kit's own documented examples

**Files:**
- Test: `site/src/features/conformance/registry-examples.test.ts`
- Modify (only if needed): `safelist.ts`; create `site/src/features/conformance/example-exceptions.ts`

**Interfaces:**
- Consumes: `validatePage`; `@revido/kit/registry.json` (`components[].examples[]`, read the field names that hold example source from the file) and the examples the Kit exposes for the site (`@revido/kit/examples` if the registry's examples carry no source).
- Produces: `EXAMPLE_EXCEPTIONS: Record<string, string>` mapping an example id to the reason it is exempt (starts empty).

- [ ] **Step 1: Write the failing test.** For every registry example that has TSX source, wrap it into a default-exported page if it is a bare fragment, run `validatePage`, and assert `ok` unless the example id is in `EXAMPLE_EXCEPTIONS`; assert every exception still fails (so stale exceptions are removed) and that the count of validated examples is above 150. Report the violations by example id so failures are actionable.
- [ ] **Step 2: Run** it. Expected: FAIL with a list of false positives.
- [ ] **Step 3: Fix the cause, not the symptom.** For each failure decide: a safelist family is missing (add it, with a test in `classes.test.ts`), a validator bug (fix it, with a test in the owning task's file), or a genuinely non-conforming Kit example (add it to `EXAMPLE_EXCEPTIONS` with a reason and note it in the PR description for the Kit team). Do not loosen a rule just to pass.
- [ ] **Step 4: Run** `vitest run src/features/conformance`. Expected: PASS.
- [ ] **Step 5: Commit** `test(site): the validator accepts the Kit's documented examples`.

### Task 4: Sandbox protocol and theme validation

**Files:**
- Create: `site/src/features/sandbox/protocol.ts`, `site/src/features/sandbox/theme-values.ts`
- Test: `site/src/features/sandbox/protocol.test.ts`, `site/src/features/sandbox/theme-values.test.ts`

**Interfaces:**
- Produces:
  - `type HostMessage = {type: 'render'; id: number; js: string} | {type: 'theme'; theme: ThemeValues}`; `type FrameMessage = {type: 'ready'; kitVersion: string} | {type: 'rendered'; id: number} | {type: 'error'; id: number | null; message: string} | {type: 'resize'; height: number}`.
  - `type ThemeValues = {brand: string; gray: string; error: string; warning: string; success: string; info: string; radiusControl: number; radiusCard: number; radiusDialog: number; density: 'compact' | 'balanced' | 'comfortable'; fontSans: FontKey; mode: 'light' | 'dark'}`, where each colour is `''` (use the Kit default) or a `#RRGGBB` hex, and `FontKey = 'inter' | 'system' | 'georgia' | 'mono'` with `FONT_STACKS: Record<FontKey, string>` (self-contained stacks; the frame has no access to the site's font variables, so site typefaces outside this list map to `system`).
  - `themeValuesFromGuide(guide: BrandGuide, mode: 'light' | 'dark'): ThemeValues` in `site/src/features/sandbox/theme-values.ts` (host side): copies the matching `BrandGuide` fields, maps `fontSans` through the allow-list, and falls back to defaults for anything the guide leaves empty.
  - `parseHostMessage(data: unknown): HostMessage | null`, `parseFrameMessage(data: unknown): FrameMessage | null`, `parseThemeValues(data: unknown): ThemeValues | null`, `MAX_JS_BYTES = 262144`.

- [ ] **Step 1: Write the failing tests:** each parser returns `null` for `undefined`, strings, arrays, objects with an unknown `type`, a `render` with a non-integer `id` or a non-string `js` or a `js` over `MAX_JS_BYTES`, a `resize` with `NaN`, negative or over-4000 height; `parseThemeValues` accepts `{brand:'#16A34A', gray:'', error:'', warning:'', success:'', info:'', radiusControl:6, radiusCard:8, radiusDialog:10, density:'balanced', fontSans:'inter', mode:'dark'}` and returns `null` for `brand: 'red;} body{display:none'`, `brand: 'javascript:1'`, `gray: 'url(x)'`, a semantic colour that is not `''` or six-digit hex, any radius of `99` or `-1` (allowed range 0 to 32), `fontSans: 'comic-sans'`, `mode: 'sepia'`; a three-digit hex brand is accepted and normalised to six digits; extra fields are dropped from the result (strict allow-list copy); a `ready` message with a non-string `kitVersion` is `null`. Also test `themeValuesFromGuide`: `DEFAULT_GUIDE` yields all-empty colours and the guide's radii; a guide with `fontSans: 'bricolage'` maps to `'system'` and with `'inter'` stays `'inter'`; the result always passes `parseThemeValues` (round trip) for the three shipped directions in both modes.
- [ ] **Step 2: Run** the file. Expected: FAIL.
- [ ] **Step 3: Implement** the parsers as pure functions; build results from explicit field reads, never by spreading input.
- [ ] **Step 4: Run** the file. Expected: PASS.
- [ ] **Step 5: Commit** `feat(site): typed sandbox protocol with strict message and theme validation`.

### Task 5: TSX to JavaScript in the host

**Files:**
- Create: `site/src/features/sandbox/transpile.ts`
- Test: `site/src/features/sandbox/transpile.test.ts`
- Modify: `site/package.json` (add `sucrase`, exact, as a dependency: it ships to the browser)

**Interfaces:**
- Produces: `transpilePage(source: string): {ok: true; js: string} | {ok: false; error: string}`.

- [ ] **Step 1: Write the failing tests:** JSX plus a type annotation compiles; the output imports from `react/jsx-runtime` (automatic runtime) and keeps the Kit import as written; a syntax error returns `{ok:false}` with a message and never throws; input over 64 KB returns `{ok:false}`; output is below `MAX_JS_BYTES` for a realistic fixture page.
- [ ] **Step 2: Run** it. Expected: FAIL.
- [ ] **Step 3: Implement `transpilePage`** with Sucrase `transform(source, {transforms: ['typescript','jsx'], jsxRuntime: 'automatic', production: true})`.
- [ ] **Step 4: Run** it. Expected: PASS.
- [ ] **Step 5: Commit** `feat(site): transpile generated TSX in the host`.

### Task 6: Sandbox build, frame runtime and headers

**Files:**
- Create: `site/scripts/build-sandbox.mjs`, `site/src/features/sandbox/frame/entry.tsx`, `site/src/features/sandbox/frame/frame.html.ts`
- Test: `site/src/features/sandbox/build-sandbox.test.ts`
- Modify: `site/package.json` (`build:sandbox` script; `prebuild` and `predev` run it; devDependencies `esbuild`, `postcss`), `site/public/_headers`, `site/next.config.ts`, `.gitignore`, `site/src/features/studio/security-headers.test.ts`

**Interfaces:**
- Consumes: `parseHostMessage`, `FONT_STACKS`, `ThemeValues`, `FrameMessage` (Task 4); `safelistClasses` (Task 2); `themeFromGuide`, `DEFAULT_GUIDE` and the `BrandGuide` type from `site/src/features/brand/brand-model.ts` (shipped; the frame bundle imports only this pure module and `@revido/kit/tokens`, never the dialog or hero components); `renderThemeCss` from `@revido/kit/tokens`.
- Produces: files under `site/public/sandbox/`: `frame.html` (import map for `react`, `react/jsx-runtime`, `react-dom/client`, `@revido/kit`, `lucide-react`, `motion/react`; CSP `<meta>`; a `kit-version` meta), `frame.js`, `vendor/*.js` (ESM), `kit.css`.

Frame runtime behaviour (`entry.tsx`), in order: send `{type:'ready', kitVersion}`; on a valid `render`, import the module from a Blob URL, mount its default export inside an error boundary in a React root (replacing the previous one), send `rendered` or `error`; on a valid `theme`, rebuild a `BrandGuide` from the values (`{...DEFAULT_GUIDE, ...values}` with `fontSans` replaced by its `FONT_STACKS` entry), build the theme with `themeFromGuide`, set one `<style id="kit-theme">` from `renderThemeCss`, and toggle the `dark` class for `mode`; a `ResizeObserver` on the root sends `resize`; messages whose `event.source` is not `window.parent` or that fail the parsers are ignored; an uncaught error or unhandled rejection becomes an `error` message.

- [ ] **Step 1: Write the failing build test** (`build-sandbox.test.ts`, runs the build in a temp output directory via an exported `buildSandbox({outDir})`): the expected files exist; `frame.html` contains the CSP meta with `default-src 'none'`, `script-src 'self' blob:` plus one `'sha256-…'` source that equals the SHA-256 of the inline import map's exact text (an inline import map is blocked without it), `connect-src 'none'`, no `unsafe-eval` and no `unsafe-inline` script; its `kit-version` meta equals `@revido/kit/package.json`'s version; every class from `safelistClasses()` appears as a selector in `kit.css`; no network-fetching string (`http://`, `https://`) in `frame.html`. Extend `security-headers.test.ts`: `/sandbox/*` has `Access-Control-Allow-Origin: *`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer` and an immutable cache for `/sandbox/vendor/*`.
- [ ] **Step 2: Run** them. Expected: FAIL.
- [ ] **Step 3: Implement `buildSandbox`** in `build-sandbox.mjs`: esbuild bundles each vendor module as ESM from the site's installed packages and `frame.js` from `entry.tsx` (externals resolved by the import map, not bundled twice); compile `kit.css` with the PostCSS API and `@tailwindcss/postcss` from `@import "tailwindcss"; @import "@revido/kit/css";` plus an `@source inline(...)` list generated from `safelistClasses()` and no other `@source` for site code; write `frame.html` from `frame.html.ts`. In `next.config.ts`, add dev-only `headers()` for `/sandbox/:path*` with `Access-Control-Allow-Origin: *` (production uses `_headers`). Add the `/sandbox/*` rules to `_headers`. Ignore `site/public/sandbox/` in git.
- [ ] **Step 4: Run** `pnpm --filter @revido-kit/site exec vitest run src/features/sandbox src/features/studio/security-headers.test.ts`, then `pnpm --filter @revido-kit/site build:sandbox` and open `site/public/sandbox/frame.html` listing. Expected: PASS; the files exist.
- [ ] **Step 5: Commit** `feat(site): prebuilt version-locked sandbox runtime`.

### Task 7: The host component

**Files:**
- Create: `site/src/features/sandbox/sandbox-frame.tsx`
- Test: `site/src/features/sandbox/sandbox-frame.test.tsx` (jsdom docblock)

**Interfaces:**
- Consumes: `HostMessage`, `FrameMessage`, `parseFrameMessage`, `parseThemeValues`, `ThemeValues` (Task 4); `kitPackage.version`.
- Produces: `SandboxFrame(props: {js: string | null; theme?: ThemeValues; title: string; src?: string; onRendered?(): void; onError?(message: string, kind: 'runtime' | 'sandbox-unavailable' | 'version-mismatch'): void; onResize?(height: number): void})`; default `src='/sandbox/frame.html'`. Renders `<iframe sandbox="allow-scripts" referrerPolicy="no-referrer" title=... style height>`.

- [ ] **Step 1: Write the failing tests:** the iframe has `sandbox` exactly `allow-scripts` (assert it never contains `allow-same-origin`); a message whose `event.source` is not the iframe's `contentWindow` is ignored; nothing is posted before `ready`; after `ready` with the matching version, the latest `js` is posted as one `render` message and a changed `js` posts a new `render` with a higher `id`; a `theme` prop is passed through `parseThemeValues` and an invalid one is not posted; `ready` with a different `kitVersion` calls `onError(..., 'version-mismatch')` and posts nothing; no `ready` within 10 s (fake timers) calls `onError(..., 'sandbox-unavailable')`; an `error` message calls `onError(message, 'runtime')`; `resize` heights are clamped to 120 to 4000 and forwarded; an unknown message shape is ignored.
- [ ] **Step 2: Run** it. Expected: FAIL.
- [ ] **Step 3: Implement `SandboxFrame`** (post with target origin `'*'`, which is required for an opaque-origin frame; the `event.source` check is the authentication).
- [ ] **Step 4: Run** it. Expected: PASS.
- [ ] **Step 5: Commit** `feat(site): SandboxFrame host component`.

### Task 8: Boundary and protocol e2e

**Files:**
- Create: `site/e2e/sandbox.spec.ts`
- Modify: `site/package.json` only if the e2e needs the sandbox build before `next dev` (it already runs through `predev`)

**Interfaces:**
- Consumes: the built sandbox (Task 6), `transpilePage` (Task 5), `parseFrameMessage` (Task 4).

Harness: `page.goto('/')`, then in the page create an iframe `sandbox="allow-scripts"` with `src='/sandbox/frame.html'`, collect `message` events from it into `window.__msgs`, and post messages with `postMessage(x,'*')`. Page code under test is transpiled in the test with `transpilePage`. Probe pages post their results to `window.parent` themselves.

- [ ] **Step 1: Write the failing tests** (one `test` each):
  - `renders a Kit page`: a page with a `Button` labelled "Hello sandbox" produces `ready` then `rendered`; the frame (`page.frame({url: /frame.html/})`) contains the text; a `resize` with a height above 0 arrives.
  - `a later render replaces the page`, and `a page that throws while rendering reports error and the next render still works`; `a module that throws at import time reports error and the next render still works`.
  - `fetch is blocked`: a probe page's `fetch('/')` rejects; `XMLHttpRequest`, `new WebSocket` and `new Image().src` to a local URL never produce a request (`page.on('request')` sees none for the probe URL).
  - `no storage or cookies`: `document.cookie` read and `localStorage.getItem` throw a `SecurityError` (reported by the probe).
  - `cannot reach the parent`: `window.parent.document` and `window.top.location.href` throw; assigning `window.top.location` does not navigate the parent (its URL is unchanged after a moment).
  - `no eval or dynamic code`: `eval('1')`, `new Function('return 1')`, `import('https://example.com/x.js')` and `import('/sandbox/frame.js')` of a non-allowed external all fail.
  - `hostile messages are ignored`: send `42`, `'render'`, `{type:'render', id:'x', js:1}`, `{type:'render', id:1, js:'x'.repeat(300000)}`, a `theme` whose `brand` is `'red;} body{display:none'` (other fields valid); the frame stays responsive (a valid render afterwards still succeeds) and the body is not hidden.
  - `a valid theme restyles the page`: send a full valid `ThemeValues` (from `themeValuesFromGuide(DEFAULT_GUIDE, 'light')` with `brand:'#16A34A'`), then `frame.evaluate` reads the computed `--primary` (or the Kit's brand token) and it differs from before; `mode:'dark'` adds the `dark` class.
- [ ] **Step 2: Run** `pnpm --filter @revido-kit/site test:e2e -- sandbox.spec.ts`. Expected: FAIL on the first missing behaviour; if a probe unexpectedly **succeeds** (a boundary is open), stop and fix Task 6, do not weaken the test.
- [ ] **Step 3: Make it pass by fixing the frame or the build** (CSP, headers, sandbox attribute), never by changing a negative test into a positive one. Record any boundary that needed a fix as a comment in the test.
- [ ] **Step 4: Run** the spec three times to check for flakiness. Expected: PASS each time.
- [ ] **Step 5: Commit** `test(site): sandbox boundary and protocol e2e`.

### Task 9: Conformance CLI, CI wiring and docs

**Files:**
- Create: `site/scripts/check-conformance.ts`
- Test: `site/src/features/conformance/check-conformance.test.ts`
- Modify: `site/package.json` (`check:conformance`), `docs/releases.md`

**Interfaces:**
- Consumes: `validatePage` (Tasks 1-3).
- Produces: `checkFiles(paths: string[]): Promise<{file: string; report: ConformanceReport}[]>` exported from the script; CLI `pnpm --filter @revido-kit/site check:conformance <files...>` exits 1 and prints `file:line:col code message` per violation.

- [ ] **Step 1: Write the failing test:** `checkFiles` on a conforming and a non-conforming fixture file returns `ok` true and false respectively with the expected codes; the CLI wrapper exits 1 for the bad file and 0 for the good one (spawn it with `tsx`).
- [ ] **Step 2: Run** it. Expected: FAIL.
- [ ] **Step 3: Implement `checkFiles` and the CLI.** In `docs/releases.md` add a short "Sandbox bundle" note under "Shipping kit.revido.co": the bundle is rebuilt from the site's installed Kit by `prebuild`, the frame refuses a Kit version mismatch, and showcase pages will be re-validated by this check from plan 3 on.
- [ ] **Step 4: Run** the whole suite: `pnpm --filter @revido-kit/site test`, `pnpm --filter @revido-kit/site typecheck`, `pnpm --filter @revido-kit/site lint`, `pnpm --filter @revido-kit/site build`, then the e2e: `pnpm --filter @revido-kit/site test:e2e`. Expected: all PASS; the production export contains `out/sandbox/frame.html` and `out/sandbox/kit.css`.
- [ ] **Step 5: Commit** `feat(site): conformance CLI and sandbox release notes`; open the PR into `staging` and confirm CI is green before merging.

---

## Not in this plan (written when reached, because they consume this plan's interfaces)

- **Plan 2 — builder generator v2** (private builder repo): phase 0 pipeline reconciliation, model calls, retrieval, safety validation, repair loop, evaluation harness, tiers and sign-in.
- **Plan 3 — showcase pages and the builder's empty state:** the showcase authoring script, stored pages and poster images, ready prompts filling the preview pane from stored code, the "sign in to generate" mode. (Re-baselined: the home hero and the builder workspace already ship; this plan changes only what the builder shows before the first prompt.)
- **Plan 4 — brand editor extensions:** presets grown from the three shipped directions, colour and logo import, contrast adjustment, the URL import endpoint (builder), handoff and share links, all writing into the existing `BrandGuide` and editor.
- **Plan 5 — site cleanup:** enable the Kit's restyle ESLint rules in the site's CI and fix what they find. The components page redesign is its own spec and plan (`2026-12-02-components-page-design.md`) and does not depend on plans 1 to 4.
