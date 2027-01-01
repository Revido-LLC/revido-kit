---
"@revido/kit": patch
---

On touch screens a `Switch` with a label is 44px high to press, and so is each `Radio` of a `RadioGroup` with a label or description: its options stand further apart there. In a `RadioGroup` without either, the layout stays and each option reaches 4px above and below itself. A `Checkbox`, `Radio` or `RadioGroupItem` without a label reaches 6px around itself. In a selectable `DataGrid` the whole cell presses its checkbox. With a mouse nothing changes.
