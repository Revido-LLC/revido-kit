<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Kit spacing

In the site as in Kit, in classes and in CSS files, space siblings with a flex/grid
`gap-*`. Use container padding for region insets. Do not use margin utilities or
`space-x-*` / `space-y-*`. A margin that gaps and padding cannot replace needs a
`spacing-exception: <reason>` comment. Center a frame with its parent's grid, or
with `padding-inline: max(var(--edge), calc(50% - <half the width>))`.
Guards: `src/spacing.test.ts` and the site's ESLint (`margins: 'error'`).

## Kit layers

Use only named Kit layers: `z-raised`, `z-sticky`, `z-sticky-header`,
`z-sticky-corner`, `z-popover`, `z-overlay`, `z-modal`, `z-toast`, and
`z-tooltip`. Modal backdrops use the overlay layer; modal panels use the
modal layer. Floating children portal into their parent panel. Numeric `z-*`
and inline numeric `zIndex` are forbidden in components and examples.

## Kit direction

Use logical `ps`/`pe`, `ms`/`me`, `start-*`/`end-*`, `border-s`/`border-e`,
`rounded-s`/`rounded-e`, `text-start`/`text-end`, and `scroll-ps`/`scroll-pe`.
Inline styles use `insetInlineStart`/`insetInlineEnd`. Physical left/right
belongs only to physical coordinates such as chart axes and named screen
edges; put `// direction-exception: <reason>` immediately before each use.
Render representative components under `dir="rtl"` when changing layout.

## Kit positioning

Align with flex/grid and gaps instead of small `top`/`start` offsets or
translation nudges. Absolute positioning is for true overlays only: badges,
focus rings, scroll fades, drag handles and similar layers. Put an adjacent
`// position-exception: <reason>` before each overlay class string. Run
`src/position.test.ts` after positioning changes.

## Kit sizing

Parent layouts choose each component's outer width, height, size limits and
position. A component root may shrink with `min-w-0`/`min-h-0`; inner content
can grow or use Kit size tokens (`--size-control`, `--size-step-*`). Put readable measure caps on content, except
for a reading surface itself. Use token mapped `size` props on Popover, Menu,
Dialog, Sheet and Peek. Raw overlay widths are forbidden. Run
`src/size.test.tsx` after size changes.
