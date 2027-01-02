# Building Revido Kit components

Rules every Kit component follows. Humans and coding agents read this; the
docs site, generated docs and tests depend on it. Reference implementation:
`src/components/button/`.

## Files (one folder per component)

```
src/components/<name>/
  <name>.tsx            # the component(s)
  <name>.examples.tsx   # REQUIRED — meta + examples (drives the hub, docs, llms.txt)
  <name>.test.tsx       # behaviour tests (jsdom: `// @vitest-environment jsdom`); `<name>.<topic>.test.tsx` splits a long one
  <part>.tsx, <part>.ts # optional: a part, context, hook or helper of this folder; tests of plain code are <part>.test.ts
  <name>.actions.ts     # optional: its agent actions (`defineAgentActions`), without React
  <name>.recipe.tsx     # optional: a complete example that imports from `@revido/kit`, shown in the docs and compiled against the package
  <name>.demo.tsx       # optional: a larger demo that several examples files share; never exported
  <slug>.guide.md       # optional: set-up that fits no prop or example; added to the component's docs page and llms-full.txt
  index.ts              # public exports of this folder only
```

Register the folder once in `src/components/index.ts` (`export * from "./<name>";`).

## Structure

`src/structure.test.ts` checks these rules.

- **Layers**: `src/lib`, `src/hooks` and `src/providers` never import `src/components` at run time
  (`import type` is fine). What needs a component lives in that component's folder.
- **No cycles**: files never import each other at run time, directly or through others. Move what both
  need, often a context, into a file of its own (`records/record-context.ts`).
- **Folders are closed**: another component folder may import only what your `index.ts` exports. What
  several folders share without being public goes in `src/lib`. The few existing exceptions are listed in
  the test, and that list only shrinks.
- **Barrel**: `src/components/index.ts` lists every folder once, in alphabetical order.
- **File endings**: only the ones under "Files" above.

`src/editor/` and `src/map/` are optional package entries (`/editor`, `/map`) with their own flat
folder. The same rules and guard tests apply. Nothing outside `src/map/` may import it, it needs no
map package, and no type it publishes may need Google's types. Its examples run without a key;
`src/map/__fixtures__/fake-google-maps.ts` stands in for Google in tests, which never call Google.

## Implementation

- **Base on React Aria Components** (`react-aria-components`) for anything
  interactive: Checkbox, Switch, RadioGroup, Slider, TextField, NumberField,
  SearchField, Select, ComboBox, DatePicker, Calendar, Menu, Popover, Dialog/
  Modal, Tooltip, Tabs, GridList, Table, Tree, Breadcrumbs, Link, Toolbar.
  Use React Aria hooks (`react-aria`) when you need a native element (see Button).
- **Style with Kit tokens only**: `bg-background-raised`, `text-foreground-tertiary`,
  `border-input`, `rounded-control` (8px), `rounded-card` (12px), `rounded-dialog`
  (16px), `rounded-button` (8px) and `rounded-badge` (a pill), all set by the theme,
  `rounded-pill` (parts that are round in every theme), `shadow-popover`, `h-control` (32), `h-control-compact` (28),
  `text-body` (13), `text-xs`, `text-2xs` (11 = floor). No palette colours, no hex,
  no arbitrary px values, no `dark:` variants (tokens already switch per mode).
- **Space with gaps, then container padding.** Use `flex` or `grid` with `gap-*`
  between siblings. If a region needs an inset, put padding on the region that
  owns it. Never put an outer margin on a component root or use `space-x-*` /
  `space-y-*`. A margin is an exception for what gaps and padding cannot do, such as
  the edge breakouts in `PageEdge` and `KanbanBoard`, and needs a
  `spacing-exception: <reason>` comment on the same line or the line above. This
  applies everywhere: examples, rich text, emails, the site and the test apps,
  in classes and in CSS files. `src/spacing.test.ts` checks it.
- **States via React Aria render-prop data attributes** with the
  `tailwindcss-react-aria-components` variants: `hover:`, `focus:`, `pressed:`,
  `focus-visible:`, `selected:`, `disabled:`, `invalid:`, `open:`, `entering:`,
  `exiting:`, `placeholder-shown:`. (`data-[...]:` works too.)
- **Focus**: `outline-none focus-visible:ring-2 focus-visible:ring-ring`, always at full
  strength: the `ring` token is checked at 3:1 on every surface. Filled controls add
  `ring-offset-2 ring-offset-background`. Text fields use the shared control styles.
  `src/focus-and-direction.test.ts` guards this.
- **Boolean state props** follow React Aria: `isDisabled`, `isPending`, `isExpanded`.
  A few older components use the plain word; `src/vocabulary.test.ts` lists them and
  accepts no new ones.
- **Copy**: every word the Kit shows or announces goes through `t("…")` from
  `useKitMessages()`, with its key in `src/lib/messages.ts`. `src/messages-guard.test.ts`
  finds text that does not.
- **Reading direction**: icons that mean previous, next or into need `rtl:rotate-180`.
- **Lists**: a list or listbox owns only its items. Never put a role on `dl`, and never
  nest a `section`, progress bar or separator between a list and its items.
- **Align, don't nudge**: use flex/grid alignment and gaps. Small positional
  offsets and `absolute` layout are forbidden. Genuine overlays (badges,
  focus rings, fades, drag handles) need an adjacent
  `// position-exception: <reason>` comment on their class string. The
  `src/position.test.ts` guard checks components and example render code.
- **Parent-owned size**: component roots do not choose their outer dimensions
  or position. Give a child its frame in the parent layout; put readable caps
  on inner content. Control and fixed-identity parts use Kit size tokens;
  internal fixed marks use `--size-step-*` rather than raw `w-*`/`h-*` numbers.
  Popover, Menu, Dialog, Sheet and Peek widths come from their `size` props;
  never pass a numeric width class to an overlay. `src/size.test.tsx` guards
  roots and overlay calls, including examples.
- **Layers from semantic tokens**: use `z-raised` for in-flow overlap,
  `z-sticky` for frozen rows/columns, `z-sticky-header` for page and grid
  headers, and `z-sticky-corner` for cells frozen on both axes. Floating
  surfaces use `z-popover`; modal backdrops use `z-overlay` and panels
  `z-modal`; toasts use `z-toast` and tooltips `z-tooltip`. Floating children
  mount inside their parent modal panel. Never use numeric `z-*` or inline
  numeric `zIndex`.
- **Use logical direction**: write `ps`/`pe`, `ms`/`me`, `start-*`/`end-*`,
  `border-s`/`border-e`, `rounded-s`/`rounded-e`, `text-start`/`text-end`,
  and `scroll-ps`/`scroll-pe`. Use `insetInlineStart`/`insetInlineEnd` in
  inline styles. Physical left/right is reserved for real viewport or chart
  coordinates, with an adjacent `// direction-exception: <reason>` comment.
- **Motion**: menus/popovers use `popoverMotion` from `src/lib/overlay.ts` (CSS
  transitions, never keyframes, so a layer closed while it opens turns around; switched off for
  reduced motion) with `duration-(--duration-base)`. Panels that fold use `collapsiblePanel` from
  `src/lib/collapsible-panel.ts`.
  Sheets, dialogs and the peek panel may use `motion/react` with `springs` from
  `src/motion.ts` (always respect reduced motion).
- `className` merges last via `cn()` from `src/lib/cn.ts`. Accept `ref` as a prop
  (React 19); forward DOM props.
- Localize Kit-owned copy with `useKitMessages()` from `src/providers/kit-messages.tsx`; add full English templates to `kitMessageKeys` in `src/lib/messages.ts`. Keep machine ids and keyboard event values untranslated. Existing consumer label props take precedence. Add accessible-name/announcement override tests and update `LOCALIZATION.md`.
- Add `data-slot="<name>"` on the root (tests and app CSS hook onto it).
- No `next/*`, no `@/` imports, no Supabase, no app code (a test enforces this).
  Routing goes through React Aria's RouterProvider (KitProvider).
- If apps restyle a component with `className`, add a variant or prop and a hint in `eslint/restyle.js` instead; examples must pass `no-kit-restyle`.
- A new field, list or part with a controlled state also goes in `eslint/usage.js`, so `no-misuse` asks for its name, empty state and handler, and gets the same needs in its type (`src/lib/complete-props.ts`); `complete-props.test.tsx` keeps the two equal.
- Every exported component gets a JSDoc block: what it is, when to use, when not.

## Examples file contract (`src/lib/examples.ts`)

```tsx
export const { meta, examples } = defineExamples(
  {
    component: "Badge",              // exported name
    category: "data-display",        // actions | forms | data-display | feedback | overlays | navigation | layout
    status: "stable",                // stable | beta | deprecated (+ replacement)
    description: "One sentence.",
    whenToUse: ["…"], whenNotToUse: ["…"],
    keyboard: ["…"],                 // interactive components
    tokens: ["primary-subtle", "radius-pill"],
    related: ["StatusIcon"],
    controls: { tone: { type: "select", options: TONES, default: "neutral" } },
    playground: ({ tone }) => <Badge tone={tone}>Label</Badge>,
  },
  [{ name: "Tones", render: () => <…/>, code: `<Badge tone="success">Done</Badge>` }],
);
```

- `status` follows real usage, not confidence: **stable** once a product screen
  uses the component (directly, through a `ui/*` shim, or composed by another
  in-use Kit component); **beta** while it's complete and tested but not yet
  adopted — its API may still change from first real use.
- `samples` maps the component, and each part that needs one, to one short, complete use: `{ Steps: '<Steps … />' }`. Write it
  when no example is complete by itself. It uses only what the Kit exports and plain made-up data, so people paste it and
  agents compose from it: literal props, Kit elements in props that take content, `useState` with a literal start, and event
  handlers. Other code belongs in it only where a required prop takes a function. `scripts/samples.test.ts` type-checks each one.
- 2–5 examples: the variants matrix first, then states, then a realistic ERP use.
- `code` is a short, idiomatic snippet an agent can paste.
- Examples must render without app context (no data fetching, no next/*).

## Verify

```bash
pnpm test        # component tests + token/contrast + boundary
pnpm typecheck
pnpm smoke       # pack → fresh Next.js + Vite apps → browser checks (~3 min)
pnpm build       # regenerate tokens, manifest and docs
```

## Releasing

The package is prepared for restricted npm publication as `@revido/kit`.
For consumer-visible changes add a changeset with `pnpm changeset`.
Before 1.0, breaking changes are minor. See [release instructions](docs/releases.md)
for version PRs, the manual private release workflow, and consumer upgrades.
Use `pnpm pack`/`pnpm publish` so built exports replace source exports.

## CI for contributions

Pull requests run on GitHub-hosted runners without publication credentials. Trusted pushes to staging and main also run on the configured Boat and Celesto runners. Please run `pnpm build`, `pnpm typecheck`, `pnpm test`, and `pnpm smoke` before requesting review.
