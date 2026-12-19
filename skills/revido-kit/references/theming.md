# Theming

The Kit is themed with CSS variables generated from one theme input. Components
read semantic tokens; light and dark values switch per mode.

## Theme input

```ts
import { createTheme, revidoTheme } from "@revido/kit/tokens";

const acme = createTheme({
  name: "acme",
  colors: { brand: "#16A34A" },
  font: { sans: '"Geist", system-ui, sans-serif', features: "normal" },
});
```

- `createTheme` derives a client theme from the Revido defaults; override only
  what the brand needs (usually `colors.brand`, sometimes `colors.gray` and
  `font`).
- A color is a hex string or `{ l, c, h }` OKLCH channels. The Kit generates a
  12-step scale per color (20 for gray), emitted as `--brand-500` and Tailwind
  utilities such as `bg-brand-500`.
- Set `font.features: "normal"` when the client typeface lacks Inter's
  `cv11`/`ss01`.
- Contrast tests enforce the WCAG AA matrix for any brand color.

## Applying a theme

- **Whole app:** build the token/theme CSS from the theme and import
  `@revido/kit/css` (tokens, theme, plugins, class scanning). Dark mode is the
  `.dark` class on an ancestor; render `<ThemeScript />` (or inline
  `getColorModeScript()`) from `@revido/kit/next/theme-script` inside `<head>`
  for FOUC-free `light | dark | system` hydration sync.
- **A subtree or preview:** use a snapshot and `KitThemeScope` so portalled
  overlays keep the scoped theme.

```tsx
import { KitThemeScope } from "@revido/kit";
import { createKitThemeSnapshot, createTheme } from "@revido/kit/tokens";

const theme = createKitThemeSnapshot(createTheme({ name: "acme", colors: { brand: "#16A34A" } }), "dark");

<KitThemeScope theme={theme}><Workspace /></KitThemeScope>;
```

Serialize the snapshot with a project and load it into the same scope in the
downloaded app.

## Token layers

1. **Semantic tokens** - the only layer components use: `background`,
   `background-raised`, `foreground`, `foreground-secondary`, `border`,
   `primary`, `destructive`, `success`, plus chart scales.
2. **Scale steps** - `--brand-500` and friends; reserved for charts and
   illustrations, guarded by lint.
3. **Utilities** - `bg-background-*`, `text-foreground-*`, `border-*`,
   `rounded-*`, `shadow-*`, `z-*`.

Never hard-code hex, palette colors or arbitrary px in app code; use the
semantic utility. `@revido/kit/tokens.json` lists every token with light/dark
values.

## Fonts

```tsx
// Next.js app/layout.tsx
import { revidoFont } from "@revido/kit/next/font";
<html className={revidoFont.variable}>
```

```css
/* Vite, Remix, Astro … */
@import "@revido/kit/css/fonts.css";
```

Never load Inter from Google Fonts or Fontsource: those builds drop `cv11` and
`ss01`, which the Revido look depends on.

## Rules

- Theme through `createTheme` and semantic tokens; do not restyle components.
- Keep light and dark modes both contrast-checked.
- One theme per surface: a scoped `KitThemeScope` wins inside its subtree.
