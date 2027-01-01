---
"@revido/kit": minor
---

**When you upgrade to 0.44.0**, these are the changes that an app or its tests may notice.

Your code:

- The arrow keys choose in a `SegmentedControl`, so `onChange` runs for each option passed on the way. Where a choice starts slow work, set `keyboardActivation="manual"`.
- When `onConfirm` of `useConfirm` fails, the dialog stays open with a message and the error goes to the console. It is no longer an unhandled rejection, so an error reporter that listens for those no longer gets it: report it in `onError`.
- The summary of a `CollapsibleCard` has its own `data-slot="collapsible-card-summary"` and is no longer inside `card-action`.
- `KanbanEmptyState` with `onAction` also shows its message. Pass `message=""` to keep only the button.
- `RangeCalendar` fills its place on a phone: a `w-full` of your own can go.

- The input of a `TextField` and a `PhoneField` stands in an extra `<div data-slot="field-touch-area">`. CSS or a test that expects it directly inside the field needs that step.
- A `DataTable` shown as a list knows its actions column by the last whole word of its id, such as `actions` or `row_actions`. A column like `transactions` is a value now.

Your tests:

- The month button of a `Calendar` is named "Choose month, October 2026", and the year button of its year view "Back to days, 2026".
- `SidebarAccount` is named by both lines that it shows.
- `PageBar` inside `<main>` no longer has the role `banner`: find it by `[data-slot=page-bar]`.
- Empty header cells of a `DataTable` have the names "Actions" and "Selection", and its loading rows have a name.
- A test that fakes `matchMedia` for the phone layout gets `(min-width: 48rem)` instead of `(min-width: 768px)`.
- `CommandEmpty` is not in the HTML that a server sends.
- Classes on fields, cards, stacked table rows and press areas have other, shorter names. Snapshots of class names change.

Your translations:

- New messages: `Maximum {size} per file.`, `{file}: larger than {size}.`, `Actions`, `Selection`, `Drag`, `Drag {label}`, `Back to days, {year}` and `Couldn't complete the action. Try again.`

What people see:

- Touch screens have more room to press. Menu items, `CommandItem`, the header of a `DataTable` and the days of a one-month `Calendar` are taller there, and radios, the boxes of a `CheckboxGroup` and the − / + buttons of a `NumberField` stand further apart. Lists and forms can get longer on a phone. With a mouse this does not change.
- `KanbanColumn` is opaque, and cards placed directly in it stand 8px apart. A gap or background of your own that made up for this can go.
- A labelled `Switch` starts on the line of the fields above it, 4px earlier. The thumb of a switch that is off is white with a light brand color too.
- A `Status` label with a dot is 20px high instead of 24px. `size="md"` gives the old height.
- A `SidebarItem` count with `countTone="quiet"` stays plain text on the current row.
- `StatCard` shows a long number smaller in a narrow card instead of on two lines. `PropertyGrid columns={2}` and a calendar with several months become one column where two do not fit.
- A long plain title of a `RecordDrawer` takes more lines, and a `RecordDrawer` or `Peek` of size `sm`, `md` or `record` fills a phone.
- In a narrow place the buttons of a `PageBar` take a row of their own.
- The default info color is a little darker and the success tint a little lighter in light mode. The tints of your own status colors can change a little.
- The marks of a `ConversationOutline` stand 24px apart instead of 14px.
- `AvatarGroup` shows the whole initials, and the first breadcrumb lines up with the edge of the page.
- In right-to-left pages `ComboChart` and horizontal bar charts are mirrored, and menus, dialogs and other layers follow the direction of the part of the page they open from.
