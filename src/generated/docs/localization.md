# Kit localization

KitProvider and NextKitProvider accept a typed, partial `messages: KitMessages` catalog. Nested `KitProvider messages` merges a subtree's overrides with its parent (pass `motion={false}` when the root already provides motion). Missing entries use the English source key; changing a catalog updates controls without remounting them. Locale still controls React Aria's built-in translations, direction, dates and numbers. Kit does not select or bundle an app language.

`kitMessageKeys` lists every supported source message. Keys are complete English messages (including punctuation and spaces), not translated fragments. A value is either a string with named placeholders or a function receiving string/number values; functions can use Intl.PluralRules. Interpolation is plain text and never evaluates markup or recursively expands replacement values. Keep placeholders in translated strings.

```tsx
import { KitProvider, type KitMessages } from "@revido/kit";

const nl = {
  "Display options": "Weergaveopties",
  "{label}, customised": "{label}, aangepast",
  "Select row {row}": "Rij {row} selecteren",
  "Loading {label}": "{label} laden",
  "{count} more replies": ({ count }) =>
    Number(count) === 1 ? "Nog één antwoord" : `Nog ${count} antwoorden`,
} satisfies KitMessages;

<KitProvider locale="nl-NL" messages={nl}>{children}</KitProvider>;
<KitProvider motion={false} messages={{ "Close": "Sluiten" }}>{panel}</KitProvider>;
```

Visible app labels, option labels, record/document content, extra slash commands and application errors remain app-owned. Existing explicit label props keep precedence. Defaults in shared controls use the catalog so nested controls inherit translations; translate app-owned props alongside it. `priorityOptions(messages)`, `shortcutKeys(shortcut, { messages })` and `formatShortcut(shortcut, { messages })` accept the same catalog outside React; KbdGroup inherits it from the provider. Pure internal formatting helpers also receive the current formatter.

`{row}` in `Select {row}` (DataTable's row selection checkbox) is the row `id` unless the table gets `getRowLabel`. Pass `getRowLabel={(row) => row.invoiceNumber}` so assistive technology announces a readable name instead of a technical id; an empty result falls back to the `id`. The translated template is unchanged: `{row}` is filled with the label.

KitRenderer's `renderPlaceholder(type, diagnostics)` replaces the entire fallback, including loading states and developer diagnostics. Use it to render localized app copy instead of exposing validation messages:

```tsx
<KitRenderer spec={spec} renderPlaceholder={() => <p role="status">Deze inhoud is niet beschikbaar.</p>} />
```

## Every new override

For each row below, the prop is `KitProvider.messages[key]` (also `NextKitProvider.messages[key]` or nested `KitProvider.messages[key]`). File names identify the components and their internal parts; e.g. `display-options/display-options` is DisplayOptions. All listed keys retain their exact English default. These include accessible names, tooltips, live announcements, action labels, errors and empty states. Pure priority/keyboard helpers use their `messages` argument instead.

| Component / implementation | Message keys |
|---|---|
| draft-status/draft-status | `Loading draft…`; `Saved`; `Saving…`; `Offline · retrying`; `Not saved · retry`; `Retry` |
| agent/data-table-target | `clear row selection`; `clear the row filter`; `filter rows by “{query}”`; `select {count} rows`; `sort {column} ascending`; `sort {column} descending` |
| agent/proposal | `A person must review this suggestion`; `Accept`; `Accept suggestion`; `Couldn't save the decision. {error}`; `Reject`; `Reject suggestion`; `The selection mode changed.`; `The suggested option is no longer available.`; `The suggested tab is no longer available.`; `The suggested value is outside the current bounds.`; `There is no record in the suggested direction.`; `This control is disabled.`; `This drawer is closed.`; `This record changed. Review a new suggestion.`; `This suggestion belongs to a different record or field.`; `This suggestion's target is no longer mounted.`; `Try again.`; `{actor} suggests`; `{actor} suggests {description}` |
| agent/targets | `None`; `add a comment: {body}`; `close this record`; `collapse this section`; `expand this section`; `navigate to the next record`; `navigate to the previous record`; `open this record`; `select the {key} tab`; `set {label} to {value}` |
| agent/use-agent-proposals | `Awaiting reviewer` |
| alert-dialog/alert-dialog | `Cancel`; `Confirm`; `Delete`; `Press and hold the button for {seconds} seconds to confirm.` |
| amount/amount | `Not available` |
| avatar/avatar | `{count} more` |
| bar-chart/bar-chart | `Label`; `No data to display`; `Value`; `{name} data` |
| breadcrumbs/breadcrumbs | `Breadcrumbs`; `Show hidden breadcrumbs` |
| button/button | `(opens in a new tab)` |
| button/hold-to-confirm-button | `Press and hold for {seconds} seconds to confirm.` |
| calendar/calendar | `Back to days`; `Choose month, {month}`; `Choose year, {year}`; `Earlier years`; `Last 30 days`; `Last 7 days`; `Last month`; `Later years`; `Next year`; `Pick an end date`; `Previous year`; `Quick ranges`; `This month`; `This quarter`; `Today`; `Year to date`; `{count} day`; `{count} days` |
| callout/callout | `Dismiss message`; `Hide details`; `Show details` |
| callout/checklist | `Add`; `Blocked`; `Done`; `Missing`; `Open`; `Optional`; `Requirements`; `Requirements ready`; `Show {count} more requirements`; `To do`; `{action} {label}`; `{count} done` |
| color-picker/color-picker | `Hex`; `Hue`; `Preset colors`; `Saturation and brightness`; `Use {color}` |
| combobox/combobox | `Loading`; `Loading…`; `No results` |
| bulk-action-bar/bulk-action-bar | `Bulk actions`; `Clear`; `Clear selection`; `More actions`; `{count} selected` |
| steps/steps | `Completed`; `Not started`; `Progress`; `Step {current} of {total}` |
| step-dots/step-dots | `Steps`; `Step {current} of {total}` |
| tag-field/tag-field | `Remove {tag}` |
| command/command | `Command palette`; `Loading…` |
| data-grid/data-grid | `Arrow keys move cells. Enter or F2 edits. Escape cancels. Enter saves and moves down. Tab saves and moves across. Control Enter opens a record.`; `Cancel`; `Checked`; `Could not save`; `Editing disabled`; `Loading {label}`; `No records`; `Open`; `Open row {row}`; `Read only`; `Record`; `Resize {label}`; `Retry`; `Save`; `Saving {column}, row {row}`; `Select all rows`; `Select row {row}`; `Unchecked`; `{column}, row {row}`; `{column}, row {row} could not be saved`; `{column}, row {row} saved`; `{column}, row {row}: {error}`; `{label} columns` |
| data-table/data-table | `Loading`; `Loading {label}`; `Select {row}` |
| date-picker/date-picker | `Add date`; `Add dates`; `Clear`; `Done`; `End`; `End date`; `Start`; `Start date` |
| description-list/description-list | `None` |
| dialog/dialog | `Cancel` |
| disclosure/disclosure | `No {label} yet`; `items`; `{count} items` |
| display-options/display-options | `Ascending`; `Ascending — click for descending`; `Descending`; `Descending — click for ascending`; `Display`; `Display options`; `Display properties`; `Grouping`; `Layout`; `No grouping`; `Ordering`; `Reset to default`; `Show empty groups`; `{label}, customised` |
| editable-title/editable-title | `Name…` |
| file-drop-zone/file-drop-zone | `Accepted: {types}. `; `All file types. `; `Choose files`; `Choose files for {label}`; `Choose only one file.`; `Could not read the dropped files. Choose the files again.`; `Drop files here or choose files`; `Maximum {maxSize} bytes per file.`; `{file}: exceeds the {maxSize} byte size limit.`; `{file}: file type is not accepted. Allowed: {types}.`; `{label} errors` |
| filter-bar/filter-bar | `Active filters`; `Add filter`; `All filters`; `Clear`; `Clear all filters`; `Clear filters`; `Filter`; `Filters`; `Filter…`; `Loading options…`; `Next`; `Next results`; `No matching filters.`; `No matching options.`; `Previous`; `Previous results`; `Remove {label} filter`; `Search {label}…`; `is`; `is any of`; `is none of`; `is not`; `{count} selected`; `{count} selected in {label}`; `{label} operator`; `{label} values`; `{label} {operator} {values}`; `{label} · any of`; `{label}, {count} active` |
| inline-add-row/inline-add-row | `Could not create the item. Try again.`; `Open full form` |
| input/text-field | `Copied`; `Copy value`; `Copy {label}` |
| kanban/kanban | `Add item`; `Drop here`; `Kanban board` |
| kanban/kanban-card | `Card actions` |
| kbd/kbd | `Alt`; `Backspace`; `Ctrl`; `Del`; `Enter`; `Esc`; `Shift`; `Space`; `Tab`; `Win` |
| link/link | `(opens in a new tab)` |
| list-view/list-view | `Move up`; `Move down`; `Move {label} down`; `Move {label} up`; `Reordering is unavailable right now` |
| menu/menu | `Context menu` |
| meter/meter | `Not started`; `Remaining`; `projected` |
| multi-combobox/multi-combobox | `Could not load options`; `Create`; `Loading options`; `Loading…`; `No results`; `Options unavailable`; `Remove`; `Retry`; `Selected values`; `Show options` |
| one-time-code-field/one-time-code-field | `Digit {index} of {count}` |
| option/option | `High`; `Low`; `Medium`; `No priority`; `Urgent` |
| page/page-bar and page/page-header | `Back`; `Back to {label}`; `Breadcrumb`; `More page actions`; `Your questions`; `previous page` |
| page/page-header | `More page actions` |
| conversation/conversation-outline | `Your questions` |
| message/message-group | `Copy answer` |
| phone-field/phone-field | `Country code: {country} (+{code})`; `Enter a phone number.`; `Enter a valid phone number.` |
| address-fields/address-fields | `Address`; `Country`; field labels `Street`; `Street address`; `House number`; `Addition`; `Apartment, suite, etc.`; `Address line 3`; `City`; `District`; `Post town`; `Suburb`; `Neighbourhood`; `Townland`; `Village / township`; `Area`; `County`; `Department`; `Do/Si`; `Emirate`; `Island`; `Oblast`; `Parish`; `Prefecture`; `Province`; `State`; `Postal code`; `ZIP code`; `PIN code`; `Eircode`; `Sorting code`; errors `{label} is required.`; `Use a format like {example}.`; `Choose an option from the list.`; `Use at most {maxLength} characters.` (Dutch catalog: `addressMessagesNl`) |
| pagination/cursor-pagination | `Next results`; `Pagination`; `Previous results` |
| pagination/pagination | `Clear`; `Clear selection`; `Next page`; `Page {page}`; `Page {page} of {count}`; `Pagination`; `Previous page`; `Rows per page`; `Rows {count}`; `rows`; `{count} selected`; `{start}–{end} of {total} {itemLabel}` |
| peek/peek | `Resize peek` |
| progress-pill/progress-pill | `Progress` |
| progress-ring/progress-ring | `Progress` |
| property/property-link | `Add link`; `Edit {label}`; `https://…` |
| property/property-select | `Choose {label}`; `No options found.`; `Search {label}`; `Search…` |
| record-drawer/comment-visibility-badge | `Internal`; `Internal because the parent comment is internal`; `Internal — click to share with the client`; `Internal — only the team can see this comment`; `Shared`; `Shared — click to make internal` |
| record-drawer/record-actions | `Couldn't save.`; `Couldn't save. Try again.`; `Retry`; `{label} completed` |
| record-drawer/record-comments-layout | `Activity`; `Activity filter`; `Activity filters`; `All`; `Comment stream`; `Comments`; `Fields`; `Hide changes`; `Jump to latest`; `New`; `Record activity`; `Show {count} earlier update`; `Show {count} earlier updates`; `Status`; `and {count} more change`; `and {count} more changes`; `comment`; `event`; `{count} more replies`; `{kind} {date}` |
| record-drawer/record-drawer | `Action in progress`; `Discard`; `Discard changes?`; `Keep editing`; `Leave anyway`; `Record`; `Record properties`; `The action is still running. Leaving this record will not cancel it.`; `Your changes couldn't be saved. Discard them to leave this record, or keep editing and try again.` |
| record-drawer/record-footer | `Cancel` |
| record-drawer/record-header | `Back`; `Close`; `Collapse`; `Copy link`; `Copying link…`; `Couldn't copy link`; `Expand`; `Link to {label} copied`; `More actions`; `Next record`; `Previous record`; `Record actions`; `{current} of {total}` |
| records/record-list | `1 record`; `{count} records`; `This record isn't available to you`; `1 record isn't available to you`; `{count} records aren't available to you`; `Couldn't load this record`; `Couldn't load these records`; `Couldn't load 1 record`; `Couldn't load {count} records`; `Retry`; `Retrying…`; `Show {count} more` |
| records/record-peek | `Ask Rev about this`; `Open page`; `This record isn't available to you`; `Couldn't load this record`; `Couldn't load this section`; `Retry`; `Retrying…` |
| hover-card/hover-card | `Preview` |
| search-field/search-field | `Search` |
| select/select | `Select…` |
| sidebar/sidebar | `Close navigation`; `Collapse sidebar`; `Expand sidebar`; `Open navigation` |
| sort-menu/sort-menu | `Ascending`; `Descending`; `Direction`; `Order by`; `Reset to default`; `Sort`; `Sort by`; `{label}: default order`; `{label}: {field}, {direction}` |
| spinner/spinner | `Loading` |
| split-button/split-button | `Done`; `More options`; `Unable to complete the action. Try again.`; `{label} actions` |
| timeline/timeline | `Activity`; `Earlier`; `Show less`; `Time unavailable` |
| top-progress-bar/top-progress-bar | `Loading` |
| work-item/work-item | `Could not save the name. Try again.`; `Rename {name}` |
| work-item/work-item-columns | `0 SP`; `Estimate: 0 story points`; `Priority: {label}`; `Progress`; `Progress · {progress}%` |
| compose/renderer | `Can't render {type}` |
| editor/agent-target | `Accept`; `Accept suggestion`; `Could not apply this suggestion`; `Reject`; `Reject suggestion`; `Rev is writing…`; `The original anchor is missing or ambiguous. This suggestion is appended at the end for review.`; `{actor} suggests an edit` |
| editor/composer | `Resize composer`; `Send`; `Send comment` |
| editor/context-format-menu | `Comment`; `Format`; `Format text`; `Link`; `Turn into` |
| editor/editor | `Embed video`; `Upload image`; `Upload video`; `Write, or type / for commands`; `{count} words` |
| editor/extensions/inline-image | `Alt text`; `Cancel`; `Caption`; `Edit image`; `Image width`; `Save image`; `{width} pixels` |
| editor/extensions/slash-commands | `Bullet list`; `Code block`; `Divider`; `Embed a YouTube, Vimeo or Loom video`; `Heading {level}`; `Highlight a quotation`; `Image`; `Large section heading`; `Medium section heading`; `Numbered list`; `Ordered list of items`; `Organize content in rows and columns`; `Plain text paragraph`; `Quote`; `Separate sections with a line`; `Small section heading`; `Table`; `Task list`; `Text`; `Track items with checkboxes`; `Unordered list of items`; `Upload a video file`; `Upload an image`; `Upload video`; `Video`; `Write a block of code` |
| editor/extensions/upload-image | `Choose a video file`; `Choose an image file`; `Image upload isn't enabled here`; `Video upload isn't enabled here` |
| editor/extensions/upload-placeholder | `Image upload failed`; `Remove`; `Retry`; `Uploading {label}`; `Uploading {label} · {progress}%`; `Video upload failed` |
| editor/fixed-toolbar | `Align center`; `Align justify`; `Align left`; `Align right`; `Bold`; `Bullet list`; `Clear formatting`; `Code`; `Default`; `Editor formatting`; `Font`; `Font size`; `Highlight color`; `Italic`; `Link`; `Numbered list`; `Quote`; `Redo`; `Strikethrough`; `Text color`; `Underline`; `Undo` |
| editor/format-bar | `Comment`; `Format`; `Link`; `Text formatting`; `Turn into` |
| editor/link-field | `Apply link`; `Cancel`; `Link URL`; `Use https://, mailto:, or a relative URL.` |
| editor/media-session | `Image unavailable`; `Loading image…`; `Loading video…`; `Video unavailable` |
| editor/read-only | `Completed`; `Incomplete` |
| editor/reference-menu | `Loading {label}`; `No results`; `No {label} results`; `References` |
| editor/slash-menu | `Basic blocks`; `Insert block`; `Insert {label}`; `Lists`; `Other` |
| editor/suggestion-menu | `No results` |
| editor/video-field | `Cancel`; `Embed video`; `Use a YouTube, Vimeo, or Loom URL.`; `Video URL` |

## Existing overrides retained

These already exposed translations before this change; pass translated props directly. Shared string defaults also use the catalog when these props are omitted; the catalog does not translate app-supplied content.

| Component | Existing override props / slots |
|---|---|
| DisplayOptions | label, layoutLabel; layouts/groupOptions/orderings/settings/properties/toggles labels |
| DataGrid | aria-label, emptyState, disabledReason, readOnlyReason, column headers/options/reasons/render |
| MultiComboBox | label/aria-label, createLabel, emptyState, placeholder, loadError, errorMessage, option labels/descriptions |
| FileDropZone | label, children (drop instruction) |
| Spinner / CommandLoading | label, children (CommandLoading) |
| DialogClose / SheetClose / PeekClose | children, aria-label |
| AlertDialog | title, description, cancelLabel, confirmLabel, children |
| HoldToConfirmButton | holdHint, children |
| Callout | dismissLabel, expandLabel, collapseLabel, title, description, summary, actions |
| Checklist | aria-label, item.label/actionLabel/description, summary |
| ComboBox / Select / PropertySelect | label/aria-label, placeholder, emptyState (ComboBox); noneLabel (PropertySelect), options |
| PropertyLink | label, placeholder, emptyLabel |
| SearchField / TextField / NumberField | label/aria-label, placeholder, errorMessage |
| DatePicker / DateRangePicker | label/aria-label, emptyLabel |
| Calendar / RangeCalendar | aria-label; presets array labels (RangeCalendar) |
| Breadcrumbs | aria-label, item labels |
| CommandDialog | label |
| Pagination / CursorPagination | itemLabel (Pagination); summary, previousLabel, nextLabel (CursorPagination) |
| SortMenu | label, option.label/directionLabels |
| SplitButton | label, menuLabel, successLabel, errorMessage, action labels |
| Tabs / TabList | overflow.label, overflow.aria-label, tab children |
| Sidebar / SidebarTrigger | aria-label (Sidebar), label (SidebarTrigger) |
| Kanban / KanbanCard / KanbanEmptyState | aria-label (board), label (KanbanCardMenuButton), actionLabel/message (empty state) |
| Meter | label, valueText, remainderLabel, projectedLabel, valueOfLabel, segment/marker labels |
| Breakdown | aria-label, operatorLabels, line labels |
| ProgressPill | label, valueText, detail, tooltip |
| Amount | fallback, fallbackLabel, accessibleLabel |
| BarChart | title, aria-label, data labels |
| EditableTitle | placeholder, aria-label |
| InlineAddRow | label, placeholder, fullFormLabel |
| Timeline / TimelineItem / RecordCommentStream | aria-label (Timeline), earlierLabel/showMoreLabel/showLessLabel (Timeline), timeUnavailableLabel |
| RecordFooter / RecordDecisionBar | cancelLabel (footer), primary/secondary labels, message |
| Editor / EditorComposer / EditorReadOnly | aria-label (Editor), placeholder, extraSlashCommands, reference-source labels, media alt/caption; sendAction.label and footer slots (Composer) |
| Kbd / KbdGroup | children; shortcut options define app-specific keys |
| Core shortcuts | registerShortcuts(...definitions) accepts translated label/group/description fields |

React Aria owns search clear, number increment/decrement, selection, overlay dismiss and calendar navigation labels supplied by its hooks; set `locale` for those. Kit-owned labels layered on top use the catalog above. Programmatic enum values, keyboard events, action ids and validation diagnostics are not translation keys; diagnostics shown by KitRenderer are replaceable through renderPlaceholder.

## Chat

ChatThread, ChatBubble and ChatUnreadDivider inherit the message catalog, including
accessible article summaries, delivery state names, quote/reaction/media action names,
retry, history loading/error states and polite new-message announcements. The complete
Dutch thread in `chat.examples.tsx` demonstrates every chat-owned translation.
`groupChatMessages(messages, { locale, timeZone, now, messages })` is pure and accepts
the same `KitMessages` catalog for `Today` and `Yesterday`; weekdays and dates use Intl.
Pass the consumer's current catalog explicitly to this helper outside React. Time strings,
sender names, origin labels, system events, reaction emoji, filenames and player labels
are consumer content. `ChatBubble["aria-label"]` and `ChatThread["aria-label"]` override
the generated names. Rich bodies should supply a plain-text `text` summary or an explicit
article label. `ChatUnreadDivider.children` can override the visible count phrase.

## Chat message actions

| Implementation | English default keys |
|---|---|
| ChatMessageActions | `Message actions`, `React`, `Reply`, `More message actions` |
| ChatReactionPicker | `Choose a reaction`, `Quick reactions`, `More emoji`, `Search emoji`, `Emoji results`, `No emoji found`, `React with {emoji}` |
| ChatReplyPreview | `Replying to {sender}`, `Editing message`, `Cancel reply`, `Cancel editing`, `Photo`, `Audio`, `Video`, `Document` |

For Dutch: `messages={{ "Replying to {sender}": "Reageren op {sender}",
"Editing message": "Bericht bewerken", "Cancel reply": "Antwoord annuleren",
"Cancel editing": "Bewerken annuleren", "Search emoji": "Emoji zoeken" }}`.
Action item labels/reasons, sender names and snippet content are consumer-owned.
The compact emoji names include English/Dutch; locale chooses the accessible
name and search matches both. Supply `emojiList` for other names/languages.
