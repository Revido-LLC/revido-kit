---
"@revido/kit": minor
---

Every field with a label takes `hideRequiredMark`, for a form where every field is required: it leaves out the `*`, and the field stays required. To mark the optional fields instead, give a `TextField` `labelAction="Optional"`. `FieldLabel` takes it as well, for a field you compose yourself.
