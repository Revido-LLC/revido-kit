# S2 — agent actions and checkpoint fixes

Tasks 2.0–2.7 implemented and verified. No commits, worktree dependency installation, database resets, migration pushes or repairs. Consumer smoke installs ran only in temporary Next/Vite projects.

## Counts and action inventory

Latest shared manifest: **181 entries: 169 composable, 8 agent-actionable**; **177/181 have composable trees**. There are **15 actions** and **27 registered Lucide kebab names**. The total includes concurrent PropertyLink/PropertyEditor additions. Documented-only: EditorProvider, Option (data model), PropertyLink, PropertyEditor.

Published JSON is **583,579 bytes**, under the unchanged **1,000,000-byte** cap. Identical pretty-printed data is 1,123,578 bytes.

| Component.action | Command action | Kind | Risk |
| --- | --- | --- | --- |
| DataTable.filter | dataTable.filter | view | low |
| DataTable.sort | dataTable.sort | view | low |
| DataTable.select | dataTable.select | view | low |
| Disclosure.toggle | disclosure.toggle | view | low |
| Editor.insert | editor.insert | data | medium |
| Editor.replaceRange | editor.replaceRange | data | high |
| Editor.appendSection | editor.appendSection | data | medium |
| Editor.commentOnRange | editor.commentOnRange | data | low |
| PropertyNumber.set | propertyNumber.set | data | medium |
| PropertySelect.set | propertySelect.set | data | medium |
| RecordCommentStream.add | comments.add | data | medium |
| RecordDrawer.open | recordDrawer.open | view | low |
| RecordDrawer.navigate | recordDrawer.navigate | view | low |
| RecordDrawer.close | recordDrawer.close | view | low |
| Tabs.select | tabs.select | view | low |

All are reversible except comments.add. Synthetic destructive declarations prove that policy overrides and app-preflight results cannot bypass person approval.

## Files and responsibilities

Paths are relative to the repository; neighboring edits were preserved. Co-located tests accompany the changed behavior.

| Files | Change |
| --- | --- |
| packages/kit/src/agent/types.ts, definitions.ts, policy.ts | Command/result/handler contracts, pure declarations and trust defaults/floor. |
| packages/kit/src/agent/validate-command.ts, validate-schema.ts | Shape, version, target-kind and argument validation; bounded JSON/local references/shared codec. |
| packages/kit/src/agent/runtime.ts, bridge.tsx | Mounted registry, queues, idempotency, identity/version checks, JS API and WebMCP lifecycle. |
| packages/kit/src/agent/proposal.tsx, use-agent-proposals.tsx | Person decisions, ghost values, record bars, actor/timestamp audit, origin checks and safe retries. |
| packages/kit/src/agent/targets.tsx, data-table-target.tsx, index.ts | Optional control adapters, current constraints/callbacks and pending-edit guards; public optional entry. |
| packages/kit/src/agent/{command,bridge,validate-schema,package,component-actions,proposal,use-agent-proposals,targets,data-table-target}.test.ts[x] | Contract, policy, lifetime, packaging, race, audit and scripted-agent regressions. |
| packages/kit/src/editor/agent-controller.ts, agent-target.tsx and tests | Anchored edits, streams, transient suggestions, async comments and person review. |
| packages/kit/src/editor/extensions/block-ids.ts and test | Stable block IDs, including nested blocks and splits. |
| packages/kit/src/editor/codec/{schema.ts,schema.test.ts,index.ts,rich-text-safety.fixtures.json} | Recursive RichDoc schema, canonical JSON IDs and shared SQL corpus fixture; Markdown drops IDs. |
| packages/kit/src/editor/{editor.actions.ts,editor.tsx,types.ts,index.ts,editor.examples.tsx,editor.examples.test.tsx} | Four declarations, optional agent configuration/export, selection-preserving sync and literal candidates. |
| packages/kit/src/components/{property/property-select,property/property-number,record-drawer/record-comments-layout,record-drawer/record-drawer,tabs/tabs,disclosure/disclosure,data-table/data-table}.actions.ts | Co-located non-editor actions. |
| packages/kit/src/components/icon/{icon-registry.ts,icon.tsx,icon-tile.tsx,index.ts,icon.examples.tsx,icon.test.tsx} | Registered names and literal candidates; variants matrices remain first. |
| packages/kit/src/components/empty-state/{empty-state.tsx,empty-state.examples.tsx,empty-state.test.tsx} | Named icon input/candidates/tests. |
| packages/kit/src/components/option/{option.ts,option-item-content.tsx,option.examples.tsx,option.test.tsx,option-guard.test.tsx} | Named leading glyphs in the shared model and renderer. |
| packages/kit/src/components/data-table/{data-table.tsx,data-table.examples.tsx,data-table.test.tsx} | Literal rows/columns and controlled sorting. |
| packages/kit/scripts/manifest/{action-declarations.ts,checkpoint-schemas.ts,build-manifest.ts,compact-schema.ts} and regression tests | Declaration discovery, schema overrides, action/readiness/catalog wiring and lossless reference sharing. |
| packages/kit/src/manifest/{types.ts,readiness.test.ts} | Schema keywords, action/export guards, actual published-byte cap and parsed equality. |
| packages/kit/scripts/{build-docs.ts,build-package.ts,smoke.ts}, package.json | Generated action docs, compact JSON and optional source/published exports/consumer verification. |
| packages/kit/src/generated/** | Regenerated manifests, catalogs, docs, registry and examples-derived artifacts. |
| apps/mcp-api/src/mcp/kit/{command.ts,command.test.ts,catalog.ts,catalog.test.ts,data.generated.ts} | Read-only validator, discovery expectations and synced snapshot. |
| apps/mcp-api/src/mcp/{server.test.ts,tool-annotations.ts,tool-annotations.test.ts} | Real-client validation/scope checks and loopback-bound test listener. |
| apps/web/src/app/(app)/(design)/design/components/[slug]/{agent-tab.tsx,agent-tab.test.tsx,agent-command-console.tsx,agent-command-console.test.tsx,page.test.tsx} | Actions/schemas/risks, live command demos, audit log and behavior tests. |
| apps/web/src/app/(app)/(design)/design/components/page.test.tsx | Badge placement follows Peek's published Stable status. |
| apps/web/src/app/(app)/(design)/design/_generated/** | Usage/Markdown refreshed through design:usage. |
| packages/kit/scripts/manifest/S2-REPORT.md | This report. |

## Scripted run and review

One AgentBridge opens a real drawer containing an Editor. View commands apply; editor writes become visible proposals accepted by a person with actor/timestamp audit. Stale commands return rejected/stale with the current version; malformed payloads reject; closing the drawer unregisters its editor and later commands return failed/target_unmounted. A real HTTP MCP client validates a valid tabs command and rejects invalid args without execution. Hub tests drive live numeric, editor and drawer examples.

Independent review's three Important findings and target-ordering finding were fixed with observed RED→GREEN regressions: A→B identity changes during preflight; typing in later selected/streamed blocks; delayed acceptance with changed constraints/identity; reordered WebMCP keys. Additional regressions cover empty-range mapping, ambiguous quotes, pending-save unmounts, current view callbacks/boundaries, drawer proposals blocking their own CTA, audit retry and missing-person approvals. No findings were deferred.

## Rulings

- Qualified propertySelect.set/propertyNumber.set names avoid ambiguous lookup; no aliases.
- EditorAgentTarget stays in /editor. Core never imports /agent; /agent never loads TipTap peers.
- Validation checks shape only. Supplied currentVersion is a snapshot; apps authorize/persist.
- Shared tool-policy package is outside scope. The gateway-only validator has an explicit local read annotation; unknown tools still fail closed.
- Existing SQL guard already accepts blockId. The shared live fixture corpus passed, so no SQL edit/reapplication was needed.
- Primitive coverage explicitly excludes optional EditorAgentTarget infrastructure, with no broad suffix exclusion.
- The byte guard measures published compact JSON and asserts parsed equality. All schema/guidance data and the 1 MB limit remain intact; whitespace changed.

## Final verification

| Check | Output |
| --- | --- |
| Kit npx vitest run --maxWorkers=3 | **199 files / 1,552 tests passed**; /tmp/revido-s2-kit-suite-final.log |
| MCP API npx vitest run --maxWorkers=3 | **104 files / 933 tests passed**; /tmp/revido-s2-mcp-suite-final.log |
| Refreshed MCP snapshot + command + real-client tests | **3 files / 51 tests passed**; /tmp/revido-s2-mcp-mounted-final.log |
| Hub npx vitest run 'src/app/(app)/(design)/design' --maxWorkers=1 | **42 files / 557 tests passed**; /tmp/revido-s2-hub-suite-final.log |
| Gateway invariants, root vitest.config.ts | **7 passed**; /tmp/revido-s2-gateway-invariants-final.log |
| Kit/MCP/web ./node_modules/.bin/tsc --noEmit -p . | **All exit 0, empty diagnostics**; /tmp/revido-s2-{kit,mcp,web}-tsc-final.log |
| Scoped ESLint | **0 errors** everywhere. Kit: one existing unused-variable warning in smoke.ts. MCP: configuration notices only. /tmp/revido-s2-{kit,mcp,hub}-eslint-final.log |
| pnpm --filter @revido-llc/kit smoke | **Pass**: publint/attw, packed Next/Vite builds, /agent without TipTap, **15 browser tests passed / 1 Next-only test skipped on Vite**. /tmp/revido-s2-smoke-final.log |
| build:docs → kit:sync; web design:usage | **All exit 0**; fresh artifact/snapshot tests pass. |
| Authorized live SQL/codec corpus | **132 cases passed** with the exact shared :54322 URL and opt-in live config; no resets/other DB mutations. |

Earlier failures resolved without dropping behavior assertions: icon matrix order, outdated Peek status, concurrent PropertyEditor snapshot freshness, and IPv4/IPv6 listener mismatch. Three gallery timeouts during parallel runs passed with unchanged assertions/time limits using one worker.
