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

## Languages the browser does not know

Browsers have no data for some languages, and then quietly use English or codes: Chromium has none for Albanian (`sq`), Icelandic (`is`) or Macedonian (`mk`). An app in such a language supplies three things itself.

- **Numbers:** `separators={{ decimal: ",", group: " " }}` on NumberField and CurrencyField.
- **Countries:** `countryNames={{ AL: "Shqipëri" }}`, or a function, on PhoneField and CountrySelect.
- **Dates and times:** message keys. They only take effect once translated; until then the browser's and React Aria's own words are used. A list has its names in the order of the key, separated by commas; a list with a name missing is ignored.

```tsx
const sq = {
  "January, February, March, April, May, June, July, August, September, October, November, December":
    "janar, shkurt, mars, prill, maj, qershor, korrik, gusht, shtator, tetor, nëntor, dhjetor",
  "Jan, Feb, Mar, Apr, May, Jun, Jul, Aug, Sep, Oct, Nov, Dec": "jan, shk, mar, pri, maj, qer, kor, gus, sht, tet, nën, dhj",
  "Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday": "e hënë, e martë, e mërkurë, e enjte, e premte, e shtunë, e diel",
  "Mon, Tue, Wed, Thu, Fri, Sat, Sun": "Hën, Mar, Mër, Enj, Pre, Sht, Die",
  "{month}/{day}/{year}": "{day}.{month}.{year}", // order and separators of a typed date
  "{month} {year}": "{month} {year}", // calendar title
  "{weekday}, {month} {day}, {year}": "{weekday}, {day} {month} {year}", // spoken name of a day
  "{weekday}, {month} {day}": "{weekday}, {day} {month}", // summary under the calendar
  "Previous": "Mbrapa", "Next": "Para", "Calendar": "Kalendari",
  "Day": "Dita", "Month": "Muaji", "Year": "Viti", "Hour": "Ora", "Minute": "Minuta", "Second": "Sekonda",
} satisfies KitMessages;
```

`dd`, `mm` and `yyyy` are the placeholders of an empty date, `Empty` its spoken value, and `Today, {date}`, `{date} selected`, `Today, {date} selected`, `First available date` and `Last available date` complete the spoken name of a day. `Increase {label}` and `Decrease {label}` name NumberField's buttons. The month names are Gregorian; other calendars keep the browser's names.

React Aria's live announcements (the month after paging, the chosen date) and its hints for selecting a range cannot be replaced and stay in the languages it ships.

## Every message key

This table is generated from the source by `pnpm build`; do not edit it.

For each row below, the prop is `KitProvider.messages[key]` (also `NextKitProvider.messages[key]` or nested `KitProvider.messages[key]`). File names identify the components and their internal parts; e.g. `display-options/display-options` is DisplayOptions. All listed keys retain their exact English default. These include accessible names, tooltips, live announcements, action labels, errors and empty states. Pure priority/keyboard helpers use their `messages` argument instead.

<!-- generated:messages -->
| Component / implementation | Message keys |
|---|---|
| agent/proposal | `A person must review this suggestion`; `Accept`; `Accept suggestion`; `Couldn't save the decision. {error}`; `Reject`; `Reject suggestion`; `The selection mode changed.`; `The suggested option is no longer available.`; `The suggested tab is no longer available.`; `The suggested value is outside the current bounds.`; `There is no record in the suggested direction.`; `This control is disabled.`; `This drawer is closed.`; `This record changed. Review a new suggestion.`; `This suggestion belongs to a different record or field.`; `This suggestion's target is no longer mounted.`; `Try again.`; `{actor} suggests`; `{actor} suggests {description}` |
| agent/targets/data-table | `clear row selection`; `clear the row filter`; `filter rows by “{query}”`; `select {count} rows`; `sort {column} ascending`; `sort {column} descending` |
| agent/targets/disclosure | `collapse this section`; `expand this section` |
| agent/targets/property-number | `None`; `set {label} to {value}` |
| agent/targets/property-select | `None`; `set {label} to {value}` |
| agent/targets/record-comments | `add a comment: {body}` |
| agent/targets/record-drawer | `close this record`; `navigate to the next record`; `navigate to the previous record`; `open this record` |
| agent/targets/step-dots | `Step {current} of {total}` |
| agent/targets/tabs | `select the {key} tab` |
| agent/use-agent-proposals | `Awaiting reviewer` |
| address-fields/address-data | `MD` |
| address-fields/address-fields | `Address`; `Choose an option from the list.`; `Country`; `This state doesn't match the postal code.`; `Use a format like {example}.`; `Use at most {maxLength} characters.`; `{label} is required.`; `{postcode} is in {state}.` |
| address-fields/address-format | `Addition`; `Address line 3`; `Apartment, suite, etc.`; `Area`; `City`; `County`; `Department`; `District`; `Do/Si`; `Eircode`; `Emirate`; `House number`; `Island`; `Neighbourhood`; `Oblast`; `PIN code`; `Parish`; `Post town`; `Postal code`; `Prefecture`; `Province`; `Sorting code`; `State`; `Street`; `Street address`; `Suburb`; `Townland`; `Village / township`; `ZIP code` |
| address-fields/address-messages | `Address line 3`; `Apartment, suite, etc.`; `District`; `Do/Si`; `Eircode`; `House number`; `Oblast`; `PIN code`; `Post town`; `Postal code`; `Sorting code`; `Street address`; `Townland`; `Village / township`; `ZIP code` |
| address-fields/us-zip-states | `MD` |
| alert-dialog/alert-dialog | `Cancel`; `Confirm`; `Delete`; `Press and hold the button for {seconds} seconds to confirm.` |
| alert-dialog/use-confirm | `Couldn't complete the action. Try again.` |
| amount/amount | `Not available` |
| attachment/attachment-card | `CSV`; `Excel`; `File`; `MD`; `Open {name}`; `PDF`; `Word` |
| attachment/attachment-chip | `Open {name}`; `Remove {name}`; `Retry {name}` |
| attachment/attachment-list | `+{count} more`; `Attachments` |
| attachment/attachment-preview | `Close`; `Could not preview this file`; `Download`; `Loading preview`; `Next file`; `Open in new tab`; `Preview unavailable`; `Previous file`; `Retry`; `Sheet {index}`; `Sheets`; `Showing the first part of this file.`; `{current} of {total}` |
| audio-player/audio-player | `Audio`; `Audio unavailable`; `Can't be played`; `Download`; `Download {name}`; `Pause`; `Play`; `Playback position`; `Speed {speed}×`; `Try again`; `{current} of {total}` |
| avatar/avatar | `{count} more` |
| bar-chart/bar-chart | `Bar chart`; `Label`; `Value` |
| breadcrumbs/breadcrumbs | `Breadcrumbs`; `Show hidden breadcrumbs` |
| bulk-action-bar/bulk-action-bar | `Bulk actions`; `Clear`; `Clear selection`; `More actions`; `{count} selected` |
| button/button | `(opens in a new tab)`; `Enter` |
| button/hold-to-confirm-button | `Press and hold for {seconds} seconds to confirm.` |
| calendar/calendar | `Back to days`; `Back to days, {year}`; `Choose month, {month}`; `Choose year, {year}`; `Earlier years`; `First available date`; `Last 30 days`; `Last 7 days`; `Last available date`; `Last month`; `Later years`; `Next`; `Next year`; `Pick an end date`; `Previous`; `Previous year`; `Quick ranges`; `This month`; `This quarter`; `Today`; `Today, {date}`; `Today, {date} selected`; `Year to date`; `{count} day`; `{count} days`; `{date} selected` |
| callout/callout | `Dismiss message`; `Hide details`; `Show details` |
| callout/checklist | `Add`; `Blocked`; `Done`; `Missing`; `Open`; `Optional`; `Requirements`; `Requirements ready`; `Show {count} more requirements`; `To do`; `{action} {label}`; `{count} done` |
| card/collapsible-card | `Hide details`; `Show details` |
| chat/chat-message-actions | `Message actions`; `More message actions`; `React`; `Reply` |
| chat/chat-reaction-picker | `Choose a reaction`; `Emoji results`; `More emoji`; `No emoji found`; `Quick reactions`; `React with {emoji}`; `Search emoji` |
| chat/chat-reply-preview | `Audio`; `Cancel editing`; `Cancel reply`; `Document`; `Editing message`; `Photo`; `Replying to {sender}`; `Video` |
| chat/chat-thread | `1 new message`; `Chat messages`; `Could not load older messages. Try again.`; `Jump to latest`; `Load older messages`; `Loading older messages…`; `{count} new messages` |
| chat/chat | `1 new message`; `Media unavailable`; `Message attachments`; `Not sent`; `Open {name}`; `Reply to {sender}: {text}`; `Retry`; `Retry sending message`; `This message was deleted`; `Unsupported message`; `delivered`; `edited`; `failed`; `read`; `sending`; `sent`; `{count} new messages`; `{emoji}, {count} reactions`; `{sender}, {time}: {text}`; `{sender}, {time}: {text}, {status}`; `{sender}: {text}, {status}` |
| chat/group-chat-messages | `Today`; `Yesterday` |
| chip/chip | `Backspace`; `Invalid`; `Remove`; `Remove {name}` |
| citation-marker/citation-marker | `Source {number}: {title}` |
| color-picker/color-picker | `Hex`; `Hue`; `Preset colors`; `Saturation and brightness`; `Use {color}` |
| combo-chart/combo-chart | `Combo chart` |
| combobox/combobox | `Enter`; `Loading`; `Loading…`; `No results` |
| command/command | `Command palette`; `Enter`; `Loading…` |
| context-meter/context-meter | `Context used`; `Estimating…` |
| conversation-empty/conversation-empty | `Suggestions` |
| conversation-row/conversation-row | `No subject`; `Unread`; `Waiting for a reply` |
| conversation/conversation-outline | `Your messages`; `Your questions` |
| conversation/conversation | `Conversation`; `Jump to latest` |
| currency-field/currency-field | `Enter a number without a minus sign.`; `Enter a valid amount.`; `Enter a whole number, without decimals.`; `Enter an amount.`; `Enter {max} or less.`; `Enter {min} or more.`; `Use at most {count} decimal.`; `Use at most {count} decimals.` |
| data-grid/data-grid | `Arrow keys move cells. Enter or F2 edits. Escape cancels. Enter saves and moves down. Tab saves and moves across. Control Enter opens a record.`; `Cancel`; `Checked`; `Could not save`; `Editing disabled`; `Enter`; `Loading {label}`; `No records`; `Open`; `Open row {row}`; `Read only`; `Record`; `Resize {label}`; `Retry`; `Save`; `Saving {column}, row {row}`; `Select all rows`; `Select row {row}`; `Tab`; `Unchecked`; `{column}, row {row}`; `{column}, row {row} could not be saved`; `{column}, row {row} saved`; `{column}, row {row}: {error}`; `{label} columns` |
| data-table/data-table | `Actions`; `Loading`; `Loading {label}`; `No rows`; `Select all rows`; `Select {row}`; `Selection`; `{count} items` |
| date-picker/date-picker | `Add date`; `Add dates`; `Calendar`; `Clear`; `Done`; `End`; `End date`; `Enter`; `Start`; `Start date` |
| date-picker/date-segment | `AM/PM`; `Day`; `Empty`; `Hour`; `Minute`; `Month`; `Second`; `Year`; `dd`; `mm`; `yyyy` |
| date-text/date-text | `No date`; `Time unavailable` |
| description-list/description-list | `None` |
| dialog/dialog | `Cancel` |
| disclosure/disclosure | `No {label} yet`; `items`; `{count} items` |
| display-options/display-options | `Ascending`; `Ascending — click for descending`; `Descending`; `Descending — click for ascending`; `Display`; `Display options`; `Display properties`; `Grouping`; `Layout`; `No grouping`; `Ordering`; `Reset to default`; `Show empty groups`; `{label}, customised` |
| draft-status/draft-status | `Loading draft…`; `Not saved · retry`; `Not sent yet`; `Offline · retrying`; `Reply ready`; `Retry`; `Saved`; `Saving…` |
| editable-title/editable-title | `Edit {label}`; `Enter`; `Name…` |
| email-message/email-message | `Attachments`; `Couldn't send`; `Date`; `Edit draft`; `Email from {sender}`; `From`; `Hide quoted text`; `Not sent`; `Retry`; `Sending…`; `Sent`; `Show details`; `Show quoted text`; `Subject`; `Unread`; `Unsent email from {sender}`; `bcc {recipients}`; `cc {recipients}`; `me`; `sending`; `sent`; `to {recipients}`; `{name} and {count} more` |
| email-message/email-thread | `1 message`; `Last activity: {time}`; `Unread`; `{count} earlier messages`; `{count} messages` |
| file-drop-zone/file-drop-zone | `Accepted: {types}. `; `All file types. `; `Choose files`; `Choose files for {label}`; `Choose only one file.`; `Could not read the dropped files. Choose the files again.`; `Drop files here or choose files`; `Maximum {maxSize} bytes per file.`; `Maximum {size} per file.`; `{file}: exceeds the {maxSize} byte size limit.`; `{file}: file type is not accepted. Allowed: {types}.`; `{file}: larger than {size}.`; `{label} errors` |
| file-preview/file-preview-dialog | `Download`; `Download the file to open it on your device.`; `Loading preview…`; `Preview isn't available for {type} files`; `Preview unavailable` |
| file-preview/file-preview | `1 page`; `Archive`; `File`; `Fit to view`; `Fit to width`; `Loading preview…`; `Open in new tab`; `PDF`; `Page {page} of {total}`; `Presentation`; `Showing {shown} of {total} pages. Download the file to see the rest.`; `Spreadsheet`; `Zoom in`; `Zoom out`; `{count} pages` |
| filter-bar/filter-bar | `Active filters`; `Add filter`; `All filters`; `Backspace`; `Clear`; `Clear all filters`; `Clear filters`; `Filter`; `Filters`; `Filter…`; `Loading options…`; `Next`; `Next results`; `No matching filters.`; `No matching options.`; `Previous`; `Previous results`; `Remove {label} filter`; `Search {label}…`; `is`; `is any of`; `is none of`; `is not`; `{count} selected`; `{count} selected in {label}`; `{label} operator`; `{label} values`; `{label} {operator} {values}`; `{label} · any of`; `{label}, {count} active` |
| grouped-bar-chart/grouped-bar-chart | `Grouped bar chart` |
| hover-card/hover-card | `Preview` |
| image-viewer/image-viewer | `Close`; `Image`; `Next`; `Previous` |
| inline-add-row/inline-add-row | `Could not create the item. Try again.`; `Enter`; `Open full form` |
| input/text-field | `Copied`; `Copy value`; `Copy {label}` |
| kanban/kanban-card | `Card actions` |
| kanban/kanban | `Add item`; `Drop here`; `Kanban board` |
| kbd/kbd | `Alt`; `Backspace`; `Ctrl`; `Del`; `Enter`; `Esc`; `Shift`; `Space`; `Tab`; `Win` |
| link/link | `(opens in a new tab)` |
| list-view/list-view | `Drag`; `Drag {label}`; `Move down`; `Move up`; `Move {label} down`; `Move {label} up`; `Reordering is unavailable right now` |
| menu/menu | `Context menu` |
| message-preview/message-preview | `Not sent` |
| message/message-actions | `Copied`; `Copy`; `Couldn't copy`; `Edit` |
| message/message-group | `Answer actions`; `Copy answer` |
| message/message | `+{count} more`; `Attachments`; `Message actions`; `This response did not finish. Review what was saved before retrying.`; `This response was cancelled. Any visible text is a saved partial response.` |
| meter/meter | `Not started`; `Remaining`; `projected`; `{value} of {total}` |
| model-picker/model-picker | `${input} / ${output} per M`; `Default`; `Loading models…`; `Model: {label}`; `Models`; `No models match`; `Search models`; `Select model`; `{amount} context` |
| multi-combobox/multi-combobox | `Backspace`; `Create`; `Loading options`; `Loading…`; `No results`; `Options unavailable`; `Remove`; `Selected values`; `Show options` |
| number-field/number-field | `Decrease {label}`; `Increase {label}` |
| one-time-code-field/one-time-code-field | `Backspace`; `Digit {index} of {count}` |
| option/option | `High`; `Low`; `Medium`; `No priority`; `Urgent` |
| page/page-bar | `Back to {label}`; `Breadcrumb`; `previous page` |
| page/page-header | `Back`; `More page actions`; `Your questions` |
| pagination/cursor-pagination | `Next results`; `Pagination`; `Previous results` |
| pagination/pagination | `Clear`; `Clear selection`; `Next page`; `Page {page}`; `Page {page} of {count}`; `Pagination`; `Previous page`; `Rows per page`; `Rows {count}`; `rows`; `{count} selected`; `{start}–{end} of {total} {itemLabel}` |
| peek/peek | `Enter`; `Resize peek`; `Tab` |
| person-name/person-name | `Unassigned` |
| phone-field/phone-field | `Country code: {country} (+{code})`; `Enter a phone number.`; `Enter a valid phone number.` |
| progress-pill/progress-pill | `Progress` |
| progress-ring/progress-ring | `Progress` |
| property/property-link | `Add link`; `Edit {label}`; `Enter`; `https://…` |
| property/property-select | `Choose {label}`; `No options found.`; `None`; `Search {label}`; `Search…`; `Select…` |
| recipient-field/recipient-chip | `Not a valid address`; `Remove` |
| recipient-field/recipient-fields | `Add {field}`; `Bcc`; `Cc`; `Recipients`; `To`; `and {count} more`; `{count} in Bcc` |
| recipient-field/recipient-line | `Actions for {name}`; `Backspace`; `Copy address`; `Edit`; `Enter`; `Loading options`; `Move to {field}`; `Press Enter to edit, or Space for more actions`; `Recipients`; `Remove`; `Tab`; `You can add up to {count} recipients`; `{address} is already added`; `{address} is already in {field}`; `{count} addresses are not valid`; `{count} addresses were already added`; `{count} recipients added`; `{name} added`; `{name} added, not a valid address`; `{name} moved to {field}`; `{name} removed`; `“{address}” is not a valid email address` |
| record-drawer/comment-visibility-badge | `Internal`; `Internal because the parent comment is internal`; `Internal — click to share with the client`; `Internal — only the team can see this comment`; `Shared`; `Shared — click to make internal` |
| record-drawer/record-actions | `Couldn't save.`; `Couldn't save. Try again.`; `Retry`; `{label} completed` |
| record-drawer/record-comments-layout | `Activity`; `Activity filter`; `Activity filters`; `All`; `Comment stream`; `Comments`; `Fields`; `Hide changes`; `Jump to latest`; `New`; `Record activity`; `Show {count} earlier update`; `Show {count} earlier updates`; `Status`; `and {count} more change`; `and {count} more changes`; `comment`; `event`; `{count} more replies`; `{kind} {date}` |
| record-drawer/record-drawer | `Action in progress`; `Discard`; `Discard changes?`; `Enter`; `Keep editing`; `Leave anyway`; `Record`; `Record properties`; `The action is still running. Leaving this record will not cancel it.`; `Your changes couldn't be saved. Discard them to leave this record, or keep editing and try again.` |
| record-drawer/record-event-line | `Time unavailable` |
| record-drawer/record-footer | `Cancel` |
| record-drawer/record-header | `Back`; `Close`; `Collapse`; `Copy link`; `Copying link…`; `Couldn't copy link`; `Esc`; `Expand`; `Link to {label} copied`; `More actions`; `Next record`; `Previous record`; `Record actions`; `{current} of {total}` |
| records/record-card | `Enter` |
| records/record-list | `1 record`; `1 record isn't available to you`; `Couldn't load 1 record`; `Couldn't load these records`; `Couldn't load this record`; `Couldn't load {count} records`; `Retry`; `Retrying…`; `Show {count} more`; `This record isn't available to you`; `{count} records`; `{count} records aren't available to you` |
| records/record-peek | `Ask Rev about this`; `Couldn't load this record`; `Couldn't load this section`; `Open page`; `Record`; `Retry`; `Retrying…`; `This record isn't available to you` |
| records/record-row | `Enter` |
| records/types | `Assignee`; `Bug`; `Client`; `Deal`; `Doc`; `Feature`; `Folder`; `Main contact`; `Meeting`; `Module`; `Person`; `Project`; `Proposal`; `Role`; `Task` |
| search-field/search-field | `Search` |
| select/select | `Select…` |
| setup-checklist/setup-checklist | `Done`; `Remaining`; `{count} more` |
| sidebar/sidebar | `Close navigation`; `Collapse sidebar`; `Expand sidebar`; `Open navigation` |
| sort-menu/sort-menu | `Ascending`; `Descending`; `Direction`; `Order by`; `Reset to default`; `Sort`; `Sort by`; `{label}: default order`; `{label}: {field}, {direction}` |
| spinner/spinner | `Loading` |
| split-button/split-button | `Done`; `More options`; `Unable to complete the action. Try again.`; `{label} actions` |
| stacked-bar-chart/stacked-bar-chart | `Stacked bar chart` |
| step-dots/step-dots | `Step {current} of {total}`; `Steps` |
| steps/steps | `Completed`; `Not started`; `Progress`; `Step {current} of {total}` |
| tabs/tabs | `Enter`; `More`; `More sections` |
| tag-field/tag-field | `Remove {tag}` |
| thread-header/thread-header | `Back` |
| tier-stepper/tier-stepper | `Decrease {label}`; `Increase {label}` |
| time-slot-picker/time-slot-picker | `Afternoon`; `Evening`; `Loading times…`; `Morning`; `No times available` |
| timeline/timeline | `Activity`; `Earlier`; `Show less`; `Show {count} more`; `Time unavailable` |
| top-progress-bar/top-progress-bar | `Loading` |
| typing-indicator/typing-indicator | `Assistant is responding` |
| weekly-hours/weekly-hours-editor | `Add hours on {day}`; `Closed`; `Copy the hours of {day}`; `Copy to`; `Enter a start and an end.`; `Every day`; `Hours of {day} copied: {days}`; `One day`; `Remove {hours} on {day}`; `The end must be after the start.`; `These hours overlap.`; `This day is full`; `Working days`; `{day}, end`; `{day}, end {number}`; `{day}, start`; `{day}, start {number}` |
| work-item/work-item-columns | `0 SP`; `Estimate: 0 story points`; `Priority: {label}`; `Progress`; `Progress · {progress}%` |
| work-item/work-item | `Could not save the name. Try again.`; `Enter`; `Rename {name}` |
| work-steps/work-steps | `1 step`; `Assistant is responding`; `Thinking`; `Worked for {duration} · {steps}`; `Writing the answer`; `{count} not completed`; `{count} steps` |
| compose/renderer | `Can't render {type}` |
| editor/agent-target | `Accept`; `Accept suggestion`; `Could not apply this suggestion`; `Reject`; `Reject suggestion`; `Rev is writing…`; `The original anchor is missing or ambiguous. This suggestion is appended at the end for review.`; `{actor} suggests an edit` |
| editor/composer | `Attach file`; `Drop files to attach`; `Resize composer`; `Send comment`; `Stop` |
| editor/context-format-menu | `Comment`; `Format`; `Format text`; `Link`; `Turn into` |
| editor/editor | `Embed video`; `Enter`; `Upload image`; `Upload video`; `Write, or type / for commands`; `{count} words` |
| editor/extensions/inline-image | `Alt text`; `Cancel`; `Caption`; `Edit image`; `Image width`; `Save image`; `{width} pixels` |
| editor/extensions/slash-commands | `Basic blocks`; `Bullet list`; `Code block`; `Divider`; `Embed a YouTube, Vimeo or Loom video`; `Heading {level}`; `Highlight a quotation`; `Image`; `Large section heading`; `Lists`; `Medium section heading`; `Numbered list`; `Ordered list of items`; `Organize content in rows and columns`; `Other`; `Plain text paragraph`; `Quote`; `Separate sections with a line`; `Small section heading`; `Table`; `Task list`; `Text`; `Track items with checkboxes`; `Unordered list of items`; `Upload a video file`; `Upload an image`; `Upload video`; `Video`; `Write a block of code` |
| editor/extensions/suggestions | `Enter`; `Tab` |
| editor/extensions/task-item | `Task item checkbox for {task}`; `Untitled task` |
| editor/extensions/upload-image | `Choose a video file`; `Choose an image file`; `Image upload isn't enabled here`; `Video upload isn't enabled here` |
| editor/extensions/upload-placeholder | `Image upload failed`; `Remove`; `Retry`; `Uploading {label}`; `Uploading {label} · {progress}%`; `Video upload failed` |
| editor/fixed-toolbar | `Align center`; `Align justify`; `Align left`; `Align right`; `Bold`; `Bullet list`; `Clear formatting`; `Code`; `Editor formatting`; `Italic`; `Link`; `Numbered list`; `Quote`; `Redo`; `Strikethrough`; `Underline`; `Undo` |
| editor/format-bar | `Comment`; `Format`; `Link`; `Text formatting`; `Turn into` |
| editor/link-field | `Apply link`; `Cancel`; `Enter`; `Link URL`; `Use https://, mailto:, or a relative URL.`; `https://…` |
| editor/media-session | `Image unavailable`; `Loading image…`; `Loading video…`; `Video unavailable` |
| editor/read-only | `Completed`; `Enter`; `Incomplete` |
| editor/reference-chip | `Open` |
| editor/reference-menu | `References`; `{label}, opens in a new tab` |
| editor/slash-menu | `Basic blocks`; `Insert block`; `Insert {label}`; `Lists`; `Other` |
| editor/suggestion-menu | `All`; `Filter by type`; `More`; `More filters`; `No results match "{query}"`; `No results yet`; `No {label} match "{query}"`; `No {label} yet`; `Or type a type word and a space, like {example}. Type words: {words}. Control, Shift and the arrow keys change the filter.`; `Searching…`; `Tip: type deal acme to search deals only`; `Tip: type doc onboarding to search docs only` |
| editor/text-style-controls | `Default`; `Font`; `Font size`; `Highlight color`; `Text color` |
| editor/types | `Basic blocks`; `Lists`; `Other` |
| editor/video-field | `Cancel`; `Embed video`; `Enter`; `Use a YouTube, Vimeo, or Loom URL.`; `Video URL`; `https://…` |
| map/map-area-editor | `Add a corner between corners {from} and {to}`; `Arrow keys move this corner, Delete removes it.`; `Backspace`; `Clear`; `Corner {index} of {total}`; `Drag a corner to move it, or tap the map to add one.`; `Drag the corner or use the arrow keys to move it.`; `Enter`; `Enter adds a corner here.`; `Remove corner`; `Start with a square`; `Tab`; `Tap the map to add the first corner.`; `Tap the map to add the next corner.`; `The outline crosses itself`; `This area has {count} corners, the most it can have.`; `Undo` |
| map/map-pin-picker | `Couldn't find your location. Tap the map instead.`; `Tap the map or use the arrow keys to move the point.`; `Tap the map to set the point.`; `Use my location`; `Use the center of the map` |
| map/map-split | `List or map` |
| map/map-view | `Check your connection and try again.`; `Couldn't load the map`; `Fit to view`; `Loading the map…`; `No connection`; `Retry`; `The map comes back by itself when you're online.`; `The map isn't available`; `The map isn't set up yet`; `You can keep working without it.`; `Zoom in`; `Zoom out` |
| lib/chart-frame | `Category`; `No data to display`; `Total`; `{name} data` |
| lib/date-names | `Jan, Feb, Mar, Apr, May, Jun, Jul, Aug, Sep, Oct, Nov, Dec`; `January, February, March, April, May, June, July, August, September, October, November, December`; `Mon, Tue, Wed, Thu, Fri, Sat, Sun`; `Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday`; `{month} {year}`; `{month}/{day}/{year}`; `{weekday}, {month} {day}`; `{weekday}, {month} {day}, {year}` |
| lib/load-failure | `Retry` |
| lib/use-remote-options | `Could not load options` |
<!-- /generated:messages -->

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
