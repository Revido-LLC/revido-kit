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

## Evidence / open items
- Open: PR #74 `page-bar-title-skeleton` must use `PAGE_BAR_TITLE_TYPE[titleSize]` when it lands.

## For the evidence collector
- `/components/page`: "Large page title" (PageBar titleSize large; PageBar's own docs page keeps "List page", the example attribution is automatic). `/components/breadcrumbs`: "Large". `/components/list-view`: "Sortable", "Locked while saving".
- Tests: page.test.tsx "PageBar titleSize"; page.examples.test.tsx "Large page title example"; breadcrumbs.test.tsx "Breadcrumbs size"; list-view.test.tsx "ListView reorder"; reorder.test.ts; list-view.examples.test.tsx "ListView sortable example".
- CI run: https://github.com/Revido-LLC/revido-kit/actions/runs/47125865616

## For Caio's QA
- Large page title: title and "Settings" trail both large; trail stays link-coloured.
- Sortable: Tab to move buttons, Enter moves the row; first row's up and last row's down disabled; mouse drag shows a drop line.
- Locked while saving: all buttons disabled; hover shows "Saving the new order…".
