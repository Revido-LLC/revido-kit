---
name: add-kit-component
description: Use when adding a new component to Revido Kit, or when a component needs its examples, tests or public export wired up.
---

# Add a Kit component

One folder per component, registered once. Follow `CONTRIBUTING.md`: it is the
full contract and `src/components/button/` is the reference implementation.

## Steps

1. Create `src/components/<name>/` with:
   - `<name>.tsx` - the component(s), JSDoc on every export, `data-slot` on the root.
   - `<name>.examples.tsx` - `defineExamples` meta plus 2-5 examples
     (variants matrix, states, a realistic ERP use).
   - `<name>.test.tsx` - behaviour tests, `// @vitest-environment jsdom` when needed.
   - `index.ts` - exports this folder only.
2. Base interactive parts on React Aria Components; merge classes last with `cn()`.
3. Style with Kit tokens only: semantic colours, `rounded-*`, `h-control`,
   `text-body`, no hex, palette colours, arbitrary px or `dark:` variants.
4. Space with parent `flex`/`grid` `gap-*`; never margins or `space-*` on siblings.
5. Use logical direction (`ps`/`pe`, `ms`/`me`, `start-*`/`end-*`); physical
   sides need an adjacent `// direction-exception: <reason>`.
6. Align with flex/grid, not nudges; overlays need a
   `// position-exception: <reason>` comment.
7. Register the folder in `src/components/index.ts`:
   `export * from "./<name>";`.
8. Regenerate and verify:

```bash
pnpm build        # tokens, docs, manifest, llms.txt
pnpm test         # component + guard tests
pnpm typecheck
```

## Guard tests that must stay green

`spacing.test.ts`, `size.test.tsx`, `position.test.ts`, `layers.test.tsx`,
`logical-direction.test.tsx`, `consistency-guard.test.ts`,
`examples-restyle.test.ts`.

## Done when

- Docs and manifest include the component (`src/generated/docs/<slug>.md`).
- Examples pass `no-kit-restyle` with no warnings.
- Light and dark render with no console errors.
- For consumer-visible changes, add a changeset with `pnpm changeset`.
