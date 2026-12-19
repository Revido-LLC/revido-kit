---
name: kit-review-pr
description: Use when reviewing a Revido Kit pull request or diff, or before requesting review on Kit changes.
---

# Review a Kit PR

Review for the contract, not just for green CI. Read `.ds-context.md` and
`CONTRIBUTING.md` first.

## Check

1. **Scope** - the diff does what the PR says; unrelated refactors are split out.
2. **Generated files** - `src/generated/*` only changes through `pnpm build`,
   never by hand. `src/index.ts`, `src/components/index.ts` and
   `src/generated/*` are not hand-edited.
3. **Component contract** - folder has `.tsx`, `.examples.tsx`, `.test.tsx`,
   `index.ts`; registered once in `src/components/index.ts`; JSDoc on exports;
   `data-slot` on roots.
4. **Styling** - semantic tokens only (no palette, hex, arbitrary px, `dark:`);
   parent gaps instead of margins; logical direction with documented
   exceptions; semantic layers; parent-owned size.
5. **Agent surface** - new actions are constrained JSON schemas, adapters
   reject stale or wrong targets, readiness is documented.
6. **Tests** - behaviour is tested, guard tests stay green, examples pass
   `no-kit-restyle`.
7. **API** - prop names follow the Kit vocabulary (`variant`, `tone`, `size`,
   `shape`), defaults are documented, breaking changes are justified.
8. **Docs and release** - docs regenerate cleanly; consumer-visible changes
   carry a changeset.

## Run

```bash
pnpm build && git diff --exit-code src/generated
pnpm test
pnpm typecheck
```

Add `pnpm smoke` for packaging or consumer-facing changes.

## Report

List findings by severity (blocker, should-fix, nit), each with file and line,
why it violates the contract, and the fix. Approve only when the guard tests
pass and the generated output is committed unchanged.
