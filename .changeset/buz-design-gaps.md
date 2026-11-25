---
"@revido/kit": minor
---

Close generic gaps found in a product design review:

- `StepIndicator` (new, beta): horizontal wizard progress with done / current / next steps. In a container narrower than 32rem only the current step keeps its label, with a "Step 2 of 4" caption. `onStepPress` makes done steps pressable to go back. New message key: `Step {current} of {total}`.
- `PageHeader` `isLoading` (and `PageTitle` `isLoading`): the `PageBar` title (or the standalone h1) shows a title skeleton, announced as loading, while the page's data loads. Count, accessory and description wait for the data.
- `PageHeader` `description` now shows inside a `PageProvider` + `PageBar` shell too: it renders as the first line of the page body (`data-slot="page-description"`), right under the bar title, at every width. Before, it was dropped inside the shell. Only the active (innermost) header shows its description.
- `ComboBox` `appearance="search"`: a lookup (address or record search) with a leading search icon and no chevron button. Default `appearance="select"` is unchanged.
- `SidebarGroup`: the heading now sits 6px above its items (was 18px); the rail keeps 12px around its rule.
- `DatePicker` / `DateRangePicker`: segments have no inline padding, so separators sit tight against the digits (`dd-mm-jjjj`, not `dd - mm - jjjj`).
