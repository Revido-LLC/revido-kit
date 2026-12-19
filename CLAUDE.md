# CLAUDE.md

Read `AGENTS.md` first: repo layout, the generated-files rule, core commands and
the component / agent-target checklists all live there.

Then, depending on the task:

- `.ds-context.md` - enforced design rules (spacing, sizing, alignment, layers,
  direction, input contract) and the guard test for each.
- `CONTRIBUTING.md` - the full Kit component contract.
- `site/AGENTS.md` - Next.js and docs-site rules.

Never edit `src/generated/*` by hand; run `pnpm build` (or `pnpm build:docs`)
instead.
