---
"@revido/kit": patch
---

`Textarea` makes room for the `rows` you give it: `rows={5}` starts at five lines and grows with its text. Until now browsers that size a field by its content ignored it and showed one line. Without `rows` nothing changes: the field starts at one line.
