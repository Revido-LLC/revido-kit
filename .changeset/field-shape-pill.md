---
"@revido/kit": minor
---

Add `shape?: "control" | "pill"` (same names as Button `shape`) to the field family: Input, TextField, SearchField, Select, ComboBox, MultiComboBox, NumberField, DatePicker and DateRangePicker. Default stays `control` (6px), so existing screens do not change. `pill` rounds the frame and the inner buttons (clear, chevron, steppers, calendar) so fields can sit in a toolbar beside SegmentedControl, FilterButton and Button. `controlVariants`, `controlInputVariants`, `controlAffordanceVariants` and `fieldControlVariants` take `shape`. Multiline TextField and Textarea stay `control`. CommandTrigger no longer hard-codes `rounded-control`: it passes Button `shape` (default `control`, so it looks the same) and accepts `shape="pill"`.
