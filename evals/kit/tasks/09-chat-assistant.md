# Assistant conversation

Build a chat with an assistant: a `Conversation` of `Message`s and a composer.
Sending a message adds it, shows that the assistant is responding, then adds a
fixed reply after one second. Start with an empty conversation and suggestions.

## Acceptance

- The empty state is Kit's, and a suggestion sends its text
- The waiting state is announced to assistive technology
- The composer cannot send an empty message
- Import from `@revido/kit`; no editor dependency is needed

## Checks

- requires `<Conversation\b`
- requires `<ConversationEmpty\b`
- requires `<Message\b`
- requires `<(TypingIndicator|WorkSteps)\b`
- forbids `@revido/kit/editor`
