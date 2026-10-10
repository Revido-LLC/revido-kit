# Revido Kit

Tokens, themes and React Aria components for the Revido ERP and the client
apps Revido builds: cobalt on warm grays, Inter, an 11px text floor, WCAG 2.2
AA in light and dark. The live reference is the team-only hub at `/design`;
agents read `src/generated/llms.txt` and `src/generated/docs/<component>.md`.

> Inside this monorepo the Kit is consumed as TypeScript source. Publishing
> to private npm is planned for Kit 1.0; the setup below is the same either way.

## Setup

**1. Install** with its peers: `react`, `react-dom` (19), `lucide-react`, `motion`.
Tailwind CSS v4 is assumed for utility classes.

**2. CSS** — once, in your global stylesheet:

```css
@import "tailwindcss";
@plugin "tailwindcss-react-aria-components";

@import "@revido-llc/kit/css/fonts.css";  /* not on Next.js — see Fonts */
@import "@revido-llc/kit/css/tokens.css"; /* every token, light + dark (.dark) */
@import "@revido-llc/kit/css/theme.css";  /* Tailwind @theme mapping (bg-primary, rounded-card, …) */
@import "@revido-llc/kit/css/base.css";   /* font family, Inter features, optical sizing */

@source "../node_modules/@revido-llc/kit/src"; /* let Tailwind see Kit classes */
```

**3. Provider** — wrap the app once so links and `href` buttons use your router:

```tsx
// Next.js (App Router)
import { NextKitProvider } from "@revido-llc/kit/next";
<NextKitProvider>{children}</NextKitProvider>

// Anything else
import { KitProvider } from "@revido-llc/kit";
<KitProvider navigate={(href) => router.push(href)} locale="nl-NL">{children}</KitProvider>
```

Next.js also needs `transpilePackages: ["@revido-llc/kit"]` in `next.config`.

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

`createTheme()` derives a full light + dark token set (with the AA contrast
matrix enforced by tests) from a few inputs: `accent`, `neutral`, `radius`,
`density` and `font`. Only override what the brand needs.

## Developing the Kit

See [CONTRIBUTING.md](./CONTRIBUTING.md). `pnpm --filter @revido-llc/kit dev`
regenerates token CSS on save; `build` regenerates tokens and docs.
