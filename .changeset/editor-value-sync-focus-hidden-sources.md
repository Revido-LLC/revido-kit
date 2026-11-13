---
"@revido-llc/kit": minor
---

Editor:
- A new controlled `value` is applied just after React commits, so reference chips and media no longer trigger React's "flushSync was called from inside a lifecycle method" error. If the user typed in that moment, their text wins.
- `EditorHandle.focus(position?: "start" | "end")` places the caret.
- A `ReferenceSource` can set `trigger: false`: it is never offered in a menu and only resolves chips already saved with its id (for example after a record type is renamed).
