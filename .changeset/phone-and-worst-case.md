---
"@revido/kit": minor
---

Better on phones, and with very long or missing content. On a desktop nothing changes when the content fits.

Typing:

- Every field has 16px text on touch screens, so an iPhone no longer zooms in when you tap it. This also covers the editor, the composer, tag fields, dates, codes and names you edit in place.
- Fields ask for a fitting keyboard. `type="email"`, `"url"` and `"tel"` bring theirs, without capitals or autocorrect in addresses. Search fields, tag fields, `CommandInput`, `ComboBox`, `EditableTitle` and `InlineAddRow` name the Enter key after what it does. Your own `inputMode`, `enterKeyHint` and `autoCapitalize` win; `TextField` and `SearchField` now accept `autoCapitalize`.

Layers:

- `Sheet`, `Dialog`, `Peek`, `ResponsivePanel`, `ImageViewer`, `RecordDrawer`, `BulkActionBar`, toasts and the chat composer keep clear of the notch and the home bar on a page with `viewport-fit=cover`. `Sheet` and `Dialog` also stay above the on-screen keyboard. A bottom sheet is at most `95dvh` high by default.
- A scroll that reaches the end of a dialog, sheet or panel no longer moves the page behind it.

Touch:

- Toast buttons, table headers and small buttons in fields have 44px to press in height. In a `DataTable` the whole cell ticks its checkbox. The dots of `StepDots` stand further apart on touch, so a tap reaches the right one.
- Two quick taps on a button are two presses instead of a zoom, and a long press does not select its text.

Content:

- An email address, link or long compound breaks inside its box instead of running out of it, in every component: `body` has `overflow-wrap: break-word`.
- A name keeps its room in `ConversationRow`, `ThreadHeader`, `EmailMessage` and `EmailThread`. Long labels and dates end in an ellipsis or go to the next line, and so do the actions of a `ThreadHeader` on a small phone.
- Long labels no longer push other parts out of `FilterBar` chips, `SidebarItem`, `SidebarSection`, `SidebarGroup`, `StatCard`, `ListRowGroup`, `DataTable` headers and records in an editor. The buttons under a `ComposerSurface` and `EditorComposer` take two rows when one is too short.
- `Avatar` takes whole characters for initials, so an emoji is no longer cut in half.
- Hidden text for screen readers in a wide `DataTable` or `DataGrid` no longer makes the page scroll sideways.
- The boxes of a long `OneTimeCodeField` get narrower on a small phone instead of leaving the screen.
- A long word in the label of a field, `Checkbox`, `Switch` or `RadioGroupItem` breaks instead of leaving a small screen.
- With `revidoFont`, text on Android and Linux has the width of Inter before Inter arrives, so fewer lines break again. It needs `@revido/kit/css` or `css/base.css`.
- `PageBar` puts its controls closer together and to the edge on phones, so more of the title fits.
- A bottom `Sheet` and a `Dialog` keep clear of the notch of a phone on its side.
- A compact `EditorComposer` keeps its `header`, and what was typed in it, while it is closed.
- A sidebar that peeked over the page closes after the menu of one of its rows.
