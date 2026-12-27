---
"@revido/kit": minor
---

Record surfaces work for any app. `RecordProvider` takes `recordTypes`, the label, context label and icon of your own types such as `invoice` or `patient`, and every row, card, chip, preview and panel inside reads them; an entry for a type the Kit knows replaces its name and icon. `RecordType` now accepts any text and still suggests the known names, which are `KnownRecordType`: a `Record<RecordType, …>` or a `switch` that has to cover every name uses `KnownRecordType` instead. `actions` adds your own actions to the open record, and `onOpenRelated` is the general name of `onOpenWorkspaceIssue`. The props you use now keep working.

In a `RecordList`, the arrow keys and "Show more" now also reach records without a page link.
