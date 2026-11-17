---
"@revido-llc/kit": minor
---

Add `OneTimeCodeField`: a segmented one-time-code input for 2FA / TOTP and verification codes. One box per character (`length`, default 6), optional `groupSize` for the grouped `123 456` look, digits only by default (`inputMode="numeric"`, `autoComplete="one-time-code"`) or `characters="alphanumeric"`. Typing advances, Backspace on an empty box goes back, arrow keys move, and pasting or autofilling a full code into any box fills every box. `onComplete(code)` fires when the last box is filled. Supports `value` / `defaultValue` / `onChange`, `label`, `description`, `errorMessage`, `isInvalid`, `isDisabled`, `isRequired`, `autoFocus`, `name` (one hidden input with the whole code) and `size` (`sm` / `md` / `lg`). Box names come from the new `Digit {index} of {count}` message.
