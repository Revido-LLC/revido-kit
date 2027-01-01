---
"@revido/kit": patch
---

Smaller downloads. `revidoFont` preloads only the upright font; the italic loads once a page shows italic text. `MessageCopyButton` and `MessageEditButton` no longer bring the rest of the chat code along. `Sheet`, `Peek` and `Calendar` import `motion/react-m`, so webpack leaves out the parts of Motion that the Kit does not use.
