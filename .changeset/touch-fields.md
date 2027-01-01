---
"@revido/kit": patch
---

On touch screens, text fields, comboboxes, the links of `Breadcrumbs` and the days of a one-month calendar are 44px high to press. Fields and links look the same; the days are drawn larger, where a phone has the room. Nothing changes with a mouse.

For this the input of a `TextField` and of a `PhoneField` now stands in an extra `<div data-slot="field-touch-area">`, as wide as the field. CSS or a test that expects the input directly inside the field, such as `[data-slot=text-field] > input`, needs that step. `fieldInputClassName`, for a field you compose yourself, is the same as before.
