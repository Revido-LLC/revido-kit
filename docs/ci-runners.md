# CI runners

Every change is checked twice on purpose: once as a pull request (the merge gate) and once
after it merges to `staging` (a trusted re-run on the combined result).

## Pull requests

Pull requests run on GitHub-hosted `ubuntu-24.04` runners only, so fork code never reaches
private runners, and they never use secrets. The required check is `kit-checks`, which passes
only when every job the change needs has passed (a needed job that was skipped fails it).

A `changes` job reads the changed paths (`scripts/ci-changes.mjs`, `classifyChanges` in
`scripts/ci-policy.mjs`) and decides what is needed:

| Changed paths | Kit jobs | `site` job |
| --- | --- | --- |
| only `docs/**` | skipped | skipped |
| only `site/**` | skipped | runs |
| anything else (`src/`, `scripts/`, `package.json`, the lockfile, workflows, root Markdown) | run | runs |

Nothing in the Kit or the site reads `docs/`, and the Kit's tests and typecheck never include
`site/`, which is why those are safe to skip. Root Markdown such as `LOCALIZATION.md` feeds the
generated docs, so it is not. An empty or unknown change runs everything.

The Kit checks are separate parallel jobs: `pr-kit-static` (policy test, typecheck, playground
build), `pr-kit-test` (the unit tests, sharded 4 ways with `vitest --shard`), `pr-kit-smoke`
(the packed Next and Vite consumers in a browser) and `pr-kit-e2e` (the component browser tests in `e2e/`,
sharded 2 ways). The browser jobs (`pr-kit-smoke`, `pr-kit-e2e`, `site`) run in
the `mcr.microsoft.com/playwright` image whose tag matches the pinned Playwright version, so they no
longer download browsers with apt on every run (that step varied between 22 seconds and 9 minutes).
A policy test fails if the image tag, the Playwright version or the shard matrix drift apart.
Move the browser jobs off Ubuntu 24.04 only together with a Playwright upgrade.

`pr-kit-static` runs `pnpm check:generated`, which builds and then fails if a committed generated file was out of
date. Branches pushed by [automation](automation.md) start the same checks with `workflow_dispatch`, because GitHub
starts no workflow for a push made with the workflow token.

## After merge

Pushes to `main` and `staging` run `package` on Boat Large (component tests, TypeScript,
playground and packed Next/Vite browser checks) plus `site`. Manual version preparation uses
Boat; manual private release validation uses Boat Large. Runner routing is tested by
`node --test scripts/ci-policy.test.mjs`, which runs before dependency installation.

An additional package-contract job is configured for Celesto Micro. It validates
package boundaries, published exports, optional framework peers, restricted
publication and runner guards without installing dependencies or building the Kit.
The job is opt-in through the repository variable `CI_CELESTO_ENABLED=true`.
Until that variable is enabled, it skips and Boat performs the same contract
checks. Memory and Large Celesto runners are not requested.

On 31 October 2026 Celesto's Micro request returned **Billing action required**:
“Celesto billing is not ready for this organization. No Celesto computer or runner
was started.” The GitHub job remained queued. No billing or capacity settings were
changed. The opt-in prevents future runs from waiting indefinitely for billing.

After an organization administrator finishes Celesto billing setup, enable
`CI_CELESTO_ENABLED` and start one new validation run. Inspect the Celesto runner
setup check and the package-contract job before treating this provider as healthy.
Changing the variable does not move an already queued job; cancel obsolete runs.
Do not enable automatic top-ups or change capacity as part of this workflow.
