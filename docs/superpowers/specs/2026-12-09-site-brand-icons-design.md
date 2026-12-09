# kit.revido.co brand icons

## Intent

The site's icons are Revido blue (`#3447cf`), but the header mark follows the
theme accent (terracotta by default), so the tab icon and the page look like two
products. Pick one brand colour and make every surface that carries the mark use
it, then fill the gaps that leave installs and shares looking unfinished.

Decided: Revido blue, the parent brand's colour.

## Goals

- One mark everywhere: blue disc, white R, in every theme and colour scheme.
- Complete icon set: favicon.ico (16/32/48), icon.svg, Apple touch icon, and a
  web app manifest with 192px, 512px and maskable 512px icons.
- A home share card whose right panel shows what the builder makes, not an
  empty grid.

## Non-goals

- No change to the site's themes or accent colours. Themes are the product
  ("make it look like you"); the brand mark sits outside them.
- No new mark or wordmark. The R comes from revido.co unchanged.
- Per-page share cards keep their layout; they already use the blue palette.

## Approaches

1. **Brand mark outside the theme (chosen).** The header and footer mark use
   fixed Revido blue with a white R. Matches the favicon exactly and stays
   recognisable whichever theme a visitor picks.
2. Icons follow the theme accent. Rejected: browser tabs and manifests can't
   follow a theme the visitor picks on the page, so they would drift again.
3. Terracotta everywhere. Rejected by the user: Revido blue is the brand.

## Design

- `RevidoMark` fills the disc with `--revido-blue` (`#3447cf`) and the R with
  white, in both colour schemes.
- `scripts/generate-brand-assets.mjs` stays the single source and now also
  writes:
  - `apple-icon.png`: full-bleed blue square, white R (iOS rounds the corners;
    the old pale tile with a small disc read as a coin on a card).
  - `icon-192.png`, `icon-512.png`: the disc on transparency.
  - `icon-maskable-512.png`: full-bleed blue with the R inside the 80% safe zone.
  - The home share card: the right panel becomes a small builder preview (a chat
    prompt above a generated page with metric tiles and table rows) in the same
    blue palette.
- `src/app/manifest.ts` serves the manifest: name "Revido Kit", start URL `/`,
  standalone display, theme colour Revido blue, background the light page
  colour, the three icons above.
- Tests: the brand-asset test checks every icon's size, the maskable icon's
  safe zone is filled, the manifest lists existing files, and the header mark
  no longer reads the theme accent.

## Left to the builder

Exact composition and copy of the share-card preview panel, within the palette
above.
