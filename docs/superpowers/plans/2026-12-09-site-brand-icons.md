# Site Brand Icons Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every surface that shows the Revido mark on kit.revido.co uses Revido blue with a white R, and the site ships a complete icon set (Apple, manifest 192/512/maskable) plus a home share card that previews the builder.

**Architecture:** `RevidoMark` gains a `tone` prop; the site chrome uses the fixed brand tone while in-product demos keep following the theme. `scripts/generate-brand-assets.mjs` remains the single generator for every raster asset. `src/app/manifest.ts` serves the web app manifest through Next's metadata route.

**Tech Stack:** Next.js app router metadata files, React, Playwright Chromium (asset rendering), Vitest.

**Spec:** `docs/superpowers/specs/2026-12-09-site-brand-icons-design.md`

## Global Constraints

- Revido blue is `#3447cf`; the R on it is `#ffffff`.
- The mark path comes from `MARK_PATH` in `site/src/features/brand/revido-mark.tsx`, unchanged.
- Home-page product demos (`revos-showcase.tsx`, `project-workspace.tsx`) keep the theme-following mark: they demonstrate theming.
- Never commit `site/src/generated/preview-map.ts`.

## Review Focus

- Dark colour scheme: the header R must stay white, not take the near-black page background.
- Maskable icon: the R must sit inside the central 80% circle so Android masks never clip it.
- Manifest icon URLs must resolve to files that exist in the static export (`out/`).
- iOS caches `apple-icon.png` by URL; Next's hashed query string must change when the file does.
- The share card is 1200x630 and the preview panel must not crowd the headline.

---

### Task 1: Brand tone for the site chrome mark

**Files:**
- Modify: `site/src/features/brand/revido-mark.tsx`
- Modify: `site/src/features/navigation/site-shell.tsx` (header and footer marks)
- Modify: `site/src/app/globals.css:43` (`.brand-mark` no longer sets `color`)
- Test: `site/src/features/brand/brand-assets.test.ts`

**Interfaces:**
- Produces: `RevidoMark({size?, title?, className?, tone?: 'theme' | 'brand'})`, default `'theme'`. `'brand'` renders disc `#3447cf`, R `#ffffff`. Exports `REVIDO_BLUE = '#3447cf'`.

- [ ] Write failing tests: `renderToStaticMarkup(<RevidoMark tone="brand"/>)` contains `fill="#3447cf"` and `fill="#ffffff"` and not `var(--background)`; the default still contains `currentColor`; `site-shell.tsx` passes `tone="brand"` twice; `globals.css` `.brand-mark` rule contains no `--primary`.
- [ ] Run `pnpm --filter @revido-kit/site exec vitest run src/features/brand` — expect FAIL.
- [ ] Implement, run again — expect PASS. Commit.

### Task 2: Complete icon set, manifest and share card

**Files:**
- Modify: `site/scripts/generate-brand-assets.mjs`
- Create: `site/src/app/manifest.ts`
- Create (generated): `site/public/icon-192.png`, `site/public/icon-512.png`, `site/public/icon-maskable-512.png`
- Regenerate: `site/src/app/apple-icon.png`, `opengraph-image.png`, `twitter-image.png`
- Test: `site/src/features/brand/brand-assets.test.ts`

**Interfaces:**
- Produces: `manifest(): MetadataRoute.Manifest` with `name: 'Revido Kit'`, `short_name: 'Revido Kit'`, `start_url: '/'`, `display: 'standalone'`, `theme_color: '#3447cf'`, `background_color: '#fdfcfa'`, icons `/icon-192.png` (192, any), `/icon-512.png` (512, any), `/icon-maskable-512.png` (512, maskable).

- [ ] Write failing tests: PNG sizes for the three new icons; apple icon corner pixel is blue (full bleed); maskable corner pixel is blue and the R lies within the central 80% (pixels outside radius 0.4·512 from centre are all blue); every manifest icon `src` exists under `site/public`; manifest `theme_color` is `#3447cf`.
- [ ] Run — expect FAIL.
- [ ] Update the generator (full-bleed Apple icon, 192/512 transparent disc, maskable full-bleed with the mark scaled to 0.6 of the canvas, preview panel in the card), add `manifest.ts`, run `pnpm exec node scripts/generate-brand-assets.mjs`.
- [ ] Run tests — expect PASS. Look at every generated image. Commit.

### Task 3: Verify and ship

- [ ] `pnpm --filter @revido-kit/site test`, typecheck, and `build:public`; confirm `out/manifest.webmanifest` and the icons exist and the `<head>` links the manifest.
- [ ] Check header and footer in light and dark in the browser.
- [ ] PR to staging.
