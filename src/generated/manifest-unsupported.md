# Manifest extraction gaps

Runtime export gaps: none.

## Accordion

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `expandedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `defaultExpandedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `onExpandedChange.payload` — Set is a runtime collection; supply a JSON array or object binding.
- `onExpandedChange` — Event handler; use component events/actions with an app binding.
- `ref` — DOM escape hatch or mounted reference; not settable.

## AccordionContent

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.

## AccordionItem

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onExpandedChange` — Event handler; use component events/actions with an app binding.

## AccordionTrigger

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.

## AddressFields

- `ref` — DOM escape hatch or mounted reference; not settable.
- `onChange.details.format.postalCodePattern` — RegExp is a runtime object, not a JSON object.
- `onChange.details.format.subdivisions[].key` — DOM escape hatch or mounted reference; not settable.
- `onChange` — Event handler; use component events/actions with an app binding.
- `errorMessage` — Function or render prop; needs app code.

## AlertDialog

- `onConfirm` — Event handler; use component events/actions with an app binding.
- `onError.payload` — unknown has no JSON value contract.
- `onError` — Event handler; use component events/actions with an app binding.
- `onCancel` — Event handler; use component events/actions with an app binding.
- `onOpenChange` — Event handler; use component events/actions with an app binding.
- `finalFocusRef` — React refs point to mounted objects; wire them in the app.

## Amount

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.

## AnnouncementBadge

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.

## AppFrame

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `contentRef` — React refs point to mounted objects; wire them in the app.

## AttachmentCard

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `onOpen` — Event handler; use component events/actions with an app binding.
- `ref` — DOM escape hatch or mounted reference; not settable.

## AttachmentChip

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `onRemove` — Event handler; use component events/actions with an app binding.
- `onRetry` — Event handler; use component events/actions with an app binding.
- `onOpen` — Event handler; use component events/actions with an app binding.
- `ref` — DOM escape hatch or mounted reference; not settable.

## AttachmentList

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `onRemove` — Event handler; use component events/actions with an app binding.
- `onRetry` — Event handler; use component events/actions with an app binding.
- `onOpen` — Event handler; use component events/actions with an app binding.
- `openLabel` — Function or render prop; needs app code.
- `moreLabel` — Function or render prop; needs app code.
- `typeLabel` — Function or render prop; needs app code.
- `ref` — DOM escape hatch or mounted reference; not settable.

## AttachmentPreview

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `content.onRetry` — Event handler; use component events/actions with an app binding.
- `onOpenChange` — Event handler; use component events/actions with an app binding.
- `onNavigate` — Event handler; use component events/actions with an app binding.
- `positionLabel` — Function or render prop; needs app code.
- `sheetLabel` — Function or render prop; needs app code.
- `ref` — DOM escape hatch or mounted reference; not settable.

## AudioPlayer

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onDownload` — Event handler; use component events/actions with an app binding.
- `onPlay` — Event handler; use component events/actions with an app binding.
- `onPause` — Event handler; use component events/actions with an app binding.
- `onEnded` — Event handler; use component events/actions with an app binding.
- `onError` — Event handler; use component events/actions with an app binding.

## AuthLayout

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## Avatar

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## AvatarFallback

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## AvatarGroup

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## AvatarImage

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `onLoadingStatusChange` — Event handler; use component events/actions with an app binding.

## Badge

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.

## BarChart

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `valueFormat` — Function or render prop; needs app code.

## Breadcrumbs

- `items[].onAction` — Event handler; use component events/actions with an app binding.

## Breakdown

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.

## BulkActionBar

- `ref` — DOM escape hatch or mounted reference; not settable.
- `onClear` — Event handler; use component events/actions with an app binding.

## Button

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onPress` — Event handler; use component events/actions with an app binding.
- `onPressStart.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressStart` — Event handler; use component events/actions with an app binding.
- `onPressEnd.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressEnd` — Event handler; use component events/actions with an app binding.

## ButtonGroup

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.

## Calendar

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `value` — Unresolved generic T requires an app binding.
- `defaultValue` — Unresolved generic T requires an app binding.

## Callout

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `icon` — Function or render prop; needs app code.
- `onDismiss` — Event handler; use component events/actions with an app binding.
- `onExpandedChange` — Event handler; use component events/actions with an app binding.
- `summary` — Function or render prop; needs app code.

## Card

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## CardAction

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## CardContent

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## CardDescription

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## CardFooter

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## CardHeader

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## CardTitle

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## ChatBubble

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onReactionClick.payload.onPress` — Event handler; use component events/actions with an app binding.
- `onReactionClick` — Event handler; use component events/actions with an app binding.
- `onOpen` — Event handler; use component events/actions with an app binding.
- `onRetry` — Event handler; use component events/actions with an app binding.
- `onQuoteClick` — Event handler; use component events/actions with an app binding.
- `reactions[].onPress` — Event handler; use component events/actions with an app binding.
- `attachments[].onOpen` — Event handler; use component events/actions with an app binding.
- `attachments[].onDownload` — Event handler; use component events/actions with an app binding.
- `attachments[].onPlay` — Event handler; use component events/actions with an app binding.
- `attachments[].onPause` — Event handler; use component events/actions with an app binding.
- `attachments[].onEnded` — Event handler; use component events/actions with an app binding.
- `attachments[].onError` — Event handler; use component events/actions with an app binding.

## ChatComposerShell

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## ChatDaySeparator

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## ChatMessageActions

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `onReact` — Event handler; use component events/actions with an app binding.
- `onReply` — Event handler; use component events/actions with an app binding.
- `items[].onPress` — Event handler; use component events/actions with an app binding.
- `onEditShortcut` — Event handler; use component events/actions with an app binding.

## ChatMessageGroup

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.

## ChatReactionPicker

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `onChange` — Event handler; use component events/actions with an app binding.
- `onOpenChange` — Event handler; use component events/actions with an app binding.

## ChatReplyPreview

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `onCancel` — Event handler; use component events/actions with an app binding.

## ChatSystemNotice

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## ChatThread

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `onLoadOlder` — Event handler; use component events/actions with an app binding.
- `onKeyDown.payload` — KeyboardEvent<HTMLDivElement> contains browser objects; bind the event in the app.
- `onKeyDown` — Event handler; use component events/actions with an app binding.

## ChatUnreadDivider

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## Checkbox

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onChange` — Event handler; use component events/actions with an app binding.
- `onCheckedChange` — Event handler; use component events/actions with an app binding.

## CheckboxGroup

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `errorMessage` — Function or render prop; needs app code.

## Checklist

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `items[].onAction` — Event handler; use component events/actions with an app binding.
- `summary` — Function or render prop; needs app code.
- `onShowAll` — Event handler; use component events/actions with an app binding.

## Chip

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onRemove` — Event handler; use component events/actions with an app binding.
- `onPress` — Event handler; use component events/actions with an app binding.

## CitationMarker

- `onOpen` — Event handler; use component events/actions with an app binding.

## CollapsibleCard

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onExpandedChange` — Event handler; use component events/actions with an app binding.

## ColorPicker

- `onChange` — Event handler; use component events/actions with an app binding.
- `onOpenChange` — Event handler; use component events/actions with an app binding.
- `ref` — DOM escape hatch or mounted reference; not settable.

## ComboBox

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onSelectionChange` — Event handler; use component events/actions with an app binding.
- `errorMessage` — Function or render prop; needs app code.
- `onOpenChange` — Event handler; use component events/actions with an app binding.

## ComboChart

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `valueFormat` — Function or render prop; needs app code.
- `deltaFormat` — Function or render prop; needs app code.
- `onCategoryPress` — Event handler; use component events/actions with an app binding.

## Command

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `onValueChange` — Event handler; use component events/actions with an app binding.

## CommandDialog

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `onOpenChange` — Event handler; use component events/actions with an app binding.
- `onValueChange` — Event handler; use component events/actions with an app binding.

## CommandEmpty

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## CommandGroup

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## CommandInput

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `onValueChange` — Event handler; use component events/actions with an app binding.

## CommandItem

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## CommandList

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## CommandLoading

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## CommandSeparator

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## CommandTrigger

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onPress` — Event handler; use component events/actions with an app binding.
- `onPressStart.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressStart` — Event handler; use component events/actions with an app binding.
- `onPressEnd.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressEnd` — Event handler; use component events/actions with an app binding.
- `onSearchText` — Event handler; use component events/actions with an app binding.

## CommentVisibilityBadge

- `onPress` — Event handler; use component events/actions with an app binding.

## ComposerSurface

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.

## ContextMenu

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `onClose` — Event handler; use component events/actions with an app binding.
- `selectedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `defaultSelectedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `onSelectionChange.payload` — Set is a runtime collection; supply a JSON array or object binding.
- `onSelectionChange` — Event handler; use component events/actions with an app binding.
- `children` — Function or render prop; needs app code.

## ContextMeter

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.

## Conversation

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `logRef` — React refs point to mounted objects; wire them in the app.
- `onLogScroll.payload` — UIEvent<HTMLDivElement, UIEvent> contains browser objects; bind the event in the app.
- `onLogScroll` — Event handler; use component events/actions with an app binding.

## ConversationEmpty

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `icon` — Function or render prop; needs app code.
- `suggestions[].icon` — Function or render prop; needs app code.
- `onSuggestion.payload.icon` — Function or render prop; needs app code.
- `onSuggestion` — Event handler; use component events/actions with an app binding.

## ConversationOutline

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `scrollContainer` — React refs point to mounted objects; wire them in the app.

## ConversationOutlineButton

- `scrollContainer` — React refs point to mounted objects; wire them in the app.

## ConversationOutlineMenu

- `scrollContainer` — React refs point to mounted objects; wire them in the app.

## ConversationRow

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `value` — object is not a supported JSON type.

## CountChip

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.

## CountryFlag

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.

## CountrySelect

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onChange` — Event handler; use component events/actions with an app binding.
- `countryNames` — Function or render prop; needs app code.
- `errorMessage` — Function or render prop; needs app code.
- `onOpenChange` — Event handler; use component events/actions with an app binding.

## CurrencyField

- `ref` — DOM escape hatch or mounted reference; not settable.
- `errorMessage` — Function or render prop; needs app code.
- `onChange` — Event handler; use component events/actions with an app binding.
- `onFocus.payload` — FocusEvent<HTMLInputElement, Element> contains browser objects; bind the event in the app.
- `onFocus` — Event handler; use component events/actions with an app binding.
- `onBlur.payload` — FocusEvent<HTMLInputElement, Element> contains browser objects; bind the event in the app.
- `onBlur` — Event handler; use component events/actions with an app binding.

## CursorPagination

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onPrevious` — Event handler; use component events/actions with an app binding.
- `onNext` — Event handler; use component events/actions with an app binding.

## DataGrid

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `data[]` — Unresolved generic T requires an app binding.
- `columns[].isDisabled` — Function or render prop; needs app code.
- `columns[].isReadOnly` — Function or render prop; needs app code.
- `columns[].disabledReason` — Function or render prop; needs app code.
- `columns[].readOnlyReason` — Function or render prop; needs app code.
- `columns[].render` — Function or render prop; needs app code.
- `columns[].getValue` — Function or render prop; needs app code.
- `columns[].loadOptions` — Function or render prop; needs app code.
- `onCellCommit` — Event handler; use component events/actions with an app binding.
- `onColumnVisibilityChange` — Event handler; use component events/actions with an app binding.
- `onColumnWidthsChange` — Event handler; use component events/actions with an app binding.
- `onRowSelectionChange` — Event handler; use component events/actions with an app binding.
- `onRowOpen.payload` — Unresolved generic T requires an app binding.
- `onRowOpen` — Event handler; use component events/actions with an app binding.

## DataTable

- `onRowSelectionChange` — Event handler; use component events/actions with an app binding.
- `onSortingChange` — Event handler; use component events/actions with an app binding.
- `onPaginationChange` — Event handler; use component events/actions with an app binding.
- `maxHeight` — `${number}rem` is not a supported JSON type.
- `maxHeight` — `${number}vh` is not a supported JSON type.
- `maxHeight` — `${number}dvh` is not a supported JSON type.
- `maxHeight` — `var(--${string})` is not a supported JSON type.
- `maxHeight` — `calc(${string})` is not a supported JSON type.
- `firstColumnWidth` — `${number}rem` is not a supported JSON type.
- `firstColumnWidth` — `var(--${string})` is not a supported JSON type.
- `columnWidths.*` — `${number}rem` is not a supported JSON type.
- `columnWidths.*` — `var(--${string})` is not a supported JSON type.
- `columnWidths.*.width` — `${number}rem` is not a supported JSON type.
- `columnWidths.*.width` — `var(--${string})` is not a supported JSON type.
- `columnWidths.*.minWidth` — `${number}rem` is not a supported JSON type.
- `columnWidths.*.minWidth` — `var(--${string})` is not a supported JSON type.
- `columnWidths.*.maxWidth` — `${number}rem` is not a supported JSON type.
- `columnWidths.*.maxWidth` — `var(--${string})` is not a supported JSON type.
- `onRowAction.payload` — Unresolved generic TData requires an app binding.
- `onRowAction` — Event handler; use component events/actions with an app binding.
- `onRowPress.row` — Unresolved generic TData requires an app binding.
- `onRowPress.event.currentTarget` — HTMLTableRowElement is a runtime object, not a JSON object.
- `onRowPress.event.target` — Element is a runtime object, not a JSON object.
- `onRowPress.event.key` — DOM escape hatch or mounted reference; not settable.
- `onRowPress.event.continuePropagation` — Function or render prop; needs app code.
- `onRowPress` — Event handler; use component events/actions with an app binding.
- `getRowLabel` — Function or render prop; needs app code.
- `isRowDisabled` — Function or render prop; needs app code.
- `renderGroupHeader` — Function or render prop; needs app code.
- `renderRowDetails` — Function or render prop; needs app code.
- `rowDataAttributes` — Function or render prop; needs app code.
- `footerDataAttributes` — DataTableDataAttributes has no expressible JSON fields.

## DatePicker

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onCommit.payload` — CalendarDate is a runtime object, not a JSON object.
- `onCommit.payload` — CalendarDateTime is a runtime object, not a JSON object.
- `onCommit.payload` — ZonedDateTime is a runtime object, not a JSON object.
- `onCommit` — Event handler; use component events/actions with an app binding.
- `errorMessage` — Function or render prop; needs app code.
- `value` — Unresolved generic T requires an app binding.
- `defaultValue` — Unresolved generic T requires an app binding.
- `onOpenChange` — Event handler; use component events/actions with an app binding.

## DateRangePicker

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `errorMessage` — Function or render prop; needs app code.
- `value.start` — Unresolved generic T requires an app binding.
- `value.end` — Unresolved generic T requires an app binding.
- `defaultValue.start` — Unresolved generic T requires an app binding.
- `defaultValue.end` — Unresolved generic T requires an app binding.
- `onOpenChange` — Event handler; use component events/actions with an app binding.

## DateText

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `value` — Date is a runtime object, not a JSON object.
- `now` — Date is a runtime object, not a JSON object.

## DescriptionList

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.

## Dialog

- `children` — Function or render prop; needs app code.
- `onOpenChange` — Event handler; use component events/actions with an app binding.
- `initialFocusRef` — React refs point to mounted objects; wire them in the app.
- `finalFocusRef` — React refs point to mounted objects; wire them in the app.

## DialogBody

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## DialogClose

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onPress` — Event handler; use component events/actions with an app binding.
- `onPressStart.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressStart` — Event handler; use component events/actions with an app binding.
- `onPressEnd.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressEnd` — Event handler; use component events/actions with an app binding.

## DialogDescription

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## DialogFooter

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## DialogHeader

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## DialogTitle

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## DialogTrigger

- `onOpenChange` — Event handler; use component events/actions with an app binding.

## Disclosure

- `addAction.onPress` — Event handler; use component events/actions with an app binding.
- `emptyIcon` — Function or render prop; needs app code.
- `onExpandedChange` — Event handler; use component events/actions with an app binding.

## DisplayOptions

- `onChange` — Event handler; use component events/actions with an app binding.

## DraftStatus

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onRetry` — Event handler; use component events/actions with an app binding.

## EditableTitle

- `onChange` — Event handler; use component events/actions with an app binding.
- `onBlur` — Event handler; use component events/actions with an app binding.
- `onKeyDown.payload` — KeyboardEvent<HTMLTextAreaElement> contains browser objects; bind the event in the app.
- `onKeyDown` — Event handler; use component events/actions with an app binding.
- `inputRef` — React refs point to mounted objects; wire them in the app.

## Editor

- `onChange.payload.json.content[].attrs.*` — unknown has no JSON value contract.
- `onChange.payload.json.content[].content` — Recursive type requires a bounded app schema.
- `onChange.payload.json.content[].marks[].attrs.*` — unknown has no JSON value contract.
- `onChange` — Event handler; use component events/actions with an app binding.
- `sources[].search` — Function or render prop; needs app code.
- `sources[].canOpen` — Function or render prop; needs app code.
- `sources[].renderItem` — Function or render prop; needs app code.
- `sources[].renderChip` — Function or render prop; needs app code.
- `sources[].renderPreview` — Function or render prop; needs app code.
- `sources[].href` — Function or render prop; needs app code.
- `sources[].toMarkdown` — Function or render prop; needs app code.
- `triggerMenus.*.emptyAction.onAction` — Event handler; use component events/actions with an app binding.
- `menuAnchorRef` — React refs point to mounted objects; wire them in the app.
- `commentAnchors.onCommentSelection` — Event handler; use component events/actions with an app binding.
- `commentAnchors.onAnchorClick` — Event handler; use component events/actions with an app binding.
- `onUploadImage.file` — File is a runtime object, not a JSON object.
- `onUploadImage.ctx.onProgress` — Event handler; use component events/actions with an app binding.
- `onUploadImage.ctx` — { onProgress: (progress: number) => void; } has no expressible JSON fields.
- `onUploadImage` — Event handler; use component events/actions with an app binding.
- `onUploadVideo.file` — File is a runtime object, not a JSON object.
- `onUploadVideo.ctx.onProgress` — Event handler; use component events/actions with an app binding.
- `onUploadVideo.ctx` — { onProgress: (progress: number) => void; } has no expressible JSON fields.
- `onUploadVideo` — Event handler; use component events/actions with an app binding.
- `resolveMediaSrc` — Function or render prop; needs app code.
- `extraSlashCommands[].run` — Function or render prop; needs app code.
- `onSubmit.payload` — KeyboardEvent contains browser objects; bind the event in the app.
- `onSubmit` — Event handler; use component events/actions with an app binding.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onPaste.payload` — ClipboardEvent contains browser objects; bind the event in the app.
- `onPaste` — Event handler; use component events/actions with an app binding.
- `agent.onComment` — Event handler; use component events/actions with an app binding.
- `agent.onProposalDecision` — Event handler; use component events/actions with an app binding.

## EditorComposer

- `sendAction.onPress` — Event handler; use component events/actions with an app binding.
- `stopAction.onPress` — Event handler; use component events/actions with an app binding.
- `attachments.onRemove` — Event handler; use component events/actions with an app binding.
- `attachments.onRetry` — Event handler; use component events/actions with an app binding.
- `onOpenAttachment` — Event handler; use component events/actions with an app binding.
- `attachAction.onFiles` — Event handler; use component events/actions with an app binding.
- `containerRef` — React refs point to mounted objects; wire them in the app.
- `onChange.payload.json.content[].attrs.*` — unknown has no JSON value contract.
- `onChange.payload.json.content[].content` — Recursive type requires a bounded app schema.
- `onChange.payload.json.content[].marks[].attrs.*` — unknown has no JSON value contract.
- `onChange` — Event handler; use component events/actions with an app binding.
- `sources[].search` — Function or render prop; needs app code.
- `sources[].canOpen` — Function or render prop; needs app code.
- `sources[].renderItem` — Function or render prop; needs app code.
- `sources[].renderChip` — Function or render prop; needs app code.
- `sources[].renderPreview` — Function or render prop; needs app code.
- `sources[].href` — Function or render prop; needs app code.
- `sources[].toMarkdown` — Function or render prop; needs app code.
- `triggerMenus.*.emptyAction.onAction` — Event handler; use component events/actions with an app binding.
- `menuAnchorRef` — React refs point to mounted objects; wire them in the app.
- `commentAnchors.onCommentSelection` — Event handler; use component events/actions with an app binding.
- `commentAnchors.onAnchorClick` — Event handler; use component events/actions with an app binding.
- `onUploadImage.file` — File is a runtime object, not a JSON object.
- `onUploadImage.ctx.onProgress` — Event handler; use component events/actions with an app binding.
- `onUploadImage.ctx` — { onProgress: (progress: number) => void; } has no expressible JSON fields.
- `onUploadImage` — Event handler; use component events/actions with an app binding.
- `onUploadVideo.file` — File is a runtime object, not a JSON object.
- `onUploadVideo.ctx.onProgress` — Event handler; use component events/actions with an app binding.
- `onUploadVideo.ctx` — { onProgress: (progress: number) => void; } has no expressible JSON fields.
- `onUploadVideo` — Event handler; use component events/actions with an app binding.
- `resolveMediaSrc` — Function or render prop; needs app code.
- `extraSlashCommands[].run` — Function or render prop; needs app code.
- `onSubmit.payload` — KeyboardEvent contains browser objects; bind the event in the app.
- `onSubmit` — Event handler; use component events/actions with an app binding.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onPaste.payload` — ClipboardEvent contains browser objects; bind the event in the app.
- `onPaste` — Event handler; use component events/actions with an app binding.
- `agent.onComment` — Event handler; use component events/actions with an app binding.
- `agent.onProposalDecision` — Event handler; use component events/actions with an app binding.

## EditorProvider

- `sources[].search` — Function or render prop; needs app code.
- `sources[].canOpen` — Function or render prop; needs app code.
- `sources[].renderItem` — Function or render prop; needs app code.
- `sources[].renderChip` — Function or render prop; needs app code.
- `sources[].renderPreview` — Function or render prop; needs app code.
- `sources[].href` — Function or render prop; needs app code.
- `sources[].toMarkdown` — Function or render prop; needs app code.
- `resolveMediaSrc` — Function or render prop; needs app code.

## EditorReadOnly

- `commentAnchors.onCommentSelection` — Event handler; use component events/actions with an app binding.
- `commentAnchors.onAnchorClick` — Event handler; use component events/actions with an app binding.
- `sources[].search` — Function or render prop; needs app code.
- `sources[].canOpen` — Function or render prop; needs app code.
- `sources[].renderItem` — Function or render prop; needs app code.
- `sources[].renderChip` — Function or render prop; needs app code.
- `sources[].renderPreview` — Function or render prop; needs app code.
- `sources[].href` — Function or render prop; needs app code.
- `sources[].toMarkdown` — Function or render prop; needs app code.
- `resolveMediaSrc` — Function or render prop; needs app code.

## EmailMessage

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onQuotedExpandedChange` — Event handler; use component events/actions with an app binding.
- `onOpenAttachment` — Event handler; use component events/actions with an app binding.
- `onRetry` — Event handler; use component events/actions with an app binding.
- `onOpen` — Event handler; use component events/actions with an app binding.
- `onExpandedChange` — Event handler; use component events/actions with an app binding.

## EmailThread

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onExpandedChange` — Event handler; use component events/actions with an app binding.

## EmptyState

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onAction` — Event handler; use component events/actions with an app binding.

## FieldDescription

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## FieldError

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `className` — Function or render prop; needs app code.
- `children` — Function or render prop; needs app code.

## FieldLabel

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## FileDropZone

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onFiles.payload[]` — File is a runtime object, not a JSON object.
- `onFiles` — Event handler; use component events/actions with an app binding.

## FilePreview

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `blob` — Blob is a runtime object, not a JSON object.

## FilePreviewDialog

- `onOpenChange` — Event handler; use component events/actions with an app binding.
- `blob` — Blob is a runtime object, not a JSON object.
- `onDownload` — Event handler; use component events/actions with an app binding.

## FilterBar

- `fields[].onSearchChange` — Event handler; use component events/actions with an app binding.
- `fields[].pagination.onNext` — Event handler; use component events/actions with an app binding.
- `fields[].pagination.onPrevious` — Event handler; use component events/actions with an app binding.
- `fields[].renderValueControl` — Function or render prop; needs app code.
- `fields[].formatValue` — Function or render prop; needs app code.
- `onChange` — Event handler; use component events/actions with an app binding.

## FilterButton

- `fields[].onSearchChange` — Event handler; use component events/actions with an app binding.
- `fields[].pagination.onNext` — Event handler; use component events/actions with an app binding.
- `fields[].pagination.onPrevious` — Event handler; use component events/actions with an app binding.
- `fields[].renderValueControl` — Function or render prop; needs app code.
- `fields[].formatValue` — Function or render prop; needs app code.
- `onChange` — Event handler; use component events/actions with an app binding.

## FilterChips

- `fields[].onSearchChange` — Event handler; use component events/actions with an app binding.
- `fields[].pagination.onNext` — Event handler; use component events/actions with an app binding.
- `fields[].pagination.onPrevious` — Event handler; use component events/actions with an app binding.
- `fields[].renderValueControl` — Function or render prop; needs app code.
- `fields[].formatValue` — Function or render prop; needs app code.
- `onChange` — Event handler; use component events/actions with an app binding.

## GroupedBarChart

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `valueFormat` — Function or render prop; needs app code.
- `onCategoryPress` — Event handler; use component events/actions with an app binding.

## HoldToConfirmButton

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onConfirm` — Event handler; use component events/actions with an app binding.

## Icon

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `as` — Function or render prop; needs app code.

## IconTile

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `as` — Function or render prop; needs app code.

## ImageViewer

- `onIndexChange` — Event handler; use component events/actions with an app binding.
- `onOpenChange` — Event handler; use component events/actions with an app binding.

## ImageViewerCounter

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## ImageViewerTrigger

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## InlineAddRow

- `onCreate` — Event handler; use component events/actions with an app binding.
- `onOpenFullForm` — Event handler; use component events/actions with an app binding.
- `onOpenChange` — Event handler; use component events/actions with an app binding.

## InlineRichText

- `resolveHref` — Function or render prop; needs app code.

## InlineStatus

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `icon` — Function or render prop; needs app code.

## Input

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## KanbanBoard

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## KanbanCard

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `setNodeRef` — Function or render prop; needs app code.

## KanbanCardFooter

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## KanbanCardHeader

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## KanbanCardMenuButton

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onPress` — Event handler; use component events/actions with an app binding.
- `onPressStart.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressStart` — Event handler; use component events/actions with an app binding.
- `onPressEnd.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressEnd` — Event handler; use component events/actions with an app binding.

## KanbanCardTag

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.

## KanbanCardTags

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## KanbanCardTitle

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## KanbanColumn

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `addAction.onPress` — Event handler; use component events/actions with an app binding.
- `setNodeRef` — Function or render prop; needs app code.

## KanbanEmptyState

- `onAction` — Event handler; use component events/actions with an app binding.

## Kbd

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## KbdGroup

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## KitProvider

- `navigate` — Function or render prop; needs app code.
- `useHref` — Function or render prop; needs app code.

## KitThemeScope

- `theme.variables` — Record<`--${string}`, string> has no expressible JSON fields.

## Label

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.

## LauncherButton

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.

## Link

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## ListRow

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `value` — object is not a supported JSON type.

## ListRowButton

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onPress` — Event handler; use component events/actions with an app binding.
- `onPressStart.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressStart` — Event handler; use component events/actions with an app binding.
- `onPressEnd.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressEnd` — Event handler; use component events/actions with an app binding.

## ListRowGroup

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.

## ListRows

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## ListView

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `children` — Function or render prop; needs app code.
- `onReorder` — Event handler; use component events/actions with an app binding.
- `selectedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `defaultSelectedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `onSelectionChange.payload` — Set is a runtime collection; supply a JSON array or object binding.
- `onSelectionChange` — Event handler; use component events/actions with an app binding.

## MapArea

- `onPress` — Event handler; use component events/actions with an app binding.

## MapAreaEditor

- `onChange` — Event handler; use component events/actions with an app binding.

## MapMarker

- `icon` — Function or render prop; needs app code.
- `onPress` — Event handler; use component events/actions with an app binding.

## MapPinPicker

- `onChange` — Event handler; use component events/actions with an app binding.
- `onLocate` — Event handler; use component events/actions with an app binding.

## MapSplit

- `onViewChange` — Event handler; use component events/actions with an app binding.

## MapView

- `onPress` — Event handler; use component events/actions with an app binding.

## Menu

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `triggerRef` — React refs point to mounted objects; wire them in the app.
- `onOpenChange` — Event handler; use component events/actions with an app binding.
- `selectedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `defaultSelectedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `onSelectionChange.payload` — Set is a runtime collection; supply a JSON array or object binding.
- `onSelectionChange` — Event handler; use component events/actions with an app binding.
- `children` — Function or render prop; needs app code.

## MenuItem

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `value` — Unresolved generic T requires an app binding.

## MenuSection

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `selectedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `defaultSelectedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `onSelectionChange.payload` — Set is a runtime collection; supply a JSON array or object binding.
- `onSelectionChange` — Event handler; use component events/actions with an app binding.
- `value` — Unresolved generic T requires an app binding.

## MenuTrigger

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `onOpenChange` — Event handler; use component events/actions with an app binding.

## Message

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `now` — Date is a runtime object, not a JSON object.
- `copyText` — Function or render prop; needs app code.
- `onOpenAttachment` — Event handler; use component events/actions with an app binding.
- `moreAttachmentsLabel` — Function or render prop; needs app code.
- `attachmentTypeLabel` — Function or render prop; needs app code.

## MessageCopyButton

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `text` — Function or render prop; needs app code.
- `onCopy` — Event handler; use component events/actions with an app binding.

## MessageEditButton

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onPress` — Event handler; use component events/actions with an app binding.

## MessageGroup

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `copyText` — Function or render prop; needs app code.
- `copyTexts[]` — Function or render prop; needs app code.
- `now` — Date is a runtime object, not a JSON object.

## MessageMark

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `icon` — Function or render prop; needs app code.

## MessagePreview

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `onOpen` — Event handler; use component events/actions with an app binding.

## Meter

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `valueFormat` — Function or render prop; needs app code.
- `valueOfLabel` — Function or render prop; needs app code.

## ModelPicker

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onChange` — Event handler; use component events/actions with an app binding.
- `triggerLabel` — Function or render prop; needs app code.
- `contextLabel` — Function or render prop; needs app code.
- `priceLabel` — Function or render prop; needs app code.

## MultiComboBox

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `errorMessage` — Function or render prop; needs app code.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onSelectionChange` — Event handler; use component events/actions with an app binding.
- `onInputChange` — Event handler; use component events/actions with an app binding.
- `loadOptions` — Function or render prop; needs app code.
- `onRetry` — Event handler; use component events/actions with an app binding.
- `onCreate` — Event handler; use component events/actions with an app binding.
- `onOpenChange` — Event handler; use component events/actions with an app binding.

## Notice

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `action.onPress` — Event handler; use component events/actions with an app binding.

## NumberField

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `errorMessage` — Function or render prop; needs app code.
- `ref` — DOM escape hatch or mounted reference; not settable.

## OneTimeCodeField

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onChange` — Event handler; use component events/actions with an app binding.
- `onComplete` — Event handler; use component events/actions with an app binding.

## Page

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## PageBar

- `crumbs[].onAction` — Event handler; use component events/actions with an app binding.

## PageHeader

- `primaryAction.onPress` — Event handler; use component events/actions with an app binding.
- `secondaryActions[].onPress` — Event handler; use component events/actions with an app binding.
- `overflowActions[].onPress` — Event handler; use component events/actions with an app binding.

## Pagination

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onPageChange` — Event handler; use component events/actions with an app binding.
- `onPageSizeChange` — Event handler; use component events/actions with an app binding.
- `onPaginationChange` — Event handler; use component events/actions with an app binding.
- `onClearSelection` — Event handler; use component events/actions with an app binding.

## Peek

- `onOpenChange` — Event handler; use component events/actions with an app binding.
- `onExitComplete` — Event handler; use component events/actions with an app binding.
- `onExpandedChange` — Event handler; use component events/actions with an app binding.

## PeekBody

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## PeekClose

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onPress` — Event handler; use component events/actions with an app binding.
- `onPressStart.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressStart` — Event handler; use component events/actions with an app binding.
- `onPressEnd.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressEnd` — Event handler; use component events/actions with an app binding.

## PeekDescription

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## PeekFooter

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## PeekHeader

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## PeekTitle

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## PersonName

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## PhoneField

- `ref` — DOM escape hatch or mounted reference; not settable.
- `errorMessage` — Function or render prop; needs app code.
- `onChange` — Event handler; use component events/actions with an app binding.
- `countryNames` — Function or render prop; needs app code.
- `onCountryChange` — Event handler; use component events/actions with an app binding.
- `validate` — Function or render prop; needs app code.
- `onBlur` — Event handler; use component events/actions with an app binding.

## Popover

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `children` — Function or render prop; needs app code.
- `onOpenChange` — Event handler; use component events/actions with an app binding.

## PopoverTrigger

- `onOpenChange` — Event handler; use component events/actions with an app binding.

## ProgressRing

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.

## ProjectCard

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## PropertyEditor

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.

## PropertyLink

- `onChange` — Event handler; use component events/actions with an app binding.
- `onBlur` — Event handler; use component events/actions with an app binding.

## PropertyNumber

- `onChange` — Event handler; use component events/actions with an app binding.

## PropertySelect

- `onChange` — Event handler; use component events/actions with an app binding.

## PropertyToggle

- `onChange` — Event handler; use component events/actions with an app binding.

## Prose

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.

## Radio

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.

## RadioCard

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.

## RadioCardGroup

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `errorMessage` — Function or render prop; needs app code.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onChange` — Event handler; use component events/actions with an app binding.
- `onValueChange` — Event handler; use component events/actions with an app binding.

## RadioGroup

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `errorMessage` — Function or render prop; needs app code.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onChange` — Event handler; use component events/actions with an app binding.
- `onValueChange` — Event handler; use component events/actions with an app binding.

## RadioGroupItem

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.

## RangeCalendar

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `presets[].range` — Function or render prop; needs app code.
- `value.start` — Unresolved generic T requires an app binding.
- `value.end` — Unresolved generic T requires an app binding.
- `defaultValue.start` — Unresolved generic T requires an app binding.
- `defaultValue.end` — Unresolved generic T requires an app binding.

## RecipientField

- `onSearch.signal` — AbortSignal is a runtime object, not a JSON object.
- `onSearch` — Event handler; use component events/actions with an app binding.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onChange` — Event handler; use component events/actions with an app binding.

## RecipientFields

- `onSearch.signal` — AbortSignal is a runtime object, not a JSON object.
- `onSearch` — Event handler; use component events/actions with an app binding.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onChange` — Event handler; use component events/actions with an app binding.

## RecordCard

- `summary.fields[].key` — DOM escape hatch or mounted reference; not settable.
- `onOpen.payload.fields[].key` — DOM escape hatch or mounted reference; not settable.
- `onOpen` — Event handler; use component events/actions with an app binding.
- `ref` — DOM escape hatch or mounted reference; not settable.

## RecordChip

- `onOpen` — Event handler; use component events/actions with an app binding.

## RecordCommentStream

- `items[].replies` — Recursive type requires a bounded app schema.
- `items[].render` — Function or render prop; needs app code.
- `items[].event.leading.icon` — Function or render prop; needs app code.
- `onFilterChange` — Event handler; use component events/actions with an app binding.

## RecordDecisionBar

- `primary.onPress` — Event handler; use component events/actions with an app binding.
- `secondary.onPress` — Event handler; use component events/actions with an app binding.
- `checklist[].onAction` — Event handler; use component events/actions with an app binding.

## RecordDrawer

- `onExitComplete` — Event handler; use component events/actions with an app binding.
- `onOpenChange` — Event handler; use component events/actions with an app binding.
- `actions[].onAction` — Event handler; use component events/actions with an app binding.
- `navigation.onPrevious` — Event handler; use component events/actions with an app binding.
- `navigation.onNext` — Event handler; use component events/actions with an app binding.
- `onBack` — Event handler; use component events/actions with an app binding.
- `onExpandedChange` — Event handler; use component events/actions with an app binding.

## RecordFooter

- `primary.onPress` — Event handler; use component events/actions with an app binding.
- `cancel.onPress` — Event handler; use component events/actions with an app binding.
- `leading.onPress` — Event handler; use component events/actions with an app binding.

## RecordList

- `results[].summary.fields[].key` — DOM escape hatch or mounted reference; not settable.
- `onOpen.payload.fields[].key` — DOM escape hatch or mounted reference; not settable.
- `onOpen` — Event handler; use component events/actions with an app binding.

## RecordPeek

- `summary.fields[].key` — DOM escape hatch or mounted reference; not settable.
- `onClose` — Event handler; use component events/actions with an app binding.
- `loadDetail` — Function or render prop; needs app code.
- `onOpenPage.payload.fields[].key` — DOM escape hatch or mounted reference; not settable.
- `onOpenPage` — Event handler; use component events/actions with an app binding.
- `actions` — Function or render prop; needs app code.
- `onAskRev.payload.fields[].key` — DOM escape hatch or mounted reference; not settable.
- `onAskRev` — Event handler; use component events/actions with an app binding.
- `returnToWorkspace.onBack` — Event handler; use component events/actions with an app binding.
- `onOpenRelated.summary.fields[].key` — DOM escape hatch or mounted reference; not settable.
- `onOpenRelated.back` — Function or render prop; needs app code.
- `onOpenRelated` — Event handler; use component events/actions with an app binding.
- `onOpenWorkspaceIssue.summary.fields[].key` — DOM escape hatch or mounted reference; not settable.
- `onOpenWorkspaceIssue.back` — Function or render prop; needs app code.
- `onOpenWorkspaceIssue` — Event handler; use component events/actions with an app binding.

## RecordPreview

- `summary.fields[].key` — DOM escape hatch or mounted reference; not settable.

## RecordProvider

- `loadSummaries` — Function or render prop; needs app code.
- `loadDetail` — Function or render prop; needs app code.
- `onOpenPage.payload.fields[].key` — DOM escape hatch or mounted reference; not settable.
- `onOpenPage` — Event handler; use component events/actions with an app binding.
- `actions` — Function or render prop; needs app code.
- `onAskRev.payload.fields[].key` — DOM escape hatch or mounted reference; not settable.
- `onAskRev` — Event handler; use component events/actions with an app binding.
- `returnToWorkspace.onBack` — Event handler; use component events/actions with an app binding.
- `onOpenRelated.summary.fields[].key` — DOM escape hatch or mounted reference; not settable.
- `onOpenRelated.back` — Function or render prop; needs app code.
- `onOpenRelated` — Event handler; use component events/actions with an app binding.
- `onOpenWorkspaceIssue.summary.fields[].key` — DOM escape hatch or mounted reference; not settable.
- `onOpenWorkspaceIssue.back` — Function or render prop; needs app code.
- `onOpenWorkspaceIssue` — Event handler; use component events/actions with an app binding.

## RecordRow

- `summary.fields[].key` — DOM escape hatch or mounted reference; not settable.
- `onOpen.payload.fields[].key` — DOM escape hatch or mounted reference; not settable.
- `onOpen` — Event handler; use component events/actions with an app binding.
- `ref` — DOM escape hatch or mounted reference; not settable.

## RecordSection

- `addAction.onPress` — Event handler; use component events/actions with an app binding.
- `emptyIcon` — Function or render prop; needs app code.
- `onExpandedChange` — Event handler; use component events/actions with an app binding.

## ResizableGroup

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## ResizableHandle

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## ResizablePanel

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## ResponsivePanel

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `onDismiss` — Event handler; use component events/actions with an app binding.

## Reveal

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `as.propTypes` — any has no JSON value contract.
- `as.contextType` — Function or render prop; needs app code.
- `as.defaultProps.*` — any has no JSON value contract.
- `as.getDerivedStateFromProps` — Function or render prop; needs app code.
- `as.getDerivedStateFromError` — Function or render prop; needs app code.
- `as` — Function or render prop; needs app code.

## ReviewRow

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## ReviewSummaryButton

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onPress` — Event handler; use component events/actions with an app binding.
- `onPressStart.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressStart` — Event handler; use component events/actions with an app binding.
- `onPressEnd.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressEnd` — Event handler; use component events/actions with an app binding.

## ReviewValues

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## SearchField

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `errorMessage` — Function or render prop; needs app code.
- `ref` — DOM escape hatch or mounted reference; not settable.

## SectionHeading

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## SegmentedControl

- `onChange` — Event handler; use component events/actions with an app binding.

## Select

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `errorMessage` — Function or render prop; needs app code.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onSelectionChange` — Event handler; use component events/actions with an app binding.
- `onOpenChange` — Event handler; use component events/actions with an app binding.

## SelectItem

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `value` — object is not a supported JSON type.

## Separator

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.

## SetupChecklist

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `steps[].onAction` — Event handler; use component events/actions with an app binding.
- `onExpandedChange` — Event handler; use component events/actions with an app binding.

## Sheet

- `children` — Function or render prop; needs app code.
- `onOpenChange` — Event handler; use component events/actions with an app binding.
- `initialFocusRef` — React refs point to mounted objects; wire them in the app.
- `finalFocusRef` — React refs point to mounted objects; wire them in the app.
- `onRequestClose` — Event handler; use component events/actions with an app binding.

## SheetBody

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## SheetClose

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onPress` — Event handler; use component events/actions with an app binding.
- `onPressStart.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressStart` — Event handler; use component events/actions with an app binding.
- `onPressEnd.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressEnd` — Event handler; use component events/actions with an app binding.

## SheetDescription

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## SheetFooter

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## SheetHeader

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## SheetTitle

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## Sidebar

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.

## SidebarAction

- `onPress` — Event handler; use component events/actions with an app binding.

## SidebarContent

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## SidebarFooter

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## SidebarGroup

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## SidebarHeader

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## SidebarItem

- `onPress` — Event handler; use component events/actions with an app binding.

## SidebarProvider

- `onCollapsedChange` — Event handler; use component events/actions with an app binding.
- `onMobileOpenChange` — Event handler; use component events/actions with an app binding.

## SidebarSection

- `onExpandedChange` — Event handler; use component events/actions with an app binding.

## Skeleton

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## Slider

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `valueFormat` — Function or render prop; needs app code.
- `onChange` — Event handler; use component events/actions with an app binding.
- `onChangeEnd` — Event handler; use component events/actions with an app binding.
- `onValueChange` — Event handler; use component events/actions with an app binding.
- `onValueCommit` — Event handler; use component events/actions with an app binding.

## Slot

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.

## SortMenu

- `options[].directionLabels` — Tuple requires positional schemas (only fixed ReactNode tuples are composable).
- `onChange` — Event handler; use component events/actions with an app binding.

## Spinner

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## SplitButton

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onPress` — Event handler; use component events/actions with an app binding.
- `onAction` — Event handler; use component events/actions with an app binding.

## StackedBarChart

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `valueFormat` — Function or render prop; needs app code.
- `onCategoryPress` — Event handler; use component events/actions with an app binding.

## StatCard

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `icon.propTypes` — any has no JSON value contract.
- `icon.contextType` — Function or render prop; needs app code.
- `icon.getDerivedStateFromProps` — Function or render prop; needs app code.
- `icon.getDerivedStateFromError` — Function or render prop; needs app code.
- `icon` — Function or render prop; needs app code.

## StatCardAction

- `onPress` — Event handler; use component events/actions with an app binding.

## StatGroup

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.

## Status

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `of.get` — Function or render prop; needs app code.
- `of.label` — Function or render prop; needs app code.
- `of.has` — Function or render prop; needs app code.
- `of.options` — Function or render prop; needs app code.

## StatusIcon

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.

## StatusLabel

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.

## StepDots

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onStepChange` — Event handler; use component events/actions with an app binding.

## Steps

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onStepPress` — Event handler; use component events/actions with an app binding.

## SubmenuTrigger

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## Switch

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onChange` — Event handler; use component events/actions with an app binding.
- `onCheckedChange` — Event handler; use component events/actions with an app binding.

## Tab

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `children` — Function or render prop; needs app code.

## Table

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## TableBody

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## TableCell

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## TableFooter

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## TableHead

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## TableHeader

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## TableRow

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## TableTitle

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## TabList

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `overflow.onAction` — Event handler; use component events/actions with an app binding.
- `children` — Function or render prop; needs app code.

## TabPanel

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `children` — Function or render prop; needs app code.

## Tabs

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `children` — Function or render prop; needs app code.
- `onSelectionChange` — Event handler; use component events/actions with an app binding.

## TagField

- `ref` — DOM escape hatch or mounted reference; not settable.
- `onChange` — Event handler; use component events/actions with an app binding.
- `validate` — Function or render prop; needs app code.

## Textarea

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## TextField

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `errorMessage` — Function or render prop; needs app code.
- `className` — Function or render prop; needs app code.

## ThreadHeader

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onBack` — Event handler; use component events/actions with an app binding.

## TierStepper

- `onChange` — Event handler; use component events/actions with an app binding.

## TimeField

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `errorMessage` — Function or render prop; needs app code.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `value` — Unresolved generic T requires an app binding.
- `defaultValue` — Unresolved generic T requires an app binding.

## Timeline

- `items[].leading.icon` — Function or render prop; needs app code.
- `now` — Date is a runtime object, not a JSON object.
- `showMoreLabel` — Function or render prop; needs app code.

## TimelineItem

- `event.leading.icon` — Function or render prop; needs app code.
- `now` — Date is a runtime object, not a JSON object.

## TimeSlotPicker

- `ref` — DOM escape hatch or mounted reference; not settable.
- `slots[].start` — Date is a runtime object, not a JSON object.
- `onChange.slot.start` — Date is a runtime object, not a JSON object.
- `onChange` — Event handler; use component events/actions with an app binding.

## Toaster

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

## Toolbar

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `children` — Function or render prop; needs app code.

## Tooltip

- `onOpenChange` — Event handler; use component events/actions with an app binding.

## TypingIndicator

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.

## WeeklyHoursEditor

- `ref` — DOM escape hatch or mounted reference; not settable.
- `onChange` — Event handler; use component events/actions with an app binding.

## WorkItemKanbanCard

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `setNodeRef` — Function or render prop; needs app code.

## WorkItemList

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.

## WorkItemRow

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `item` — Unresolved generic T requires an app binding.
- `onOpen.payload` — Unresolved generic T requires an app binding.
- `onOpen` — Event handler; use component events/actions with an app binding.
- `onNameChange` — Event handler; use component events/actions with an app binding.

## WorkSteps

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `summaryLabel` — Function or render prop; needs app code.
- `notCompletedLabel` — Function or render prop; needs app code.
