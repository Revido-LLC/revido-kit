# CI runners

Pull requests run package checks; pushes to main validate the resulting integration.
Staging pushes do not repeat the same heavy checks already triggered by their PR.

Kit's package checks use Boat Large for component tests, TypeScript, playground
and packed Next/Vite browser checks. Manual version preparation uses Boat;
manual private release validation uses Boat Large. Fork PRs do not receive private
runners. Runner routing is tested by `node --test scripts/ci-policy.test.mjs`,
which runs on Boat before dependency installation.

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
