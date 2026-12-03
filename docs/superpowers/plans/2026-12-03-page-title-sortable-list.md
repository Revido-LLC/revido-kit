# Plan: PageBar titleSize + sortable ListView (2026-12-03)

## Original task (verbatim)

TASK 1 — Revido Kit: page title size + sortable list (repo Revido-LLC/revido-kit, own PR)

Two generic Kit changes in one PR to the Kit's staging branch. Follow the Kit's own conventions, docs, examples and tests. Bump the version the way the Kit does (changeset). Say in the PR that BUZ needs it.

1a. PageBar title size. In BUZ, "Settings > My details" shows "Settings" small (13px, grey) and "My details" big. The client wants every page title the same big size. PageBar draws the title h1 with `text-body font-medium` and the ancestor trail with Breadcrumbs at `text-body`. Add a title style option to PageBar that applies to the title AND the ancestor trail, so one setting makes the whole "Parent > Page" line the same style. The 0.15.0 loading title (`page-bar-title-skeleton`) must follow it too.

1b. Sortable list. ListView (React Aria GridList) passes `dragAndDropHooks` through, but the Kit has no reorder support. Add a generic reorder option to ListView (`onReorder(keys, target, position)` wrapping useDragAndDrop), with: a drag handle in ListRow; a styled drop indicator and dragging-row styles; built-in move-up / move-down icon buttons per row (keyboard/screen-reader alternative), disabled at the ends, with a disabledReason when reordering is locked; an `isReorderDisabled` state. The app should only pass `onReorder`.

Done when: Kit PR open with docs, an example and tests for both, CI green.

## Decisions
- Step 0: gh = caioRevido; lockfile identical to main clone (root node_modules junction created, ignored by git); `page-bar-title-skeleton` NOT on origin/staging (PR #74 only) -> PR-body note, no skeleton edit; staging version 0.16.0, changeset `minor`.
- `titleSize` variant prop (no className API). `large` = `text-xl font-semibold`; ancestors keep link colour.
- RAC resets `ListStateContext` to null inside rows, and `useDragAndDrop`'s `isDisabled` is not honoured by the implementation. So: row order for move buttons comes from `items` (key ?? id) or static rows' `id` (ListReorderContext.keys); when locked, `dragAndDropHooks` is not passed (handle disabled, no data-allows-dragging).
- RAC sets `pointer-events: none` on the drag slot button (the row itself is the pointer drag source); the handle is the visual cue + keyboard/SR drag entry.
- Round 3 (Caio: "drag & drop without clicking the button, just hold on the whole card"): RAC GridList already passes `hasDragButton: true` and still puts `draggable="true"` + native onDragStart on the row, so no restriction to remove; mouse drag and touch long press (browser-native drag) work from the whole row. Added only `useRowDragFromBody` (list-view.tsx): capture `pointerdown`/`dragstart` listeners on the row; a press that began on a link/button/input/role=button etc. inside the row (drag handle exempt) cancels the native dragstart. Disabled -> no hooks passed (rows not draggable) and listener off. Keyboard path unchanged. Tests: describe "dragging from the whole row" (list-view.test.tsx). Red proof: hook disabled -> "never starts a drag from a link, a button or an input inside the row" fails (other 5 are characterization tests of the library behaviour). Not verifiable in jsdom: real-browser feel of touch long press; collector/Caio should try it.

## Evidence / open items
- Round 2 (review 1215): ListView sets `keyboardNavigationBehavior="tab"` when `onReorder` is set (Tab walks row -> drag handle -> move buttons; docs line now accurate). Rows are keyed from `items` or static `id`s, looking through fragments; `ListRowGroup` is a plain div that cannot sit inside a ListView (examples use one ListView per group), JSDoc says so; a row without `id` warns once in dev. Drop indicator exported from list-view.tsx (not from index.ts) so it is testable.
- Red proofs (round 2; tests pass with the fix, fail without):
  - Base f9a28ca for list-view.tsx -> RED 4: "lets Tab walk into a row's own controls instead of leaving the list", "finds the move buttons of rows wrapped in a fragment", "warns once in development when a row has no id", "styles the dragging row and the drop line".
  - Remove focus handoff (`if (false && pressedGone)`) -> "hands focus to the other move button when the pressed one reaches an end" fails (toHaveFocus).
  - Swap prev/next (`before!` -> `after!`) -> "reports a move up and a move down as positional calls" fails.
  - Drop `drop-target:bg-primary` / `dragging:opacity-50` -> "styles the dragging row and the drop line" fails (contain assertions).
  - PageBar: remove `size={titleSize}` -> 3 "PageBar titleSize" tests fail (trail class, data-title-size, PageHeader title); heading map unused -> 2 fail (heading `text-xl font-semibold`).
  - Focus test simplified (single render, then the reordered rerender).
- Open: PR #74 `page-bar-title-skeleton` must use `PAGE_BAR_TITLE_TYPE[titleSize]` when it lands.

## For the evidence collector
- `/components/page`: "Large page title" (PageBar titleSize large; PageBar's own docs page keeps "List page", the example attribution is automatic). `/components/breadcrumbs`: "Large". `/components/list-view`: "Sortable", "Locked while saving".
- Tests: page.test.tsx "PageBar titleSize"; page.examples.test.tsx "Large page title example"; breadcrumbs.test.tsx "Breadcrumbs size"; list-view.test.tsx "ListView reorder"; reorder.test.ts; list-view.examples.test.tsx "ListView sortable example".
- CI run: https://github.com/Revido-LLC/revido-kit/actions/runs/47125865616

## For Caio's QA
- Large page title: title and "Settings" trail both large; trail stays link-coloured.
- Sortable: Tab from a row reaches its drag handle then the move buttons, Enter moves the row; first row's up and last row's down disabled; mouse drag shows a drop line.
- Locked while saving: all buttons disabled; hover shows "Saving the new order…".

## Round 4 (orchestrator, after reviewer note: nothing on desktop shows a row can be grabbed)
- ListRow: `allows-dragging:cursor-grab dragging:cursor-grabbing` on the row (RAC sets `data-allows-dragging` only when reordering is on and not locked), `enabled:cursor-grab` on the drag handle (inert when locked; the Kit guard keeps cursor-default reserved). Kit Button keeps its own `cursor-pointer`; links keep the UA pointer, so inner controls keep their cursor.
- Test: "shows the grab cursor only on rows that can really be dragged" (list-view.test.tsx): enabled row has data-allows-dragging + classes; locked and plain lists have no data-allows-dragging. Changeset and the examples `keyboard` line mention the grab cursor.
- Red proof: reverting list-view.tsx to HEAD~1 -> 'shows the grab cursor only on rows that can really be dragged' fails (expected class allows-dragging:cursor-grab). typecheck + list-view vitest (37) green locally.
