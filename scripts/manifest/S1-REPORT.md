# S1 component manifest report

Tasks 1.1, 1.2, 1.3 and 1.5 are implemented. Task 1.4's data snapshot, helpers and read-only MCP registrar are implemented and tested; mounting the registrar in the gateway is pending because `server.ts` and the shared tool policy catalog are outside the permitted edit scope. The async scope question has no answer yet. No commits, stash/reset/checkout, workspace install, whole-repo formatting, or iteration checkpoint were performed.

The manifest has 162 entries and 539 candidates. Every unsupported prop/path and reason is in [manifest-unsupported.md](../../src/generated/manifest-unsupported.md), currently 28,960 entries. This includes inherited browser-event payloads, blocked handlers/DOM escape hatches, runtime refs/style objects, unresolved generics, render props, recursion and bounded extraction limits.

The explicit shrink-only readiness allow-list is **KitProvider, OverlayHost, Slot**. The guard fails both on a new missing export and when a fixed gap remains in this list.

## Files changed by S1

Unprefixed paths are relative to `packages/kit`; the web prefix expands to `apps/web/src/app/(app)/(design)/design/components/[slug]/`.

| Files | Change |
|---|---|
| `scripts/manifest/props-schema.ts` | Extends the existing TypeScript program with JSON Schema extraction: literal enums, primitives, arrays/objects/discriminated unions, descriptions/defaults, node slots, event payloads and explicit unsupported reasons. Preserves ReactNode/data unions and alternative required props; bounds expensive type expansion. |
| `scripts/manifest/props-schema.test.ts`, `scripts/manifest/__fixtures__/components.tsx` | Regression fixtures/tests for those contracts, including whole-props generics and DOM exclusions. |
| `scripts/manifest/build-manifest.ts` | Builds entries for documented components/parts and the Option data model, preserves editor imports, derives one candidate per example from literal JSX/playground defaults, classifies readiness, and emits catalog data with flat json-render candidate specs. Dynamic/multiple-root/unrepresentable examples carry reasons. |
| `scripts/manifest/build-manifest.test.ts` | Covers literal fidelity/order, blocked candidate props, schema validation including aria attributes, coverage/editor/Option leading imports, catalog shape and manifest extension collisions. |
| `src/manifest/types.ts` | Shared manifest, candidate, action and schema contracts. |
| `src/manifest/index.ts` | Optional `manifest`, case-insensitive `getComponent` and non-mutating `extendManifest` with name/slug collision checks. |
| `src/manifest/prop-policy.ts` | Shared exclusion policy for DOM escape hatches and on* handlers. Handlers appear only as events, never settable props. |
| `src/manifest/readiness-gaps.ts`, `src/manifest/readiness.test.ts` | Single explicit gap list plus coverage, guidance, schema/event/state, candidate and blocked-prop guards. |
| `src/boundary.test.ts` | Guards AI SDK imports/dependencies and real fetch/XMLHttpRequest/WebSocket calls without matching documentation strings. |
| `scripts/build-docs.ts` | Adds manifest/catalog/report generation to the existing examples/TS pipeline; renders Markdown/llms agent material from manifest metadata. Resolves legacy props tables before visiting schema types to preserve TypeScript display ordering. |
| `package.json` | Source and published `./manifest` and `./manifest.json` exports. Core imports remain independent. |
| `scripts/build-package.ts` | Copies the generated manifest JSON into the published dist. |
| `scripts/smoke.ts` | Packed-file/type checks and fresh-consumer Node checks for both manifest exports, editor import metadata and extension. |
| `src/generated/manifest.json`, `manifest.ts`, `manifest-unsupported.md`, `catalog/json-render.json`, `catalog/a2ui.json`, `llms.txt`, `docs/*.md`, `docs/index.json` | Generated artifacts only, written by build:docs. The typed module parses compact generated JSON to keep TypeScript AST size manageable. |
| `apps/mcp-api/scripts/sync-kit-data.ts` | Snapshots manifest and its type contract, fixes editor imports in the legacy component snapshot, and keeps a bounded declared type for long Markdown strings. |
| `apps/mcp-api/src/mcp/kit/data.generated.ts`, `manifest-types.generated.ts` | Generated MCP data and exact copied manifest type contract; no React/editor runtime imports. |
| `apps/mcp-api/src/mcp/kit/data.generated.test.ts` | Byte freshness/type-copy checks; stdout capacity scales with the real snapshot. |
| `apps/mcp-api/src/mcp/kit/catalog.ts`, `catalog.test.ts` | Manifest list/describe/candidates helpers and `registerKitManifestTools` for `kit.list_components`, `kit.describe_component`, `kit.get_candidates`, with filters, versions, input validation and read-only annotations. Existing search/token guidance consults the manifest. |
| `apps/mcp-api/src/mcp/kit/validate.ts`, `validate.test.ts` | Native-element replacement names/import guidance comes from the manifest; existing snippet issue kinds and project import hints are preserved. |
| `apps/web/.../design/components/[slug]/page.tsx`, `page.test.tsx` | Looks up manifest data and adds Overview/Agent panels while preserving imports, PageBar title/status and existing docs. Tests cover selecting/backtracking the tab and displayed schemas/readiness/reasons. |
| `apps/web/.../design/components/[slug]/component-tabs.tsx` | Small client boundary for Kit/React Aria tab selection; page remains a server component. |
| `apps/web/.../design/components/[slug]/agent-tab.tsx`, `agent-tab.test.tsx` | Token-based read-only schema table, readiness, candidate copy JSON and unsupported reasons; actual clipboard interaction verified. |
| `scripts/manifest/S1-REPORT.md` | This report. |

The unchanged legacy registry/example/registry-item renderers were compared against the same current source with the manifest extraction disabled: **70 outputs checked, 0 byte changes**. This distinguishes S1 generation from concurrent component edits in the shared tree. Catalog conventions were checked against [json-render's catalog docs](https://json-render.dev/docs/catalog) and the [A2UI catalog guide](https://a2ui.org/guides/defining-your-own-catalog/); no adapter/model dependency was added.

## Verification

- Kit full Vitest: `npx vitest run --maxWorkers=2 --testTimeout=20000` → **111 files / 1,153 tests passed**. The larger timeout and limited workers accommodate concurrent worktree load; assertions were not relaxed. Generated docs freshness is included.
- MCP full Vitest: same command → **103 files / 927 tests passed**. Snapshot/type freshness included.
- Hub page + Agent tab: **2 files / 5 tests passed**.
- `./node_modules/.bin/tsc --noEmit -p .`: **Kit, MCP and web all exited 0** in the last checks.
- Kit packed consumer smoke: **15 browser tests passed, 1 expected skip** (Next server-component case in Vite), plus fresh Next/Vite builds, publint, type resolution, manifest module/JSON import, font and lint checks.
- Scoped ESLint: **0 errors**. Kit reports 3 unused-variable warnings in fixtures/smoke; shared web config emits package-environment informational warnings when applied to Kit/MCP. Web touched-file lint is clean.
- `pnpm run test:infra supabase/mcp-api-gateway-invariants.test.ts`: **7/7 passed**.
- An earlier infra invocation with an extra `--` ran the broad infra suite: **4,125 passed, 59 skipped, 9 out-of-scope failures**. Left untouched per shared rules: free-supabase-ports (ports-free and reservation cases, timeouts); reconcile-production-editorial-migration-history (current-version and incomplete-effects cases, timeouts); start-local-supabase (port-clash retry, timeout); ci-runner-identity (log/summary and image checks, timeouts; Heavy Docker and internal-runner-routing checks, assertion failures). Complete output: `/tmp/revido-s1-infra.txt`.
- Scoped `git diff --check`: clean.

## Review rulings and remaining integration

- Candidate extraction uses copyable example code and literal playground defaults, since this examples contract has no `args`; it never executes render hooks/callbacks. Unexpressible examples stay documented with a reason. Lowercase utility exports are not components; Option is retained as a documented public data model.
- DOM/reference/on* exclusions from the plan's security note were applied to the extractor/candidates/guard; the integrator's interactive iteration checkpoint was skipped.
- The independent read-only final review found DOM escape-hatch exposure and loss of mixed literal children. Both have regression tests observed RED then GREEN. A further aria-schema bypass and whole-props generic gap were fixed with the same test-first process. No review findings were deferred.
- To finish gateway mounting, the integrator (or this agent after scope approval) must call `registerKitManifestTools` on the standard server surface after the closed-profile early returns, add the 3 names to `packages/mcp-tool-contracts/src/index.ts` read policies, and update server/shared-policy invariant expectations. These files were not edited because the user's scope explicitly excludes them.
