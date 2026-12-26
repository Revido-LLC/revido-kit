---
"@revido/kit": minor
---

Parts for an inbox. `ConversationRow` is a row for conversations, tickets and emails in a `ListView`: avatar, title, time, preview, labels, a prepared reply with an amount, an owner, and actions that appear on hover and keyboard focus and are always visible on touch. `Skeleton variant="conversations"` has the same measurements.

`ThreadHeader` is the top of a conversation or record pane: avatar, title, one quiet line, labels, actions and an optional back button.

`EditorComposer` has a `header` above the text, `sendAction.showLabel` for a send button with text, and a finer `elevation="raised"`: a soft ring, a wide shadow, rounder corners and reading-size text. `DraftStatus status="ready"` says that a reply is ready and not sent yet.

`ComposerSurface` is the same sheet without an editor: a prepared reply with Edit and Send. It is in the main entry and does not load the editor. With `elevation="raised"` nothing moves when an `EditorComposer` takes its place.

`ConversationRow` has a `notice` line for what must stay in view with its button, such as "Sending" with Undo or "Price needed".

`EditorComposer` and `ComposerSurface` take a CSS length for `maxHeight`, such as `"36dvh"`. By default the text now takes at most 40% of the window's height, so a long reply leaves the conversation in view.

A composer `header` that is taller than its maximum fades out where it scrolls. The new `scroll-fade-y` utility does the same for any region that scrolls up and down.

`Conversation width="wide"` centres messages and composer in a 784px column. New `text-reading` size (15px on a 24px line) for text people read: messages, emails and replies.
