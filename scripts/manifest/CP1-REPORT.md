# CP1 — compact manifest and mounted agent tools

Source implementation is ready. No `build:docs` or `kit:sync` command was run by CP1 while the required `Z.last.md` marker was absent. Other agents refreshed the shared Kit and MCP artifacts during final verification; the current Kit manifest matches the fresh CP1 render exactly and MCP freshness tests pass. The shared database was untouched.

## Measured results

These after values come from a fresh, read-only `renderAllDocs()` render of the current shared sources, saved outside the repository. Concurrent agents added components during this task.

| Metric | Before | After |
| --- | ---: | ---: |
| `manifest.json` bytes | 10,834,434 | 990,885 |
| `manifest-unsupported.md` bytes | 3,317,115 | 54,622 |
| Button properties | 120 | 13 |
| Button unsupported entries | 348 | 7 |
| Composable components | 34 / 162 | 170 / 179 |

Review artifacts: [fresh manifest](/tmp/revido-cp1-manifest.json), [fresh extraction gaps](/tmp/revido-cp1-unsupported.md), [measurement output](/tmp/revido-cp1-audit-final.log). The shared repository manifest currently matches this render byte for byte. CP1's own final regeneration remains gated on Z.

## Contract and candidate behavior

- Own props come from declarations in Kit source, including CVA unions and constrained generic contracts. A small inherited allow-list exposes useful identity, form, link and selection fields only when supported. Button has 13 properties.
- `aria: true` summarizes accessibility support. Required Kit accessibility contracts remain validated through grouped schemas. `inherits` names the inherited type, counts omitted attributes, and explains the omission.
- Inherited handlers and escape hatches become one `$inherits` diagnostic. Own unsupported props retain their paths. Blocked props never become settable properties or candidate props, including nested JSON objects and repeated contracts.
- Repeated schemas use local draft-7 `definitions` / `$ref` entries. No constraints are discarded. Candidate validation runs against the uncompressed extracted schema.
- Multi-root examples split into independently validated candidates with stable semantic IDs, including `button/variants#primary`. Single-root IDs remain stable. Components become composable when at least one valid tree exists.
- Static preview trees can back complete controller snippets without executing code. Only empty handlers with plain parameters and no defaults are omitted. Effectful callbacks, destructured/default parameters, variables, wrappers outside Kit, and type-only exports are rejected. Original rejected-example reasons remain visible.
- Valid trees on another Kit page may demonstrate a nested component. This supplies PropertySelect and EditableTitle without changing another agent's controller examples.

Regression tests cover handlers/escape hatches, malformed accessibility attributes, nonfinite numbers, prototype keys, required own fields, map value validation, repeated unsupported paths, effectful callback defaults, type-only trees, schema sharing, size budgets, stable IDs and actionable guidance.

## Remaining non-composable entries

| Component | Reason |
| --- | --- |
| DataTable | Generic rows and column accessors/renderers require application bindings. Examples use runtime row/column definitions. |
| Editor | Existing examples require controller variables, sources, uploads or media resolvers; JSON documents also contain recursive/unknown data. |
| EditorComposer | Existing editor examples require application bindings and controller logic. |
| EditorProvider | Existing editor examples require sources, media resolvers or controller logic. |
| EditorReadOnly | Existing examples use bound documents/sources and media resolvers. |
| EmptyState | Required `icon` is a runtime Lucide component. |
| Icon | Required `as` is a runtime icon component. |
| IconTile | Required `as` is a runtime icon component. |
| Option | Public data model, with no runtime component. Its renderer parts are composable. |

Awkward examples in the authorized component directory received literal anatomy examples. Editor examples live under `src/editor/`, outside the authorized example scope, and were not edited.

## Ten sampled descriptions

| Component | Guidance change |
| --- | --- |
| Button | Explains `onPress`, `href`, `loading`, intent variants and alternatives. |
| Select | Names `items`, `SelectItem` / `SelectSection`, `selectedKey`, `defaultSelectedKey`, `onSelectionChange`, and accessible labeling. |
| PropertySelect | Names `options`, controlled `value` / `onChange`, single/multiple selection, and selection-control alternatives. |
| RecordDrawer | Names `isOpen` / `onOpenChange`, `recordType`, `title`, and structured record slots. |
| Editor | Existing guidance already names `value`, `onChange`, and the separate `@revido-llc/kit/editor` entry; retained. |
| DataTable | Names stable row IDs, `data`, `columns`, `createDataTableColumnHelper`, `selectable`, and `pageSize`. |
| Callout | Names `tone`, `description` / children, `actions`, Checklist `items`, and dismiss behavior. |
| KanbanBoard | Names lane/card composition, `name` / `count`, state props, and `Page bleed fill`. |
| SplitButton | Names `label`, `onPress`, `onAction`, `MenuItem`, and link behavior. |
| Tabs | Names `TabList`, `TabPanel`, selection IDs and `defaultSelectedKey`. |

## Mounted MCP tools

`server.ts` registers `kit.list_components`, `kit.describe_component`, and `kit.get_candidates` after the gateway's existing restricted-mode branches. Shared policy classifies them as read-only with no effects. The tools return published Kit data and do not load React or editor peers.

List responses page at 50 components; `nextOffset` continues discovery. Tests traverse every page with no missing or duplicate names. A real MCP HTTP client tests list → describe Button → get candidates, useful fields, stable candidate IDs, missing components, and each complete response below 50,000 bytes.

Current snapshot handler response sizes, including text and structured content:

| Tool call | Bytes |
| --- | ---: |
| `kit.list_components {}` | 27,625 |
| `kit.describe_component { name: "Button" }` | 14,204 |
| `kit.get_candidates { name: "Button" }` | 6,024 |

## CP1 files and responsibilities

Paths below are relative to the repository. Concurrent edits in these files were preserved; unrelated changes elsewhere in the worktree are not CP1 work.

| File | CP1 change |
| --- | --- |
| `packages/kit/scripts/manifest/props-schema.ts` | Own/inherited extraction, generic constraints, event unions, bounded caching, literal safety. |
| `packages/kit/scripts/manifest/props-schema.test.ts` | Extraction and repeated-diagnostic regressions. |
| `packages/kit/scripts/manifest/__fixtures__/components.tsx` | Small typed contracts exercising inheritance, generics and repeated handlers. |
| `packages/kit/scripts/manifest/__fixtures__/preview.examples.tsx` | Static versus effectful/defaulted callback fixtures. |
| `packages/kit/scripts/manifest/build-manifest.ts` | Root splitting, static preview extraction, schema validation, readiness and cross-page candidates. |
| `packages/kit/scripts/manifest/build-manifest.test.ts` | Candidate behavior, security, size, guidance and coverage tests. |
| `packages/kit/scripts/manifest/compact-schema.ts` | Local-reference schema compaction. |
| `packages/kit/scripts/manifest/compact-schema.test.ts` | Size reduction and preservation of shared contracts. |
| `packages/kit/src/manifest/types.ts` | Inheritance, accessibility and local-reference contract types. |
| `packages/kit/src/manifest/prop-policy.ts` | Blocked prototype key and accessibility literal validation. |
| `packages/kit/src/manifest/prop-policy.test.ts` | Valid and invalid accessibility values and blocked keys. |
| `packages/kit/src/manifest/readiness.test.ts` | Size/prop budgets and security traversal through references and all schema branches. |
| `apps/mcp-api/src/mcp/server.ts` | Mounts the three manifest tools. |
| `apps/mcp-api/src/mcp/server.test.ts` | Existing scope expectations plus real MCP client flow and response budgets. |
| `apps/mcp-api/src/mcp/kit/catalog.ts` | Bounded pagination and actionable discovery guidance. |
| `apps/mcp-api/src/mcp/kit/catalog.test.ts` | Pagination, validation and read-only registration. |
| `apps/mcp-api/src/mcp/tool-annotations.test.ts` | All seven Kit tools are read-only. |
| `packages/mcp-tool-contracts/src/index.ts` | Shared read policy includes the three tool names. |
| `packages/mcp-tool-contracts/src/index.test.ts` | Shared classification assertions. |
| `packages/kit/scripts/manifest/CP1-REPORT.md` | This checkpoint report. |

Example files below are relative to `packages/kit/src/components/`. Changes are localized literal examples and the nine guidance improvements above, preserving concurrent previews and matrices.

| Example file | Literal contract demonstrated / guidance |
| --- | --- |
| `alert-dialog/alert-dialog.examples.tsx` | Confirmation anatomy. |
| `avatar/avatar.examples.tsx` | AvatarGroup and avatar parts. |
| `bar-chart/bar-chart.examples.tsx` | Literal chart measurements. |
| `button/button.examples.tsx` | HoldToConfirmButton and Button guidance. |
| `calendar/calendar.examples.tsx` | Calendar and RangeCalendar anatomy. |
| `callout/callout.examples.tsx` | Callout guidance, Checklist data and ChecklistProgress counts. |
| `card/card.examples.tsx` | CardAction inside a card. |
| `checkbox/checkbox.examples.tsx` | CheckboxGroup and CheckboxIndicator. |
| `color-picker/color-picker.examples.tsx` | Literal color value. |
| `combobox/combobox.examples.tsx` | Literal choice items. |
| `command/command.examples.tsx` | Command list parts and dialog. |
| `data-table/data-table.examples.tsx` | Actionable table guidance. |
| `date-picker/date-picker.examples.tsx` | DateRangePicker anatomy. |
| `dialog/dialog.examples.tsx` | Trigger, title, body, footer and close composition. |
| `disclosure/disclosure.examples.tsx` | Literal expanded content. |
| `display-options/display-options.examples.tsx` | Literal property visibility state. |
| `field/field.examples.tsx` | Label, description and error text. |
| `filter-bar/filter-bar.examples.tsx` | Literal filter fields/value for bar, button and chips. |
| `kanban/kanban.examples.tsx` | Board/card parts and actionable guidance. |
| `label/label.examples.tsx` | Label text. |
| `list-view/list-view.examples.tsx` | Literal list and row. |
| `menu/menu.examples.tsx` | Sections, separator, submenu and context menu. |
| `option/option.examples.tsx` | Runtime option parts and literal PropertySelect. |
| `page/page.examples.tsx` | Provider, bar, content, header, summary and inset. |
| `peek/peek.examples.tsx` | Header/title/description, body/footer and close. |
| `popover/popover.examples.tsx` | Trigger and literal content. |
| `property/property.examples.tsx` | Controlled anatomy snippet and PropertySelect guidance. |
| `property/property-field.examples.tsx` | Literal labeled field. |
| `property/property-grid.examples.tsx` | Literal field grid with controlled copyable snippet. |
| `property/property-number.examples.tsx` | Controlled number anatomy and copyable snippet. |
| `property/property-toggle.examples.tsx` | Controlled toggle anatomy and copyable snippet. |
| `property/property-value.examples.tsx` | Plain value anatomy and copyable snippet. |
| `radio-group/radio-group.examples.tsx` | Named radio items. |
| `record-drawer/record-drawer.examples.tsx` | Record slot composition, EditableTitle and guidance. |
| `resizable/resizable.examples.tsx` | Panel and handle composition. |
| `segmented-control/segmented-control.examples.tsx` | Literal layout choices. |
| `select/select.examples.tsx` | Nested section/items and guidance. |
| `sidebar/sidebar.examples.tsx` | Provider and navigation parts. |
| `sort-menu/sort-menu.examples.tsx` | Literal sort options/state. |
| `split-button/split-button.examples.tsx` | Link action/menu anatomy and guidance. |
| `tabs/tabs.examples.tsx` | Actionable tabs guidance. |
| `timeline/timeline.examples.tsx` | Literal history and standalone event. |
| `toast/toast.examples.tsx` | Toaster root. |
| `toolbar/toolbar.examples.tsx` | Buttons and separator. |
| `tooltip/tooltip.examples.tsx` | Trigger and content. |
| `top-progress-bar/top-progress-bar.examples.tsx` | Inactive progress root. |
| `view-toolbar/view-toolbar.examples.tsx` | Search toolbar composition. |

## Verification

Both complete package suites pass against the refreshed shared artifacts. Earlier stale-snapshot and concurrent-source failures were resolved by other agents; the final runs below are green.

- Focused CP1 suite: 7 files, 49 tests passed. [Output](/tmp/revido-cp1-focused-last.log).
- Kit, MCP API and shared policy TypeScript: no errors. [Kit](/tmp/revido-cp1-kit-tsc-final.log), [MCP](/tmp/revido-cp1-mcp-tsc-final.log), [policy](/tmp/revido-cp1-contract-tsc-final.log).
- Scoped ESLint: zero errors; Kit reports 10 unused fixture-parameter warnings. MCP/policy emit configuration notices only. [Kit](/tmp/revido-cp1-kit-eslint-final.log), [MCP](/tmp/revido-cp1-mcp-eslint-final.log), [policy](/tmp/revido-cp1-contract-eslint-final.log).
- Gateway invariants: 7 / 7 passed with the root infra configuration; no live database runner was used. [Output](/tmp/revido-cp1-invariants-final.log).
- Mounted-tool tests: 3 files, 57 / 57 passed, including the real MCP client flow and scope checks. [Output](/tmp/revido-cp1-mcp-mounted-final.log).
- Shared policy suite: 4 files, 16 / 16 passed. [Output](/tmp/revido-cp1-contract-tests-final.log).
- Full Kit (`npx vitest run --maxWorkers=3`): 184 files, 1,376 / 1,376 tests passed, including boundary checks, example coverage, generated freshness and manifest guards. [Output](/tmp/revido-cp1-kit-suite-latest.log).
- Full MCP API after the shared snapshot refresh: 103 files, 929 / 929 tests passed, including generated type-contract and data freshness checks. [Output](/tmp/revido-cp1-mcp-suite-final.log).
- Manifest guards after the shared refresh: 4 / 4 passed, including security, size and export coverage. [Output](/tmp/revido-cp1-guard-final.log).

CP1's final regeneration commands remain pending the marker: `pnpm --filter @revido-llc/kit build:docs`, then `pnpm --filter @revido/mcp-api kit:sync`. The artifacts currently pass freshness checks because another agent refreshed them during verification. If sources change again before Z finishes, regenerate and rerun the checks. No tests were weakened, no aliases added, and no shared database commands were run.
