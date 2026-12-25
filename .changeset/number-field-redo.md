---
"@revido/kit": patch
---

`NumberField`: undo and redo bring back the number as it was. Redo was refused after `1,250.5` replaced `250.5`, and undoing the 4 in `1,234` showed `1,23` again but saved 123 instead of 1.23.
