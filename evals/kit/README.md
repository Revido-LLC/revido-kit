# Kit agent evals

These measure one thing: can a coding agent build a good screen from the published package alone?

For each task the runner copies a fresh Next.js app with the packed Kit installed, gives the agent the brief, and
grades what it wrote:

1. the agent finished in time and wrote a screen
2. it uses the components the task needs, and no other UI library, raw control, palette colour or lint suppression
3. `tsc`, `kitEslint` with `--max-warnings 0`, and `next build` pass
4. the page renders in light and dark, at 1280px and 390px, without errors, serious axe problems or sideways scrolling

## Run

```bash
pnpm eval                                # check the tasks only; calls no agent
pnpm eval --agent=claude                 # all tasks
pnpm eval --agent=claude --only=03,05    # some tasks
pnpm eval --agent=codex --model=<id>
```

The agent CLI must be installed and signed in, or have its API key in the environment. Every task spends model usage.
Scorecards go to `evals/kit/results/` (git-ignored) as Markdown and JSON. `--min-pass=0.8` fails the run below 80%.

The agent runs with file tools and the Kit, type and lint commands only, and receives no other credentials.

## Add a task

Add `tasks/NN-name.md` with a brief, `## Acceptance` for people, and `## Checks` with lines such as
``- requires `<DataTable\b` `` or ``- forbids `new Date\(` ``. The agent never sees `## Checks`.

When a task fails for a reason the docs could have prevented, fix the component's examples file first, then rerun it.
`.github/workflows/evals.yml` runs all tasks monthly once it is enabled; see `docs/automation.md`.
