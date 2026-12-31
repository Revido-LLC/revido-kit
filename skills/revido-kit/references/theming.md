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
- Set `font.features: "normal"` when the client typeface lacks Inter's
  `cv11`/`ss01`.
- The Kit picks white or dark text on the brand and keeps text, focus rings and dots
  readable on every page shade. A very light brand, such as amber, still makes a button
  that is faint against the page. `contrastReport(theme)` lists the pairs below WCAG AA;
  the script below prints them.
- `createTheme` throws on a name or a value it does not know, with the place in the message.

## Colors

Choose one to six main colors; the Kit makes the rest of the interface from
them. Often the brand is enough. Never pick a hover, border, tint, text or dark-mode color
yourself. (Category and avatar colors have their own fixed hues.)

| Value | Default | Colors |
|---|---|---|
| `colors.brand` | cobalt | Primary buttons, links, focus, selection, charts |
| `colors.gray` | warm gray | Pages, cards, text, lines. Only its tint counts: `"#7A818D"` makes every gray cool |
| `colors.success`, `.warning`, `.error`, `.info` | green, amber, red, blue | Status text, icons, fills and badges |
| `colors.categories` | eight colors | Optional: up to 8 hex colors for the kinds of things in your app |

- A color is a hex string or `{ l, c, h }` OKLCH channels (`{ hue, chroma }` for the gray).
- Each one becomes a scale like Tailwind's: 12 steps from `25` to `950`, and 20 for gray, from
  `0` (white) to `1000`. They are CSS variables such as `--brand-500` and utilities such as
  `bg-brand-500`.
- Step `500` is your color exactly as you give it. The other steps have a fixed lightness, from
  light to dark, so with a very light or very dark color `500` stands out of order.
- The main button has your own color, also in dark mode
  unless it is too dark to see there.
- Roles such as `primary`, `foreground` or `border` point at a step per mode. Use the role
  (`bg-primary`, `text-foreground-secondary`) in app code, not the step, so dark mode and
  contrast come for free. Steps are for charts and illustrations.
- `scaleEntries(theme)` gives every step as `{ name, value }`.

[kit.revido.co/colors](https://kit.revido.co/colors) shows all scales for any colors, with
what each step is used for. It takes the same address as the theme editor:
`https://kit.revido.co/colors?colors.brand=0F766E`.

## Look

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

`surface.page` and `surface.canvas` have their own steps in each mode, so one number,
as in `page: 0`, is the light one.

Menus and dialogs keep their shadow because they float over other content. In dark
mode field borders never get weaker, so contrast holds.
Avatars, counts, switches, sliders and calendar days stay round in every theme. For
a field beside buttons in a toolbar, set `shape="button"`: it follows `radius.button`.

When someone asks for a softer, flatter, sharper or squarer look, change these
values. Do not add `rounded-*`, `shadow-*` or border classes to Kit components,
do not override `--radius-*` or `--shadow-*` in app CSS, and do not set `shape`
on every Button; `shape` on a Button is for one that must differ from the theme.

## See a theme before you use it

[kit.revido.co/playground](https://kit.revido.co/playground) shows any component in
your theme beside the default, in light and dark, and gives you the theme code. The
address holds the whole view, with each value under its `createTheme` name, so a link
opens exactly what you saw and an agent can open one without clicking:

`https://kit.revido.co/playground?show=button,badge&radius.button=8&shadow.card=0&mode=both`

| Parameter | Value |
|---|---|
| `show` | Component slugs such as `button,date-picker`, or a screen such as `inbox` or `invoice-review` |
| `radius.*`, `shadow.*`, `border.*`, `surface.*`, `frame.*`, `chat.*`, `sidebar.*`, `avatar.color`, `font.labels`, `density`, `colors.*` | Theme values; colors as six hex digits, `colors.categories=7C3AED,0D9488` for a list, `radius.button=pill` for a full pill, `border.strong.dark=1` for one mode, `surface.page=0` for the light step |
| `mode` | `light`, `dark` or `both` |
| `compare` | `0` hides the unchanged Kit |
| `examples` | `1` shows every documented example |
| `bare` | `1` shows only the components, for a screenshot |
| `screen` | `1` shows the first one alone and fills the window with it, like the real app: `?show=inbox&screen=1` |

The page names anything in the address it could not use. For a script, wait for
`[data-playground][data-ready=true]`, then capture each `[data-specimen]`.

Look at the result before you hand a theme over: open that address with your browser
tool, or take a screenshot, in both modes.

## Applying a theme

- **Whole app:** write the theme to a CSS file and import it after
  `@revido/kit/css` (tokens, theme, plugins, class scanning), as shown below. Dark mode is the
  `.dark` class on an ancestor; render `<ThemeScript />` (or inline
  `getColorModeScript()`) from `@revido/kit/next/theme-script` inside `<head>`
  for FOUC-free `light | dark | system` hydration sync.
- **A subtree or preview:** use a snapshot and `KitThemeScope` so portalled
  overlays keep the scoped theme. Its font also needs the Kit's stylesheet on the page
  (`@revido/kit/css`, or `@revido/kit/css/base.css`) and the font's own files.

```js
// scripts/kit-theme.mjs, run with `node scripts/kit-theme.mjs` after a theme or Kit change
import { writeFileSync } from "node:fs";
import { clampToSrgb, contrastReport, createTheme, renderTokensCss } from "@revido/kit/tokens";

const theme = createTheme({ name: "acme", colors: { brand: "#16A34A" }, radius: { button: 8 } });
// Next to your global stylesheet:
writeFileSync("src/app/kit-theme.css", renderTokensCss([theme], clampToSrgb));
for (const { mode, foreground, background, ratio, minimum } of contrastReport(theme).filter(({ pass }) => !pass)) {
  console.warn(`Faint in ${mode}: ${foreground} on ${background} is ${ratio}:1, WCAG AA asks ${minimum}:1`);
}
```

```css
/* src/app/globals.css */
@import "tailwindcss";
@import "@revido/kit/css";
@import "./kit-theme.css"; /* after the Kit, so its values win */
```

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
