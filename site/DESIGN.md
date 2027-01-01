# The look of kit.revido.co

Read this before you change a page of the site. `site/AGENTS.md` and `.ds-context.md` still apply in full.

## The idea

**One kit, any kind of app.** The site proves it instead of saying it: real, working screens made from the Kit, in very
different themes. Every claim on a page sits next to something the reader can use.

The bar is the best component site there is (HeroUI, shadcn/ui, Untitled UI, Linear's product pages). A page is done
when it would look right between those, and shows more.

## Surfaces and color

- One calm page background everywhere: `--background`. Sections are separated by space (`--site-section-gap`), not by
  bands of color, lines or boxes. No grid paper, no gradients as decoration, no tinted header.
- Color comes in big and on purpose: a **poster**, a full-width rounded block (`--site-round`) in one of four colors
  (`--poster-cobalt`, `-mint`, `-lime`, `-coral`, each with its `-ink`). At most one poster per screenful, and only
  around a live thing. Never for plain text, and never two of the same color after each other. One exception: the end of
  the home page has three posters side by side, one for each way to start, in three colors. They are one choice, so they
  are seen together. Do not do this on another page.
- Everywhere else a live preview stands on `--site-stage`, without a pattern and without a border.
- The brand blue is for the one main action and the current item. Not for icons in lists, not for headings.

## Type

- Headlines: `font: var(--type-display)` (home only), `--type-title` (page title, one per page), `--type-section`
  (a section on a marketing page), with `letter-spacing: var(--track-display)` or `var(--track-title)`. Never tighter.
- Small headings inside a page: `--type-heading`. Lead paragraph: `--type-lead`, `--foreground-secondary`, at most 60ch.
- Headlines are short and say what the reader gets. Sentence case. No label above a headline, no numbering.
- Body text is at least 15px, and 14px in navigation and captions. 12px only for counts and keys.

## Layout

- Frame: `--site-frame-width` with `--site-edge` at the sides. Headline and content share the same left edge.
- Use the width. A demo gets the room it needs; a small component is shown at its real size or larger, never shrunk to a
  miniature inside an empty box. Empty space belongs between sections, not inside a box.
- Spacing with `gap` and padding, never margins. Nested corners: the outer radius is the inner radius plus the padding.
- Phone first-class: 390px wide without sideways scrolling, touch targets of 44px, headline at most three lines.
- Light and dark are both designed. Posters keep their color in dark.

## Writing

Plain, short, for people who read English as a second language. Say what it does. No "seamless", "powerful",
"effortless", "supercharge". No exclamation marks. Numbers come from the registry, never typed by hand. Only true claims.

## Motion

Only where it explains: a theme that changes, a panel that arrives. `cubic-bezier(.23,1,.32,1)`, under 300ms for
controls. Nothing moves on load for decoration. `prefers-reduced-motion` gets a fade or nothing.

## Built with the Kit

Every control, card, table, tab and menu is the Kit's own component with its own look. Before you draw something, look
for a part in the registry. Do not restyle Kit parts from outside. When a part cannot do what a page needs, say so in
your report: that is a fault of the Kit, and it gets fixed there.

## Sample data

Invented companies and people only. The home page uses Trailhead (hiking app team), Willow (clinic), Tally (finance) and
Petal & Stem (flower shop). Reuse those worlds. Dates like "30 Dec 2026", prices in euro.

## Where things are

- `src/app/globals.css`: type, colors and measures of the site. `src/styles/*.css`: one file per kind of page.
- `src/features/home/hero.tsx` and `src/features/home/apps/`: the reference for this look.
- `src/features/navigation/`: header, footer, search.
