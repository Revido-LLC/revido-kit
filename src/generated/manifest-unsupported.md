# Manifest extraction gaps

Runtime export gaps: none.

## Accordion

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `expandedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `defaultExpandedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `onExpandedChange.payload` — Set is a runtime collection; supply a JSON array or object binding.
- `onExpandedChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## AccordionContent

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## AccordionItem

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onExpandedChange` — Event handlers are not settable props; use component events/actions with an app binding.

## AccordionTrigger

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## AddressFields

- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onChange.details.format.postalCodePattern` — RegExp is a runtime object, not a JSON object.
- `onChange.details.format.subdivisions[].key` — DOM escape hatches and mounted references are not settable manifest props.
- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `errorMessage` — Function/render prop requires application code; it is not a literal or binding.

## AlertDialog

- `onConfirm` — Event handlers are not settable props; use component events/actions with an app binding.
- `onCancel` — Event handlers are not settable props; use component events/actions with an app binding.
- `onOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.

## Amount

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## AnnouncementBadge

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## AppFrame

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `contentRef` — React refs point to mounted objects; wire them in the app.

## AttachmentCard

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `onOpen` — Event handlers are not settable props; use component events/actions with an app binding.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## AttachmentChip

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `onRemove` — Event handlers are not settable props; use component events/actions with an app binding.
- `onRetry` — Event handlers are not settable props; use component events/actions with an app binding.
- `onOpen` — Event handlers are not settable props; use component events/actions with an app binding.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## AttachmentList

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `onRemove` — Event handlers are not settable props; use component events/actions with an app binding.
- `onRetry` — Event handlers are not settable props; use component events/actions with an app binding.
- `onOpen` — Event handlers are not settable props; use component events/actions with an app binding.
- `openLabel` — Function/render prop requires application code; it is not a literal or binding.
- `moreLabel` — Function/render prop requires application code; it is not a literal or binding.
- `typeLabel` — Function/render prop requires application code; it is not a literal or binding.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## AttachmentPreview

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `content.onRetry` — Event handlers are not settable props; use component events/actions with an app binding.
- `onOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onNavigate` — Event handlers are not settable props; use component events/actions with an app binding.
- `positionLabel` — Function/render prop requires application code; it is not a literal or binding.
- `sheetLabel` — Function/render prop requires application code; it is not a literal or binding.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## AuthLayout

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## Avatar

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## AvatarFallback

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## AvatarGroup

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## AvatarImage

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `onLoadingStatusChange` — Event handlers are not settable props; use component events/actions with an app binding.

## Badge

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## BarChart

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `valueFormat` — Function/render prop requires application code; it is not a literal or binding.

## Breadcrumbs

- `items[].onAction` — Event handlers are not settable props; use component events/actions with an app binding.

## Breakdown

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## BulkActionBar

- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onClear` — Event handlers are not settable props; use component events/actions with an app binding.

## Button

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `onPressStart.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressStart` — Event handlers are not settable props; use component events/actions with an app binding.
- `onPressEnd.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressEnd` — Event handlers are not settable props; use component events/actions with an app binding.

## ButtonGroup

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## Calendar

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `value` — Unresolved generic T requires an app binding.
- `defaultValue` — Unresolved generic T requires an app binding.

## Callout

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `icon` — Function/render prop requires application code; it is not a literal or binding.
- `onDismiss` — Event handlers are not settable props; use component events/actions with an app binding.
- `onExpandedChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `summary` — Function/render prop requires application code; it is not a literal or binding.

## Card

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## CardAction

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## CardContent

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## CardDescription

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## CardFooter

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## CardHeader

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## CardTitle

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## ChatBubble

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onReactionClick.payload.onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `onReactionClick` — Event handlers are not settable props; use component events/actions with an app binding.
- `onOpen` — Event handlers are not settable props; use component events/actions with an app binding.
- `onRetry` — Event handlers are not settable props; use component events/actions with an app binding.
- `onQuoteClick` — Event handlers are not settable props; use component events/actions with an app binding.
- `reactions[].onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `attachments[].onOpen` — Event handlers are not settable props; use component events/actions with an app binding.

## ChatComposerShell

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## ChatDaySeparator

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## ChatMessageActions

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `onReact` — Event handlers are not settable props; use component events/actions with an app binding.
- `onReply` — Event handlers are not settable props; use component events/actions with an app binding.
- `items[].onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `onEditShortcut` — Event handlers are not settable props; use component events/actions with an app binding.

## ChatMessageGroup

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## ChatReactionPicker

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.

## ChatReplyPreview

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `onCancel` — Event handlers are not settable props; use component events/actions with an app binding.

## ChatSystemNotice

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## ChatThread

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `onLoadOlder` — Event handlers are not settable props; use component events/actions with an app binding.
- `onKeyDown.payload` — KeyboardEvent<HTMLDivElement> contains browser objects; bind the event in the app.
- `onKeyDown` — Event handlers are not settable props; use component events/actions with an app binding.

## ChatUnreadDivider

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## Checkbox

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onCheckedChange` — Event handlers are not settable props; use component events/actions with an app binding.

## CheckboxGroup

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `errorMessage` — Function/render prop requires application code; it is not a literal or binding.

## Checklist

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `items[].onAction` — Event handlers are not settable props; use component events/actions with an app binding.
- `summary` — Function/render prop requires application code; it is not a literal or binding.
- `onShowAll` — Event handlers are not settable props; use component events/actions with an app binding.

## Chip

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onRemove` — Event handlers are not settable props; use component events/actions with an app binding.
- `onPress` — Event handlers are not settable props; use component events/actions with an app binding.

## CitationMarker

- `onOpen` — Event handlers are not settable props; use component events/actions with an app binding.

## CollapsibleCard

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onExpandedChange` — Event handlers are not settable props; use component events/actions with an app binding.

## ColorPicker

- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## ComboBox

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onSelectionChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `errorMessage` — Function/render prop requires application code; it is not a literal or binding.
- `onOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.

## ComboChart

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `valueFormat` — Function/render prop requires application code; it is not a literal or binding.
- `deltaFormat` — Function/render prop requires application code; it is not a literal or binding.
- `onCategoryPress` — Event handlers are not settable props; use component events/actions with an app binding.

## Command

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `onValueChange` — Event handlers are not settable props; use component events/actions with an app binding.

## CommandDialog

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `onOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onValueChange` — Event handlers are not settable props; use component events/actions with an app binding.

## CommandEmpty

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## CommandGroup

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## CommandInput

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `onValueChange` — Event handlers are not settable props; use component events/actions with an app binding.

## CommandItem

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## CommandList

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## CommandLoading

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## CommandSeparator

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## CommandTrigger

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `onPressStart.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressStart` — Event handlers are not settable props; use component events/actions with an app binding.
- `onPressEnd.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressEnd` — Event handlers are not settable props; use component events/actions with an app binding.
- `onSearchText` — Event handlers are not settable props; use component events/actions with an app binding.

## CommentVisibilityBadge

- `onPress` — Event handlers are not settable props; use component events/actions with an app binding.

## ComposerSurface

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## ContextMenu

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `onClose` — Event handlers are not settable props; use component events/actions with an app binding.
- `selectedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `defaultSelectedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `onSelectionChange.payload` — Set is a runtime collection; supply a JSON array or object binding.
- `onSelectionChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `children` — Function/render prop requires application code; it is not a literal or binding.

## ContextMeter

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## Conversation

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `logRef` — React refs point to mounted objects; wire them in the app.
- `onLogScroll.payload` — UIEvent<HTMLDivElement, UIEvent> contains browser objects; bind the event in the app.
- `onLogScroll` — Event handlers are not settable props; use component events/actions with an app binding.

## ConversationEmpty

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `icon` — Function/render prop requires application code; it is not a literal or binding.
- `suggestions[].icon` — Function/render prop requires application code; it is not a literal or binding.
- `onSuggestion.payload.icon` — Function/render prop requires application code; it is not a literal or binding.
- `onSuggestion` — Event handlers are not settable props; use component events/actions with an app binding.

## ConversationOutline

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `scrollContainer` — React refs point to mounted objects; wire them in the app.

## ConversationOutlineButton

- `scrollContainer` — React refs point to mounted objects; wire them in the app.

## ConversationOutlineMenu

- `scrollContainer` — React refs point to mounted objects; wire them in the app.

## ConversationRow

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `value` — object is not a supported JSON type.

## CountChip

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## CountryFlag

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## CountrySelect

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `countryNames` — Function/render prop requires application code; it is not a literal or binding.
- `errorMessage` — Function/render prop requires application code; it is not a literal or binding.
- `onOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.

## CurrencyField

- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `errorMessage` — Function/render prop requires application code; it is not a literal or binding.
- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onFocus.payload` — FocusEvent<HTMLInputElement, Element> contains browser objects; bind the event in the app.
- `onFocus` — Event handlers are not settable props; use component events/actions with an app binding.
- `onBlur.payload` — FocusEvent<HTMLInputElement, Element> contains browser objects; bind the event in the app.
- `onBlur` — Event handlers are not settable props; use component events/actions with an app binding.

## CursorPagination

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onPrevious` — Event handlers are not settable props; use component events/actions with an app binding.
- `onNext` — Event handlers are not settable props; use component events/actions with an app binding.

## DataGrid

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `data[]` — Unresolved generic T requires an app binding.
- `columns[].isDisabled` — Function/render prop requires application code; it is not a literal or binding.
- `columns[].isReadOnly` — Function/render prop requires application code; it is not a literal or binding.
- `columns[].disabledReason` — Function/render prop requires application code; it is not a literal or binding.
- `columns[].readOnlyReason` — Function/render prop requires application code; it is not a literal or binding.
- `columns[].render` — Function/render prop requires application code; it is not a literal or binding.
- `columns[].getValue` — Function/render prop requires application code; it is not a literal or binding.
- `columns[].loadOptions` — Function/render prop requires application code; it is not a literal or binding.
- `onCellCommit` — Event handlers are not settable props; use component events/actions with an app binding.
- `onColumnVisibilityChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onColumnWidthsChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onRowSelectionChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onRowOpen.payload` — Unresolved generic T requires an app binding.
- `onRowOpen` — Event handlers are not settable props; use component events/actions with an app binding.

## DataTable

- `onRowSelectionChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onSortingChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onPaginationChange` — Event handlers are not settable props; use component events/actions with an app binding.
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
- `onRowAction` — Event handlers are not settable props; use component events/actions with an app binding.
- `onRowPress.row` — Unresolved generic TData requires an app binding.
- `onRowPress.event.currentTarget` — HTMLTableRowElement is a runtime object, not a JSON object.
- `onRowPress.event.target` — Element is a runtime object, not a JSON object.
- `onRowPress.event.key` — DOM escape hatches and mounted references are not settable manifest props.
- `onRowPress.event.continuePropagation` — Function/render prop requires application code; it is not a literal or binding.
- `onRowPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `getRowLabel` — Function/render prop requires application code; it is not a literal or binding.
- `isRowDisabled` — Function/render prop requires application code; it is not a literal or binding.
- `renderGroupHeader` — Function/render prop requires application code; it is not a literal or binding.
- `renderRowDetails` — Function/render prop requires application code; it is not a literal or binding.
- `rowDataAttributes` — Function/render prop requires application code; it is not a literal or binding.
- `footerDataAttributes` — DataTableDataAttributes has no expressible JSON fields.

## DatePicker

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onCommit.payload` — CalendarDate is a runtime object, not a JSON object.
- `onCommit.payload` — CalendarDateTime is a runtime object, not a JSON object.
- `onCommit.payload` — ZonedDateTime is a runtime object, not a JSON object.
- `onCommit` — Event handlers are not settable props; use component events/actions with an app binding.
- `errorMessage` — Function/render prop requires application code; it is not a literal or binding.
- `value` — Unresolved generic T requires an app binding.
- `defaultValue` — Unresolved generic T requires an app binding.
- `onOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.

## DateRangePicker

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `errorMessage` — Function/render prop requires application code; it is not a literal or binding.
- `value.start` — Unresolved generic T requires an app binding.
- `value.end` — Unresolved generic T requires an app binding.
- `defaultValue.start` — Unresolved generic T requires an app binding.
- `defaultValue.end` — Unresolved generic T requires an app binding.
- `onOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.

## DescriptionList

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## Dialog

- `children` — Function/render prop requires application code; it is not a literal or binding.
- `onOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `initialFocusRef` — React refs point to mounted objects; wire them in the app.
- `finalFocusRef` — React refs point to mounted objects; wire them in the app.

## DialogBody

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## DialogClose

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `onPressStart.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressStart` — Event handlers are not settable props; use component events/actions with an app binding.
- `onPressEnd.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressEnd` — Event handlers are not settable props; use component events/actions with an app binding.

## DialogDescription

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## DialogFooter

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## DialogHeader

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## DialogTitle

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## DialogTrigger

- `onOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.

## Disclosure

- `addAction.onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `emptyIcon` — Function/render prop requires application code; it is not a literal or binding.
- `onExpandedChange` — Event handlers are not settable props; use component events/actions with an app binding.

## DisplayOptions

- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.

## DraftStatus

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onRetry` — Event handlers are not settable props; use component events/actions with an app binding.

## EditableTitle

- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onBlur` — Event handlers are not settable props; use component events/actions with an app binding.
- `onKeyDown.payload` — KeyboardEvent<HTMLTextAreaElement> contains browser objects; bind the event in the app.
- `onKeyDown` — Event handlers are not settable props; use component events/actions with an app binding.
- `inputRef` — React refs point to mounted objects; wire them in the app.

## Editor

- `onChange.payload.json.content[].attrs.*` — unknown has no JSON value contract.
- `onChange.payload.json.content[].content` — Recursive type requires a bounded app schema.
- `onChange.payload.json.content[].marks[].attrs.*` — unknown has no JSON value contract.
- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `sources[].search` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].canOpen` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].renderItem` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].renderChip` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].renderPreview` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].href` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].toMarkdown` — Function/render prop requires application code; it is not a literal or binding.
- `triggerMenus.*.emptyAction.onAction` — Event handlers are not settable props; use component events/actions with an app binding.
- `menuAnchorRef` — React refs point to mounted objects; wire them in the app.
- `commentAnchors.onCommentSelection` — Event handlers are not settable props; use component events/actions with an app binding.
- `commentAnchors.onAnchorClick` — Event handlers are not settable props; use component events/actions with an app binding.
- `onUploadImage.file` — File is a runtime object, not a JSON object.
- `onUploadImage.ctx.onProgress` — Event handlers are not settable props; use component events/actions with an app binding.
- `onUploadImage.ctx` — { onProgress: (progress: number) => void; } has no expressible JSON fields.
- `onUploadImage` — Event handlers are not settable props; use component events/actions with an app binding.
- `onUploadVideo.file` — File is a runtime object, not a JSON object.
- `onUploadVideo.ctx.onProgress` — Event handlers are not settable props; use component events/actions with an app binding.
- `onUploadVideo.ctx` — { onProgress: (progress: number) => void; } has no expressible JSON fields.
- `onUploadVideo` — Event handlers are not settable props; use component events/actions with an app binding.
- `resolveMediaSrc` — Function/render prop requires application code; it is not a literal or binding.
- `extraSlashCommands[].run` — Function/render prop requires application code; it is not a literal or binding.
- `onSubmit.payload` — KeyboardEvent contains browser objects; bind the event in the app.
- `onSubmit` — Event handlers are not settable props; use component events/actions with an app binding.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onPaste.payload` — ClipboardEvent contains browser objects; bind the event in the app.
- `onPaste` — Event handlers are not settable props; use component events/actions with an app binding.
- `agent.onComment` — Event handlers are not settable props; use component events/actions with an app binding.
- `agent.onProposalDecision` — Event handlers are not settable props; use component events/actions with an app binding.

## EditorComposer

- `sendAction.onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `stopAction.onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `attachments.onRemove` — Event handlers are not settable props; use component events/actions with an app binding.
- `attachments.onRetry` — Event handlers are not settable props; use component events/actions with an app binding.
- `onOpenAttachment` — Event handlers are not settable props; use component events/actions with an app binding.
- `attachAction.onFiles` — Event handlers are not settable props; use component events/actions with an app binding.
- `containerRef` — React refs point to mounted objects; wire them in the app.
- `onChange.payload.json.content[].attrs.*` — unknown has no JSON value contract.
- `onChange.payload.json.content[].content` — Recursive type requires a bounded app schema.
- `onChange.payload.json.content[].marks[].attrs.*` — unknown has no JSON value contract.
- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `sources[].search` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].canOpen` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].renderItem` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].renderChip` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].renderPreview` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].href` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].toMarkdown` — Function/render prop requires application code; it is not a literal or binding.
- `triggerMenus.*.emptyAction.onAction` — Event handlers are not settable props; use component events/actions with an app binding.
- `menuAnchorRef` — React refs point to mounted objects; wire them in the app.
- `commentAnchors.onCommentSelection` — Event handlers are not settable props; use component events/actions with an app binding.
- `commentAnchors.onAnchorClick` — Event handlers are not settable props; use component events/actions with an app binding.
- `onUploadImage.file` — File is a runtime object, not a JSON object.
- `onUploadImage.ctx.onProgress` — Event handlers are not settable props; use component events/actions with an app binding.
- `onUploadImage.ctx` — { onProgress: (progress: number) => void; } has no expressible JSON fields.
- `onUploadImage` — Event handlers are not settable props; use component events/actions with an app binding.
- `onUploadVideo.file` — File is a runtime object, not a JSON object.
- `onUploadVideo.ctx.onProgress` — Event handlers are not settable props; use component events/actions with an app binding.
- `onUploadVideo.ctx` — { onProgress: (progress: number) => void; } has no expressible JSON fields.
- `onUploadVideo` — Event handlers are not settable props; use component events/actions with an app binding.
- `resolveMediaSrc` — Function/render prop requires application code; it is not a literal or binding.
- `extraSlashCommands[].run` — Function/render prop requires application code; it is not a literal or binding.
- `onSubmit.payload` — KeyboardEvent contains browser objects; bind the event in the app.
- `onSubmit` — Event handlers are not settable props; use component events/actions with an app binding.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onPaste.payload` — ClipboardEvent contains browser objects; bind the event in the app.
- `onPaste` — Event handlers are not settable props; use component events/actions with an app binding.
- `agent.onComment` — Event handlers are not settable props; use component events/actions with an app binding.
- `agent.onProposalDecision` — Event handlers are not settable props; use component events/actions with an app binding.

## EditorProvider

- `sources[].search` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].canOpen` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].renderItem` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].renderChip` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].renderPreview` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].href` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].toMarkdown` — Function/render prop requires application code; it is not a literal or binding.
- `resolveMediaSrc` — Function/render prop requires application code; it is not a literal or binding.

## EditorReadOnly

- `commentAnchors.onCommentSelection` — Event handlers are not settable props; use component events/actions with an app binding.
- `commentAnchors.onAnchorClick` — Event handlers are not settable props; use component events/actions with an app binding.
- `sources[].search` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].canOpen` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].renderItem` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].renderChip` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].renderPreview` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].href` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].toMarkdown` — Function/render prop requires application code; it is not a literal or binding.
- `resolveMediaSrc` — Function/render prop requires application code; it is not a literal or binding.

## EmailMessage

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onQuotedExpandedChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onOpenAttachment` — Event handlers are not settable props; use component events/actions with an app binding.
- `onRetry` — Event handlers are not settable props; use component events/actions with an app binding.
- `onOpen` — Event handlers are not settable props; use component events/actions with an app binding.
- `onExpandedChange` — Event handlers are not settable props; use component events/actions with an app binding.

## EmailThread

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onExpandedChange` — Event handlers are not settable props; use component events/actions with an app binding.

## EmptyState

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onAction` — Event handlers are not settable props; use component events/actions with an app binding.

## FieldDescription

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## FieldError

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `className` — Function/render prop requires application code; it is not a literal or binding.
- `children` — Function/render prop requires application code; it is not a literal or binding.

## FieldLabel

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## FileDropZone

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onFiles.payload[]` — File is a runtime object, not a JSON object.
- `onFiles` — Event handlers are not settable props; use component events/actions with an app binding.

## FilePreview

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `blob` — Blob is a runtime object, not a JSON object.

## FilePreviewDialog

- `onOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `blob` — Blob is a runtime object, not a JSON object.
- `onDownload` — Event handlers are not settable props; use component events/actions with an app binding.

## FilterBar

- `fields[].onSearchChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `fields[].pagination.onNext` — Event handlers are not settable props; use component events/actions with an app binding.
- `fields[].pagination.onPrevious` — Event handlers are not settable props; use component events/actions with an app binding.
- `fields[].renderValueControl` — Function/render prop requires application code; it is not a literal or binding.
- `fields[].formatValue` — Function/render prop requires application code; it is not a literal or binding.
- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.

## FilterButton

- `fields[].onSearchChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `fields[].pagination.onNext` — Event handlers are not settable props; use component events/actions with an app binding.
- `fields[].pagination.onPrevious` — Event handlers are not settable props; use component events/actions with an app binding.
- `fields[].renderValueControl` — Function/render prop requires application code; it is not a literal or binding.
- `fields[].formatValue` — Function/render prop requires application code; it is not a literal or binding.
- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.

## FilterChips

- `fields[].onSearchChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `fields[].pagination.onNext` — Event handlers are not settable props; use component events/actions with an app binding.
- `fields[].pagination.onPrevious` — Event handlers are not settable props; use component events/actions with an app binding.
- `fields[].renderValueControl` — Function/render prop requires application code; it is not a literal or binding.
- `fields[].formatValue` — Function/render prop requires application code; it is not a literal or binding.
- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.

## GroupedBarChart

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `valueFormat` — Function/render prop requires application code; it is not a literal or binding.
- `onCategoryPress` — Event handlers are not settable props; use component events/actions with an app binding.

## HoldToConfirmButton

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onConfirm` — Event handlers are not settable props; use component events/actions with an app binding.

## Icon

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `as` — Function/render prop requires application code; it is not a literal or binding.

## IconTile

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `as` — Function/render prop requires application code; it is not a literal or binding.

## ImageViewer

- `onIndexChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.

## ImageViewerCounter

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## ImageViewerTrigger

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## InlineAddRow

- `onCreate` — Event handlers are not settable props; use component events/actions with an app binding.
- `onOpenFullForm` — Event handlers are not settable props; use component events/actions with an app binding.
- `onOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.

## InlineRichText

- `resolveHref` — Function/render prop requires application code; it is not a literal or binding.

## InlineStatus

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `icon` — Function/render prop requires application code; it is not a literal or binding.

## Input

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## KanbanBoard

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## KanbanCard

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `setNodeRef` — Function/render prop requires application code; it is not a literal or binding.

## KanbanCardFooter

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## KanbanCardHeader

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## KanbanCardMenuButton

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `onPressStart.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressStart` — Event handlers are not settable props; use component events/actions with an app binding.
- `onPressEnd.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressEnd` — Event handlers are not settable props; use component events/actions with an app binding.

## KanbanCardTag

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## KanbanCardTags

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## KanbanCardTitle

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## KanbanColumn

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `addAction.onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `setNodeRef` — Function/render prop requires application code; it is not a literal or binding.

## KanbanEmptyState

- `onAction` — Event handlers are not settable props; use component events/actions with an app binding.

## Kbd

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## KbdGroup

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## KitProvider

- `navigate` — Function/render prop requires application code; it is not a literal or binding.
- `useHref` — Function/render prop requires application code; it is not a literal or binding.

## KitThemeScope

- `theme.variables` — Record<`--${string}`, string> has no expressible JSON fields.

## Label

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## LauncherButton

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## Link

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## ListRow

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `value` — object is not a supported JSON type.

## ListRowButton

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `onPressStart.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressStart` — Event handlers are not settable props; use component events/actions with an app binding.
- `onPressEnd.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressEnd` — Event handlers are not settable props; use component events/actions with an app binding.

## ListRowGroup

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## ListView

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `children` — Function/render prop requires application code; it is not a literal or binding.
- `onReorder` — Event handlers are not settable props; use component events/actions with an app binding.
- `selectedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `defaultSelectedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `onSelectionChange.payload` — Set is a runtime collection; supply a JSON array or object binding.
- `onSelectionChange` — Event handlers are not settable props; use component events/actions with an app binding.

## MapArea

- `onPress` — Event handlers are not settable props; use component events/actions with an app binding.

## MapAreaEditor

- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.

## MapMarker

- `icon` — Function/render prop requires application code; it is not a literal or binding.
- `onPress` — Event handlers are not settable props; use component events/actions with an app binding.

## MapPinPicker

- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onLocate` — Event handlers are not settable props; use component events/actions with an app binding.

## MapSplit

- `onViewChange` — Event handlers are not settable props; use component events/actions with an app binding.

## MapView

- `onPress` — Event handlers are not settable props; use component events/actions with an app binding.

## Menu

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `triggerRef` — React refs point to mounted objects; wire them in the app.
- `onOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `selectedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `defaultSelectedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `onSelectionChange.payload` — Set is a runtime collection; supply a JSON array or object binding.
- `onSelectionChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `children` — Function/render prop requires application code; it is not a literal or binding.

## MenuItem

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `value` — Unresolved generic T requires an app binding.

## MenuSection

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `selectedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `defaultSelectedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `onSelectionChange.payload` — Set is a runtime collection; supply a JSON array or object binding.
- `onSelectionChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `value` — Unresolved generic T requires an app binding.

## MenuTrigger

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `onOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.

## Message

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `now` — Date is a runtime object, not a JSON object.
- `copyText` — Function/render prop requires application code; it is not a literal or binding.
- `onOpenAttachment` — Event handlers are not settable props; use component events/actions with an app binding.
- `moreAttachmentsLabel` — Function/render prop requires application code; it is not a literal or binding.
- `attachmentTypeLabel` — Function/render prop requires application code; it is not a literal or binding.

## MessageCopyButton

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `text` — Function/render prop requires application code; it is not a literal or binding.
- `onCopy` — Event handlers are not settable props; use component events/actions with an app binding.

## MessageEditButton

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onPress` — Event handlers are not settable props; use component events/actions with an app binding.

## MessageGroup

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `copyText` — Function/render prop requires application code; it is not a literal or binding.
- `copyTexts[]` — Function/render prop requires application code; it is not a literal or binding.
- `now` — Date is a runtime object, not a JSON object.

## MessageMark

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `icon` — Function/render prop requires application code; it is not a literal or binding.

## MessagePreview

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `onOpen` — Event handlers are not settable props; use component events/actions with an app binding.

## Meter

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `valueFormat` — Function/render prop requires application code; it is not a literal or binding.
- `valueOfLabel` — Function/render prop requires application code; it is not a literal or binding.

## ModelPicker

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `triggerLabel` — Function/render prop requires application code; it is not a literal or binding.
- `contextLabel` — Function/render prop requires application code; it is not a literal or binding.
- `priceLabel` — Function/render prop requires application code; it is not a literal or binding.

## MultiComboBox

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `errorMessage` — Function/render prop requires application code; it is not a literal or binding.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onSelectionChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onInputChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `loadOptions` — Function/render prop requires application code; it is not a literal or binding.
- `onRetry` — Event handlers are not settable props; use component events/actions with an app binding.
- `onCreate` — Event handlers are not settable props; use component events/actions with an app binding.
- `onOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.

## Notice

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `action.onPress` — Event handlers are not settable props; use component events/actions with an app binding.

## NumberField

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `errorMessage` — Function/render prop requires application code; it is not a literal or binding.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## OneTimeCodeField

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onComplete` — Event handlers are not settable props; use component events/actions with an app binding.

## Page

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## PageBar

- `crumbs[].onAction` — Event handlers are not settable props; use component events/actions with an app binding.

## PageHeader

- `primaryAction.onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `secondaryActions[].onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `overflowActions[].onPress` — Event handlers are not settable props; use component events/actions with an app binding.

## Pagination

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onPageChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onPageSizeChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onPaginationChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onClearSelection` — Event handlers are not settable props; use component events/actions with an app binding.

## Peek

- `onOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onExitComplete` — Event handlers are not settable props; use component events/actions with an app binding.
- `onExpandedChange` — Event handlers are not settable props; use component events/actions with an app binding.

## PeekBody

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## PeekClose

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `onPressStart.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressStart` — Event handlers are not settable props; use component events/actions with an app binding.
- `onPressEnd.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressEnd` — Event handlers are not settable props; use component events/actions with an app binding.

## PeekDescription

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## PeekFooter

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## PeekHeader

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## PeekTitle

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## PhoneField

- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `errorMessage` — Function/render prop requires application code; it is not a literal or binding.
- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `countryNames` — Function/render prop requires application code; it is not a literal or binding.
- `onCountryChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `validate` — Function/render prop requires application code; it is not a literal or binding.
- `onBlur` — Event handlers are not settable props; use component events/actions with an app binding.

## Popover

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `children` — Function/render prop requires application code; it is not a literal or binding.
- `onOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.

## PopoverTrigger

- `onOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.

## ProgressRing

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## ProjectCard

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## PropertyEditor

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## PropertyLink

- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onBlur` — Event handlers are not settable props; use component events/actions with an app binding.

## PropertyNumber

- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.

## PropertySelect

- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.

## PropertyToggle

- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.

## Prose

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## Radio

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## RadioCard

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## RadioCardGroup

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `errorMessage` — Function/render prop requires application code; it is not a literal or binding.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onValueChange` — Event handlers are not settable props; use component events/actions with an app binding.

## RadioGroup

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `errorMessage` — Function/render prop requires application code; it is not a literal or binding.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onValueChange` — Event handlers are not settable props; use component events/actions with an app binding.

## RadioGroupItem

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## RangeCalendar

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `presets[].range` — Function/render prop requires application code; it is not a literal or binding.
- `value.start` — Unresolved generic T requires an app binding.
- `value.end` — Unresolved generic T requires an app binding.
- `defaultValue.start` — Unresolved generic T requires an app binding.
- `defaultValue.end` — Unresolved generic T requires an app binding.

## RecipientField

- `onSearch.signal` — AbortSignal is a runtime object, not a JSON object.
- `onSearch` — Event handlers are not settable props; use component events/actions with an app binding.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.

## RecipientFields

- `onSearch.signal` — AbortSignal is a runtime object, not a JSON object.
- `onSearch` — Event handlers are not settable props; use component events/actions with an app binding.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.

## RecordCard

- `summary.fields[].key` — DOM escape hatches and mounted references are not settable manifest props.
- `onOpen.payload.fields[].key` — DOM escape hatches and mounted references are not settable manifest props.
- `onOpen` — Event handlers are not settable props; use component events/actions with an app binding.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## RecordChip

- `onOpen` — Event handlers are not settable props; use component events/actions with an app binding.

## RecordCommentStream

- `items[].replies` — Recursive type requires a bounded app schema.
- `items[].render` — Function/render prop requires application code; it is not a literal or binding.
- `items[].event.leading.icon` — Function/render prop requires application code; it is not a literal or binding.
- `onFilterChange` — Event handlers are not settable props; use component events/actions with an app binding.

## RecordDecisionBar

- `primary.onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `secondary.onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `checklist[].onAction` — Event handlers are not settable props; use component events/actions with an app binding.

## RecordDrawer

- `onExitComplete` — Event handlers are not settable props; use component events/actions with an app binding.
- `onOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `actions[].onAction` — Event handlers are not settable props; use component events/actions with an app binding.
- `navigation.onPrevious` — Event handlers are not settable props; use component events/actions with an app binding.
- `navigation.onNext` — Event handlers are not settable props; use component events/actions with an app binding.
- `onBack` — Event handlers are not settable props; use component events/actions with an app binding.
- `onExpandedChange` — Event handlers are not settable props; use component events/actions with an app binding.

## RecordFooter

- `primary.onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `cancel.onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `leading.onPress` — Event handlers are not settable props; use component events/actions with an app binding.

## RecordList

- `results[].summary.fields[].key` — DOM escape hatches and mounted references are not settable manifest props.
- `onOpen.payload.fields[].key` — DOM escape hatches and mounted references are not settable manifest props.
- `onOpen` — Event handlers are not settable props; use component events/actions with an app binding.

## RecordPeek

- `summary.fields[].key` — DOM escape hatches and mounted references are not settable manifest props.
- `onClose` — Event handlers are not settable props; use component events/actions with an app binding.
- `loadDetail` — Function/render prop requires application code; it is not a literal or binding.
- `onOpenPage.payload.fields[].key` — DOM escape hatches and mounted references are not settable manifest props.
- `onOpenPage` — Event handlers are not settable props; use component events/actions with an app binding.
- `onAskRev.payload.fields[].key` — DOM escape hatches and mounted references are not settable manifest props.
- `onAskRev` — Event handlers are not settable props; use component events/actions with an app binding.
- `returnToWorkspace.onBack` — Event handlers are not settable props; use component events/actions with an app binding.
- `onOpenWorkspaceIssue.summary.fields[].key` — DOM escape hatches and mounted references are not settable manifest props.
- `onOpenWorkspaceIssue.back` — Function/render prop requires application code; it is not a literal or binding.
- `onOpenWorkspaceIssue` — Event handlers are not settable props; use component events/actions with an app binding.

## RecordPreview

- `summary.fields[].key` — DOM escape hatches and mounted references are not settable manifest props.

## RecordProvider

- `loadSummaries` — Function/render prop requires application code; it is not a literal or binding.
- `loadDetail` — Function/render prop requires application code; it is not a literal or binding.
- `onOpenPage.payload.fields[].key` — DOM escape hatches and mounted references are not settable manifest props.
- `onOpenPage` — Event handlers are not settable props; use component events/actions with an app binding.
- `onAskRev.payload.fields[].key` — DOM escape hatches and mounted references are not settable manifest props.
- `onAskRev` — Event handlers are not settable props; use component events/actions with an app binding.
- `returnToWorkspace.onBack` — Event handlers are not settable props; use component events/actions with an app binding.
- `onOpenWorkspaceIssue.summary.fields[].key` — DOM escape hatches and mounted references are not settable manifest props.
- `onOpenWorkspaceIssue.back` — Function/render prop requires application code; it is not a literal or binding.
- `onOpenWorkspaceIssue` — Event handlers are not settable props; use component events/actions with an app binding.

## RecordRow

- `summary.fields[].key` — DOM escape hatches and mounted references are not settable manifest props.
- `onOpen.payload.fields[].key` — DOM escape hatches and mounted references are not settable manifest props.
- `onOpen` — Event handlers are not settable props; use component events/actions with an app binding.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## RecordSection

- `addAction.onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `emptyIcon` — Function/render prop requires application code; it is not a literal or binding.
- `onExpandedChange` — Event handlers are not settable props; use component events/actions with an app binding.

## ResizableGroup

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## ResizableHandle

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## ResizablePanel

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## ResponsivePanel

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `onDismiss` — Event handlers are not settable props; use component events/actions with an app binding.

## Reveal

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `as.propTypes` — any has no JSON value contract.
- `as.contextType` — Function/render prop requires application code; it is not a literal or binding.
- `as.defaultProps.*` — any has no JSON value contract.
- `as.getDerivedStateFromProps` — Function/render prop requires application code; it is not a literal or binding.
- `as.getDerivedStateFromError` — Function/render prop requires application code; it is not a literal or binding.
- `as` — Function/render prop requires application code; it is not a literal or binding.

## ReviewRow

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## ReviewSummaryButton

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `onPressStart.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressStart` — Event handlers are not settable props; use component events/actions with an app binding.
- `onPressEnd.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressEnd` — Event handlers are not settable props; use component events/actions with an app binding.

## ReviewValues

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## SearchField

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `errorMessage` — Function/render prop requires application code; it is not a literal or binding.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## SegmentedControl

- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.

## Select

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `errorMessage` — Function/render prop requires application code; it is not a literal or binding.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onSelectionChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.

## SelectItem

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `value` — object is not a supported JSON type.

## Separator

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## SetupChecklist

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `steps[].onAction` — Event handlers are not settable props; use component events/actions with an app binding.
- `onExpandedChange` — Event handlers are not settable props; use component events/actions with an app binding.

## Sheet

- `children` — Function/render prop requires application code; it is not a literal or binding.
- `onOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `initialFocusRef` — React refs point to mounted objects; wire them in the app.
- `finalFocusRef` — React refs point to mounted objects; wire them in the app.
- `onRequestClose` — Event handlers are not settable props; use component events/actions with an app binding.

## SheetBody

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## SheetClose

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `onPressStart.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressStart` — Event handlers are not settable props; use component events/actions with an app binding.
- `onPressEnd.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressEnd` — Event handlers are not settable props; use component events/actions with an app binding.

## SheetDescription

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## SheetFooter

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## SheetHeader

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## SheetTitle

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## Sidebar

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## SidebarAction

- `onPress` — Event handlers are not settable props; use component events/actions with an app binding.

## SidebarContent

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## SidebarFooter

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## SidebarGroup

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## SidebarHeader

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## SidebarItem

- `onPress` — Event handlers are not settable props; use component events/actions with an app binding.

## SidebarProvider

- `onCollapsedChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onMobileOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.

## SidebarSection

- `onExpandedChange` — Event handlers are not settable props; use component events/actions with an app binding.

## Skeleton

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## Slider

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onChangeEnd` — Event handlers are not settable props; use component events/actions with an app binding.
- `onValueChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onValueCommit` — Event handlers are not settable props; use component events/actions with an app binding.

## Slot

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## SortMenu

- `options[].directionLabels` — Tuple requires positional schemas (only fixed ReactNode tuples are composable).
- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.

## Spinner

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## SplitButton

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `onAction` — Event handlers are not settable props; use component events/actions with an app binding.

## StackedBarChart

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `valueFormat` — Function/render prop requires application code; it is not a literal or binding.
- `onCategoryPress` — Event handlers are not settable props; use component events/actions with an app binding.

## StatCard

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `icon.propTypes` — any has no JSON value contract.
- `icon.contextType` — Function/render prop requires application code; it is not a literal or binding.
- `icon.getDerivedStateFromProps` — Function/render prop requires application code; it is not a literal or binding.
- `icon.getDerivedStateFromError` — Function/render prop requires application code; it is not a literal or binding.
- `icon` — Function/render prop requires application code; it is not a literal or binding.

## StatCardAction

- `onPress` — Event handlers are not settable props; use component events/actions with an app binding.

## StatGroup

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## StatusIcon

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## StatusLabel

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## StepDots

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onStepChange` — Event handlers are not settable props; use component events/actions with an app binding.

## Steps

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onStepPress` — Event handlers are not settable props; use component events/actions with an app binding.

## SubmenuTrigger

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## Switch

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onCheckedChange` — Event handlers are not settable props; use component events/actions with an app binding.

## Tab

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `children` — Function/render prop requires application code; it is not a literal or binding.

## Table

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## TableBody

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## TableCell

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## TableFooter

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## TableHead

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## TableHeader

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## TableRow

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## TabList

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `overflow.onAction` — Event handlers are not settable props; use component events/actions with an app binding.
- `children` — Function/render prop requires application code; it is not a literal or binding.

## TabPanel

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `children` — Function/render prop requires application code; it is not a literal or binding.

## Tabs

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `children` — Function/render prop requires application code; it is not a literal or binding.
- `onSelectionChange` — Event handlers are not settable props; use component events/actions with an app binding.

## TagField

- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `validate` — Function/render prop requires application code; it is not a literal or binding.

## Textarea

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## TextField

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `errorMessage` — Function/render prop requires application code; it is not a literal or binding.
- `className` — Function/render prop requires application code; it is not a literal or binding.

## ThreadHeader

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onBack` — Event handlers are not settable props; use component events/actions with an app binding.

## TierStepper

- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.

## TimeField

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `errorMessage` — Function/render prop requires application code; it is not a literal or binding.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `value` — Unresolved generic T requires an app binding.
- `defaultValue` — Unresolved generic T requires an app binding.

## Timeline

- `items[].leading.icon` — Function/render prop requires application code; it is not a literal or binding.
- `now` — Date is a runtime object, not a JSON object.
- `showMoreLabel` — Function/render prop requires application code; it is not a literal or binding.

## TimelineItem

- `event.leading.icon` — Function/render prop requires application code; it is not a literal or binding.
- `now` — Date is a runtime object, not a JSON object.

## Toaster

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

## Toolbar

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `children` — Function/render prop requires application code; it is not a literal or binding.

## Tooltip

- `onOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.

## TypingIndicator

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## WorkItemKanbanCard

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `setNodeRef` — Function/render prop requires application code; it is not a literal or binding.

## WorkItemList

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

## WorkItemRow

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `item` — Unresolved generic T requires an app binding.
- `onOpen.payload` — Unresolved generic T requires an app binding.
- `onOpen` — Event handlers are not settable props; use component events/actions with an app binding.
- `onNameChange` — Event handlers are not settable props; use component events/actions with an app binding.

## WorkSteps

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `summaryLabel` — Function/render prop requires application code; it is not a literal or binding.
- `notCompletedLabel` — Function/render prop requires application code; it is not a literal or binding.
