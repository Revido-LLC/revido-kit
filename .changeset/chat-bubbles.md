---
"@revido/kit": minor
---

Chat bubbles have a new look that fits every messaging channel. Sent messages have the full brand color with white or dark text, whichever reads better; received ones are soft gray on the page. Corners are 20px, tight where the messages of a run meet. Text is 15px, messages stay in a centred column, and the avatar of a group stands beside its last message. Photos reach almost to the edge of the bubble, and without a caption they carry the time.

In the theme, `chat.outgoing` takes `"brand-solid"`, the new default; `"brand"` gives the soft tint. `chat.surface` is now the page, `chat.incoming` follows the surface, `chat.border` is `0` and `chat.radius` is `20` and no longer follows the dialog corner. Bubbles you place on a background of your own need one that received bubbles show on: `bg-chat`, or the page. To keep the earlier colors: `chat: { surface: "canvas", outgoing: "brand", border: 1, radius: 10 }`.

`ChatBubble` has a `draft` status for a prepared message that was not sent, with `draftLabel`, `onOpen` and `openLabel`; `footer` holds its actions, below the bubble. `MessagePreview` shows the same bubble: its actions moved below it, and it says "Not sent" when it has no `heading`. `time` is optional on `ChatBubble`, for drafts. A failed message says so below the bubble, also without `onRetry`.

New messages to translate: "Not sent" and "{sender}: {text}, {status}".
