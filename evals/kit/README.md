# Kit agent eval suite (A3)

Manual / opt-in only — **not** on a CI schedule (Actions cost guardrails).
Plan: `docs/plans/kit-agent-readiness.md` › A3.

## What it measures

For each task × agent (`claude -p`, `codex exec`):

1. Scratch Next app from `packages/kit/smoke/next` + packed Kit
2. Agent implements the task against `AGENTS.md` / `revido-kit` skill
3. Auto grade: `kitEslint` clean with `--max-warnings 0` (restyle warnings count), `tsc` clean, axe (no serious), no raw colours /
   native controls, page renders in light + dark

Scorecards land in `evals/kit/results/<date>.md`.

## Run

```bash
pnpm --filter @revido-llc/kit eval
# or: pnpm exec tsx evals/kit/run.ts --agent=claude --tasks=5
```

Requires the chosen agent CLI on `PATH` and network for the first pack/install.
Without an agent CLI, `run.ts` still validates the scaffold (tasks present, smoke
fixture resolvable) and exits 0 with a “dry-run” scorecard stub.
