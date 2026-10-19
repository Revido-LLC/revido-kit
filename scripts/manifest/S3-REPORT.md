# S3 — generative UI and Agent tab UX

Tasks **3.0–3.6 implemented**. Scoped S3 checks, MCP, hub, gateway invariants, packed consumer smoke and independent review pass. The full Kit suite has failures in concurrently edited components and generated-data races, detailed below; it is **not reported green**. No commits, stashes, checkouts, resets, worktree dependency installation, DB resets/mutations, infra live runner, or shared dev-server operations were performed. Smoke used disposable consumer apps/test servers only.

## Execution record

- Read full approved spec, plan, Kit README/CONTRIBUTING, Page anatomy, revido-kit skill, S2 report and agent/manifest interfaces.
- Ruling: regeneration commands explicitly allowed under Verify override the opening shared prohibition for this task. Only the integrator runs them.
- Ruling: tasks use separate file ownership; renderer, hub and distribution workers implement disjoint surfaces while the integrator owns the portable contracts/validator/composer. No worker edits RL/RL2/WR components.
- Pre-flight: validator → renderer/MCP use the same versioned PageSpec and error contract. Composer → hub uses offered-id decisions. Package exports → consumer smoke cover the same /compose module. Core remains independent; /compose imports no agent runtime and editor engines load only when used.
- No `common.md` found under docs/.claude/.agents; all shared restrictions supplied in the task apply.
- 3.0–3.6 implemented with observed RED→GREEN behavioral tests; final review fixes also have RED→GREEN evidence.

## Files and behavior

All paths below are repository-relative. Existing neighboring edits were preserved. Test files are co-located with the changed behavior.

| Files | Change |
| --- | --- |
| `packages/kit/src/compose/types.ts`, `validate-spec.ts`, `validate-spec.test.ts` | Versioned flat PageSpec, graph/prop/action validation, model-readable errors, read-only bindings and candidate-tree flattening with named slots/events. Covers all retained published candidates and app schema refs/unions/patterns. |
| `packages/kit/src/compose/adapters.ts`, `adapters.test.ts` | Detached json-render conversion and A2UI component/envelope/message conversion. Explicit versions survive; conflicting versions/surfaces and duplicate ids reject. No adapter library dependency. |
| `packages/kit/src/compose/compose-page.ts`, `compose-page.test.ts` | Root→sections→elements→props→layout decisions, offered ids only, candidate copy/data preservation, detached questions, cancellation/timeouts/throws and last valid partial result. |
| `packages/kit/src/compose/renderer.tsx`, `renderer.test.tsx`, `renderer-security.test.tsx` | Real Kit rendering, progressive branch placeholders, strict resolved-data checks, app-delivered command envelopes and unconditional escape-hatch stripping, including named slots. Independent permissive-validator regressions prove the renderer's guard. |
| `packages/kit/src/compose/bindings.ts`, `bindings.test.ts` | Safe own-property path reads with dot/numeric-index syntax; missing/prototype/getter/function/cyclic data reject without evaluating strings or assigning data. |
| `packages/kit/src/compose/component-map.ts`, `editor-component-map.ts`, `index.ts` | Explicit core registry and public map/type. Separate optional `/compose/editor` registry has fixed lazy editor imports. Concurrent InlineAddRow, WorkItemList, WorkItemRow and Meter registrations were added here without editing their components. |
| `packages/kit/src/manifest/types.ts`, `index.ts` | Candidate trees carry named slots and declarative event envelopes; exported shared CandidateEvent type. |
| `packages/kit/src/manifest/validate-schema.ts`, `validate-schema.test.ts`, `src/agent/validate-schema.ts` | Shared portable validator independent of agent runtime. Preserves existing agent behavior, local schema roots and whole-object constraints; rejects hidden getters/hooks, symbols, sparse/custom arrays and reflection failures before serialization. Agent entry reexports the shared functions. |
| `packages/kit/scripts/manifest/props-schema.ts`, `props-schema.test.ts`, `__fixtures__/components.tsx` | Inherited React Aria value events remain discoverable as events, and node-array/fixed node-tuple children remain slots. Settable handlers/escape hatches stay blocked. |
| `packages/kit/scripts/manifest/build-manifest.ts`, `build-manifest.test.ts` | Generated catalog candidates are versioned specs and preserve slot/event trees via the shared converter. |
| `packages/kit/package.json`, `scripts/build-package.ts`, `scripts/smoke.ts`, `src/boundary.test.ts`, `src/compose/package.test.ts` | Source/published `/compose` and `/compose/editor` exports; build/tarball/types checks; core isolation, fixed optional imports, no default agent/TipTap loading. |
| `packages/kit/smoke/shared/demo.tsx`, `smoke/kit.spec.ts`, `src/compose/smoke-consumer.test.tsx` | Fresh Next/Vite consumers validate/render bound Card/Badge/Button graphs and an unknown-node placeholder. Isolated Node ESM loading rejects agent/TipTap imports. |
| `packages/kit/README.md`, `.changeset/kit-compose.md` | Public API, app-owned Jev/json-render decision adapter guidance, explicit registration/policy boundaries and minor changeset. |
| `apps/mcp-api/src/mcp/kit/spec.ts`, `spec.test.ts`, `catalog.ts`, `catalog.test.ts` | Read-only `kit.validate_spec`, compose-ready candidates, retained-candidate round trips and version/prop/action failures. Validation never executes components/actions. |
| `apps/mcp-api/src/mcp/server.test.ts`, `tool-annotations.ts`, `tool-annotations.test.ts` | Real HTTP MCP client positive/negative spec checks, registry/scopes and local gateway-only read annotation; unknown tools remain fail-closed. |
| `apps/web/src/app/(app)/(design)/design/components/[slug]/agent-tab.tsx`, `agent-tab.test.tsx`, `page.test.tsx` | Readiness/summary→console→readable actions/arguments→collapsed action/prop/candidate schemas with copy. Accessible tables use Kit DataTable's grid role. Existing AgentCommandConsole implementation stays intact. |
| `apps/web/src/app/(app)/(design)/design/compose/{page,compose-demo,scenarios}.ts[x]` and tests | Scripted composition, offered-choice trace, stop reason, copied spec and real preview for five scenarios. |
| `apps/web/src/app/(app)/(design)/design/spec-playground/{page,spec-playground,spec-preview}.tsx` and tests | JSON editing, inline validation paths/messages and progressive preview. Demo view commands use local state; data writes are proposed. Preview PageProvider isolates hub shell titles. |
| `apps/web/src/app/(app)/(design)/design/_lib/{nav.ts,nav.test.ts,crumbs.test.ts,hub-markdown.tsx}` | Both resources in navigation, breadcrumb and Markdown routes. |
| `packages/kit/src/generated/**`, `apps/mcp-api/src/mcp/kit/data.generated.ts`, `apps/web/src/app/(app)/(design)/design/_generated/**` | Regenerated only through allowed build:docs→kit:sync and design:usage commands; shared component changes are reflected too. |
| `packages/kit/scripts/manifest/S3-REPORT.md` | This report. |

## Public API

`@revido-llc/kit/compose` exports `PageSpec`/related types, `validateSpec`, `specFromCandidate`, `isSpecBinding`, `fromJsonRenderSpec`, `toJsonRenderSpec`, `fromA2UI`, `composePage`, `KitRenderer`, `componentMap` and `ComponentMap`.

`validateSpec(manifest, spec, { limits?, resolved? })` checks version, JSON safety, component/prop/action schemas, slots, leaf children, missing ids, cycles, duplicate parents, orphans and element/depth/byte bounds. `resolved: true` disallows a second binding interpretation of values obtained from data. Node errors include exact `elementId` alongside the readable path, preserving arbitrary ids containing dots without confusing them with another node's prop/event path.

`KitRenderer` accepts `spec`, optional `manifest`, `data`, `state`, `onAction`, `actions` and explicit replacement `components`. To extend defaults, pass `{ ...componentMap, AppComponent }`. It emits full Step 2 commands with unique id/idempotency key, versions and a default **user** actor. Apps authorize/persist; `onAction={kit.agent.run}` (or the nearest bridge's run) applies Step 2 policy through registered targets. Unbound controlled candidates keep their value and receive inert declared-event callbacks so required onChange contracts cannot throw.

`@revido-llc/kit/compose/editor` exports `editorComponentMap`. Apps with installed editor peers explicitly merge it only for editor specs. The default compose entry imports no editor engine or agent runtime. This separate entry is necessary because Next/Vite resolve static React.lazy imports at build time even when an editor never renders.

`composePage({ manifest, candidates, prompt, decide, limits?, signal? })` returns `{ spec, stopReason }`. A decision returns exactly an offered id. `$finish` ends additions; `$keep` preserves supplied props/layout; `$reverse` is offered only for a valid alternate child order. Stop reasons: complete, invalid_id, timeout, error, aborted, limit, no_candidates, invalid_candidate. Copy comes from candidate trees/record bindings; prompt text is only decision context. No Kit model/network call or ERP product-screen composition was added.

## Verification and output

Commands ran from the relevant package directories. Long output was redirected to these logs; exit statuses were checked directly. Current shared sources can change between a broad run, docs regeneration and a later check.

| Check | Observed output and log |
| --- | --- |
| Scoped compose/shared validation/agent regressions | **11 files / 124 tests passed**, exit 0; `/tmp/revido-s3-compose-suite-final.log`. |
| Renderer + boundary follow-up | **4 files / 73 tests passed**, exit 0; `/tmp/revido-s3-renderer-final-tests.log` (worker report records the exact command). |
| Full MCP API | **105 files / 940 tests passed**, exit 0; `/tmp/revido-s3-mcp-suite-final.log`. |
| MCP spec/catalog/real-client checks after exact-id fix | **3 files / 57 tests passed**, exit 0; `/tmp/revido-s3-mcp-spec-final.log`. The envelope remains read-only and retains exact node error attribution. |
| Full hub under design | **48 files / 589 tests passed**, exit 0; `/tmp/revido-s3-hub-suite-final.log`. Initial icon-gallery CPU-contention timeout passed unchanged on the rerun. |
| Gateway invariants, root vitest config | **1 file / 7 tests passed**, exit 0; `/tmp/revido-s3-gateway-invariants-final.log`. |
| Full Kit suite | **208 files passed / 7 failed; 1,736 tests passed / 18 failed**, exit 1; `/tmp/revido-s3-kit-suite-final.log`. Specific external failures below. |
| Catalog/freshness follow-up after regeneration | **34 passed / 10 failed**, exit 1; `/tmp/revido-s3-kit-catalog-followup.log`. Includes continued shared-source churn and CPU timeouts; assertions/time limits were not weakened. |
| Kit/MCP/web `./node_modules/.bin/tsc --noEmit -p .` | All three completed **exit 0, empty diagnostics** in the final integrator pass: `/tmp/revido-s3-{kit,mcp,web}-tsc-final.log`. Transient external Meter/PropertySelect/ProgressPill diagnostics in earlier passes are retained in worker logs. |
| Scoped ESLint | **0 errors**: `/tmp/revido-s3-{kit,mcp,hub}-eslint-final.log`; main Kit/hub logs empty. MCP reports missing React/Tailwind configuration notices because it is a server package. Fixture lint has **7 existing unused-parameter warnings / 0 errors**, `/tmp/revido-s3-fixtures-eslint-final.log`. |
| `pnpm --filter @revido-llc/kit smoke` | **Passed**: publint/attw, packed Next/Vite builds, isolated compose loading without agent/TipTap, **17 browser tests passed / 1 Next-only test skipped on Vite**; `/tmp/revido-s3-smoke-final.log`. Final rerun also covers added concurrent component registrations. |
| build:docs→kit:sync; design:usage | Exit 0: `/tmp/revido-s3-build-docs-final.log`, `/tmp/revido-s3-kit-sync-final.log`, `/tmp/revido-s3-design-usage-final.log`. No generated artifact was hand-edited. |
| Final MCP snapshot freshness | Refreshed after the final smoke build; `/tmp/revido-s3-mcp-freshness-final.log`. |
| Independent security/schema review | Four concrete findings fixed with regressions; scoped re-review **5 files / 43 tests passed** and approved; `/tmp/revido-s3-review-report.md`. |
| Scoped `git diff --check` | Exit 0. No git mutation. |

### Full Kit failures outside the assigned component scope

Latest full-run test names are preserved in `/tmp/revido-s3-kit-suite-final.log`:

- `scripts/build-docs.test.ts`: canvas compact-preview coverage and two Option DTO/type-only documentation checks timed out at their existing 5-second limits.
- `src/coverage.test.ts`: public type-export recognition and real export registration timed out; generated docs differed while shared source/generated files changed.
- `scripts/manifest/build-manifest.test.ts`: literal anatomy includes **Disclosure** without a validated candidate; literal checkpoint contract includes **EmptyState** without a validated candidate.
- `src/manifest/readiness.test.ts`: new Meter export was not in the manifest loaded for that run; Disclosure agent-actionable readiness lacks a valid candidate.
- `src/editor/composer.test.tsx`: five current compact/expanded/send/resize/media expectations fail against concurrently edited editor code, including the image-only fixture failing the codec's image validation. No EditorComposer/component/codec source was changed for S3.
- `src/components/interaction.test.ts`: current breadcrumbs line 71 exposes an unexpected `cursor-default`.
- `src/components/record-drawer/record-comments-layout.test.tsx`: history/composer ordering and empty-history assertions fail against current RL changes.

The earlier full run had a WR `WorkItemRow` actions-selector failure, subsequently absent from the latest run. No component was edited to force these tests green. The regenerated catalog follow-up still observed changing registry/manifest data plus Disclosure/EmptyState gaps. These failures belong to the concurrent owners under the task's explicit scope rule.

## Browser checkpoint and composition findings

Used the existing `localhost:3000` server through the browser; no server was started/stopped. **Dashboard, list + drawer, settings form, proposal summary and kanban** all rendered without placeholders both as handwritten specs and as scripted compositions in **light and dark** (20 scenario/theme checks). All scripted compositions stopped complete. The list's event opened and closed its local drawer. Editing JSON to a `script` component displayed `elements.x.type · unknown_component` and a visible `Can't render script` placeholder.

Editor Agent tab shows the live console before argument/schema tables. In dark mode, editor.insert produced a visible Rev proposal; person acceptance inserted “Added by Rev.”, advanced record version 0→1 and recorded actor/timestamp audit. A light-mode appendSection produced a reviewable proposal and was rejected. PropertySelect in light mode kept To do while showing “Rev suggests Done”; acceptance changed it to Done and advanced version 1→2. The dark-mode property command also showed its proposal. Raw schema/candidate controls were collapsed throughout. Browser connection ended during final theme/proposal cleanup; these were in-memory demo records, with no persistent product writes.

What composed badly and why:

1. **Inherited events / tuple slots**: Tabs.onSelectionChange and SubmenuTrigger.children were missing metadata. Fixed the schema extractor and retained six menu candidates; round-trip tests now cover every retained candidate.
2. **Interactive candidate trees**: original Candidate supported only children, so drawer slots/events were lost by scripted composition. Added declarative slots/on to the shared contract and converter; five-page integration preserves the interactive list/drawer graph.
3. **Required callbacks on controlled fields**: literal PropertySelect/PropertyNumber candidates could throw on interaction without onChange. Renderer supplies inert callbacks for absent declared events; explicit bindings still deliver through the app.
4. **Optional editor packaging**: lazy imports in default registry still required all TipTap peers during Next build. Separate `/compose/editor` registration fixes packed no-editor consumers while retaining editor rendering when explicitly enabled.
5. **Concurrent runtime registrations**: InlineAddRow/WorkItemList/WorkItemRow/Meter arrived after the original map snapshot. Added explicit map entries plus coverage; their owned implementations were left untouched.
6. **RL Disclosure / EmptyState**: latest examples use nonliteral counts/icons/action callbacks and have no portable literal candidate. Disclosure still advertises agent-actionable readiness, so its candidate readiness guard fails. Reported rather than editing RL-owned components/examples.
7. **WR WorkItemList/WorkItemRow**: current examples require local `item` values/application callbacks; they remain documented-only for generation. Runtime registrations exist for valid hand-authored specs, but no synthetic candidate was invented.

## Review fixes and decisions

- Unconditional escape-hatch protection covers named slots as well as props, even under permissive app schemas. An independent test mocks validation permissive and checks real received component props.
- JSON safety checks hidden hooks/getters, symbol keys, sparse/extended/custom arrays and reflection failures before serialization.
- Explicit A2UI Kit/schema versions are preserved, with upgrade errors for unsupported targets and rejection of contradictory streams.
- Whole-object JSON Schema validation handles root refs, unions and patterns; per-prop validation keeps its original schema root.
- Exact element error attribution prevents a dotted sibling id from hiding an invalid event and permitting app-command dispatch. The failing Button.onClick regression was observed before the fix; the source button now shows a placeholder, emits zero commands and preserves the valid dotted sibling. Error dedup also includes the owning id. Additional independent review passed **2 files / 63 tests** plus graph-ownership assertions; `/tmp/revido-s3-review-report.md`.
- Explicit component maps replace defaults; callers intentionally merge public componentMap/editorComponentMap for extensions, preserving restricted registries.
- Regeneration permission follows the task-specific allowed commands; commits remain prohibited by the shared rule.

Worker evidence: `/tmp/revido-s3-{hub,renderer,distribution}-worker-report.md`. Source-level fixes were re-reviewed; no remaining scoped blocking review finding was deferred.
