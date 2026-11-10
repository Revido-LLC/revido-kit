---
"@revido-llc/kit": patch
---

Select: close the open list on a press outside it. The list's popover is non-modal (so it can sit in Sheets and Dialogs), and React Aria never dismisses those on an outside press; as the topmost overlay it also kept a parent Popover, such as DisplayOptions, from closing. A press on the trigger still closes the list.
