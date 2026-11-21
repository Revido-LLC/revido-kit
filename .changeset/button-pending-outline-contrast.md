---
"@revido-llc/kit": minor
---

`Button` gains `pending` for an in-flight action that must keep keyboard focus. It sets `aria-busy="true"` and `aria-disabled="true"` without the `disabled` attribute, ignores click, Enter and Space (and never submits a form or navigates an `href`), shows a decorative spinner before the label, and lets you replace the label while it runs (for example "Checking outcome…"). `loading` still disables natively and keeps its width; it and `disabled` win over `pending`. A passed `aria-busy` is no longer overwritten when `loading` is off. Use `pending` when the person just pressed the button from the keyboard, `loading` when the whole screen is blocked.

`ConversationOutline` lines were 1.40:1 (light) and 1.47:1 (dark) at rest against the page surface. They now use the new `border-graphic` colour token for meaning-bearing graphics with no text (outline ticks, markers): 3.84:1 light and 3.22:1 dark on the page surface, at least 3:1 on the canvas surface too, and a contrast test guards both. The current line stays stronger (5.04:1 light, 3.73:1 dark, and wider). `--border-graphic` / `bg-border-graphic` / `border-border-graphic` are available to apps.
