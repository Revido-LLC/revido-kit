# Manifest extraction gaps

Runtime export gaps: none.

## ActionRow

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## AddressFields

- `ref` — DOM escape hatches and refs are not settable.
- `onChange.details.format.postalCodePattern` — RegExp is a runtime object, not a JSON object.
- `onChange.details.format.subdivisions[].key` — DOM escape hatches and refs are not settable.
- `onChange` — Event handlers are not settable; use component events/actions.
- `errorMessage` — Function/render prop: needs application code.

## AlertDialog

- `onConfirm` — Event handlers are not settable; use component events/actions.
- `onCancel` — Event handlers are not settable; use component events/actions.
- `onOpenChange` — Event handlers are not settable; use component events/actions.

## Amount

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.

## AttachmentCard

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `onOpen` — Event handlers are not settable; use component events/actions.
- `ref` — DOM escape hatches and refs are not settable.

## AttachmentChip

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `onRemove` — Event handlers are not settable; use component events/actions.
- `onRetry` — Event handlers are not settable; use component events/actions.
- `onOpen` — Event handlers are not settable; use component events/actions.
- `ref` — DOM escape hatches and refs are not settable.

## AttachmentList

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `onRemove` — Event handlers are not settable; use component events/actions.
- `onRetry` — Event handlers are not settable; use component events/actions.
- `onOpen` — Event handlers are not settable; use component events/actions.
- `openLabel` — Function/render prop: needs application code.
- `moreLabel` — Function/render prop: needs application code.
- `typeLabel` — Function/render prop: needs application code.
- `ref` — DOM escape hatches and refs are not settable.

## AttachmentPreview

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `content.onRetry` — Event handlers are not settable; use component events/actions.
- `onOpenChange` — Event handlers are not settable; use component events/actions.
- `onNavigate` — Event handlers are not settable; use component events/actions.
- `positionLabel` — Function/render prop: needs application code.
- `sheetLabel` — Function/render prop: needs application code.
- `ref` — DOM escape hatches and refs are not settable.

## AuthLayout

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## AuthSplitLayout

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## Avatar

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## AvatarFallback

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## AvatarGroup

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## AvatarImage

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `onLoadingStatusChange` — Event handlers are not settable; use component events/actions.

## Badge

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.

## BarChart

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `valueFormat` — Function/render prop: needs application code.

## Breadcrumbs

- `items[].onAction` — Event handlers are not settable; use component events/actions.

## Breakdown

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.

## Button

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `onPress` — Event handlers are not settable; use component events/actions.
- `onPressStart.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressStart` — Event handlers are not settable; use component events/actions.
- `onPressEnd.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressEnd` — Event handlers are not settable; use component events/actions.

## Calendar

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `value` — Unresolved generic T requires an app binding.
- `defaultValue` — Unresolved generic T requires an app binding.

## Callout

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `icon` — Function/render prop: needs application code.
- `onDismiss` — Event handlers are not settable; use component events/actions.
- `onExpandedChange` — Event handlers are not settable; use component events/actions.
- `summary` — Function/render prop: needs application code.

## Card

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## CardAction

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## CardContent

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## CardDescription

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## CardFooter

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## CardHeader

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## CardTitle

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## ChatBubble

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `onReactionClick.payload.onPress` — Event handlers are not settable; use component events/actions.
- `onReactionClick` — Event handlers are not settable; use component events/actions.
- `onRetry` — Event handlers are not settable; use component events/actions.
- `onQuoteClick` — Event handlers are not settable; use component events/actions.
- `reactions[].onPress` — Event handlers are not settable; use component events/actions.
- `attachments[].onOpen` — Event handlers are not settable; use component events/actions.

## ChatComposerShell

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## ChatDaySeparator

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## ChatMessageActions

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `onReact` — Event handlers are not settable; use component events/actions.
- `onReply` — Event handlers are not settable; use component events/actions.
- `items[].onPress` — Event handlers are not settable; use component events/actions.
- `onEditShortcut` — Event handlers are not settable; use component events/actions.

## ChatMessageGroup

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.

## ChatReactionPicker

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `onChange` — Event handlers are not settable; use component events/actions.
- `onOpenChange` — Event handlers are not settable; use component events/actions.

## ChatReplyPreview

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `onCancel` — Event handlers are not settable; use component events/actions.

## ChatSystemNotice

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## ChatThread

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `onLoadOlder` — Event handlers are not settable; use component events/actions.
- `onKeyDown.payload` — KeyboardEvent<HTMLDivElement> contains browser objects; bind the event in the app.
- `onKeyDown` — Event handlers are not settable; use component events/actions.

## ChatUnreadDivider

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## Checkbox

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `onChange` — Event handlers are not settable; use component events/actions.
- `onCheckedChange` — Event handlers are not settable; use component events/actions.

## CheckboxGroup

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `errorMessage` — Function/render prop: needs application code.

## Checklist

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `items[].onAction` — Event handlers are not settable; use component events/actions.
- `summary` — Function/render prop: needs application code.
- `onShowAll` — Event handlers are not settable; use component events/actions.

## CitationMarker

- `onOpen` — Event handlers are not settable; use component events/actions.

## ColorPicker

- `onChange` — Event handlers are not settable; use component events/actions.
- `onOpenChange` — Event handlers are not settable; use component events/actions.
- `ref` — DOM escape hatches and refs are not settable.

## ComboBox

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `onSelectionChange` — Event handlers are not settable; use component events/actions.
- `errorMessage` — Function/render prop: needs application code.
- `onOpenChange` — Event handlers are not settable; use component events/actions.

## Command

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `onValueChange` — Event handlers are not settable; use component events/actions.

## CommandDialog

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `onOpenChange` — Event handlers are not settable; use component events/actions.
- `onValueChange` — Event handlers are not settable; use component events/actions.

## CommandEmpty

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## CommandGroup

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## CommandInput

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `onValueChange` — Event handlers are not settable; use component events/actions.

## CommandItem

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## CommandList

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## CommandLoading

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## CommandSeparator

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## CommandTrigger

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `onPress` — Event handlers are not settable; use component events/actions.
- `onPressStart.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressStart` — Event handlers are not settable; use component events/actions.
- `onPressEnd.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressEnd` — Event handlers are not settable; use component events/actions.
- `onSearchText` — Event handlers are not settable; use component events/actions.

## CommentVisibilityBadge

- `onPress` — Event handlers are not settable; use component events/actions.

## ContextMenu

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `onClose` — Event handlers are not settable; use component events/actions.
- `selectedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `defaultSelectedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `onSelectionChange.payload` — Set is a runtime collection; supply a JSON array or object binding.
- `onSelectionChange` — Event handlers are not settable; use component events/actions.
- `children` — Function/render prop: needs application code.

## ContextMeter

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.

## Conversation

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `logRef` — React refs point to mounted objects; wire them in the app.
- `onLogScroll.payload` — UIEvent<HTMLDivElement, UIEvent> contains browser objects; bind the event in the app.
- `onLogScroll` — Event handlers are not settable; use component events/actions.

## ConversationEmpty

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `icon` — Function/render prop: needs application code.
- `suggestions[].icon` — Function/render prop: needs application code.
- `onSuggestion.payload.icon` — Function/render prop: needs application code.
- `onSuggestion` — Event handlers are not settable; use component events/actions.

## ConversationOutline

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `scrollContainer` — React refs point to mounted objects; wire them in the app.

## ConversationOutlineButton

- `scrollContainer` — React refs point to mounted objects; wire them in the app.

## ConversationOutlineMenu

- `scrollContainer` — React refs point to mounted objects; wire them in the app.

## CountChip

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.

## CursorPagination

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `onPrevious` — Event handlers are not settable; use component events/actions.
- `onNext` — Event handlers are not settable; use component events/actions.

## DataGrid

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `data[]` — Unresolved generic T requires an app binding.
- `columns[].isDisabled` — Function/render prop: needs application code.
- `columns[].isReadOnly` — Function/render prop: needs application code.
- `columns[].disabledReason` — Function/render prop: needs application code.
- `columns[].readOnlyReason` — Function/render prop: needs application code.
- `columns[].render` — Function/render prop: needs application code.
- `columns[].getValue` — Function/render prop: needs application code.
- `columns[].loadOptions` — Function/render prop: needs application code.
- `onCellCommit` — Event handlers are not settable; use component events/actions.
- `onColumnVisibilityChange` — Event handlers are not settable; use component events/actions.
- `onColumnWidthsChange` — Event handlers are not settable; use component events/actions.
- `onRowSelectionChange` — Event handlers are not settable; use component events/actions.
- `onRowOpen.payload` — Unresolved generic T requires an app binding.
- `onRowOpen` — Event handlers are not settable; use component events/actions.

## DataTable

- `onRowSelectionChange` — Event handlers are not settable; use component events/actions.
- `onSortingChange` — Event handlers are not settable; use component events/actions.
- `onPaginationChange` — Event handlers are not settable; use component events/actions.
- `stickyOffset` — `${number}rem` is not a supported JSON type.
- `stickyOffset` — `var(--${string})` is not a supported JSON type.
- `height` — `${number}rem` is not a supported JSON type.
- `height` — `${number}vh` is not a supported JSON type.
- `height` — `${number}dvh` is not a supported JSON type.
- `height` — `var(--${string})` is not a supported JSON type.
- `height` — `calc(${string})` is not a supported JSON type.
- `maxHeight` — `${number}rem` is not a supported JSON type.
- `maxHeight` — `${number}vh` is not a supported JSON type.
- `maxHeight` — `${number}dvh` is not a supported JSON type.
- `maxHeight` — `var(--${string})` is not a supported JSON type.
- `maxHeight` — `calc(${string})` is not a supported JSON type.
- `firstColumnWidth` — `${number}rem` is not a supported JSON type.
- `firstColumnWidth` — `var(--${string})` is not a supported JSON type.
- `onRowAction.payload` — Unresolved generic TData requires an app binding.
- `onRowAction` — Event handlers are not settable; use component events/actions.
- `onRowPress.row` — Unresolved generic TData requires an app binding.
- `onRowPress.event.currentTarget` — HTMLTableRowElement is a runtime object, not a JSON object.
- `onRowPress.event.target` — Element is a runtime object, not a JSON object.
- `onRowPress.event.key` — DOM escape hatches and refs are not settable.
- `onRowPress.event.continuePropagation` — Function/render prop: needs application code.
- `onRowPress` — Event handlers are not settable; use component events/actions.
- `isRowDisabled` — Function/render prop: needs application code.
- `renderGroupHeader` — Function/render prop: needs application code.
- `renderRowDetails` — Function/render prop: needs application code.
- `rowDataAttributes` — Function/render prop: needs application code.
- `footerDataAttributes` — DataTableDataAttributes has no expressible JSON fields.

## DatePicker

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `onCommit.payload` — CalendarDate is a runtime object, not a JSON object.
- `onCommit.payload` — CalendarDateTime is a runtime object, not a JSON object.
- `onCommit.payload` — ZonedDateTime is a runtime object, not a JSON object.
- `onCommit` — Event handlers are not settable; use component events/actions.
- `errorMessage` — Function/render prop: needs application code.
- `value` — Unresolved generic T requires an app binding.
- `defaultValue` — Unresolved generic T requires an app binding.
- `onOpenChange` — Event handlers are not settable; use component events/actions.

## DateRangePicker

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `errorMessage` — Function/render prop: needs application code.
- `value.start` — Unresolved generic T requires an app binding.
- `value.end` — Unresolved generic T requires an app binding.
- `defaultValue.start` — Unresolved generic T requires an app binding.
- `defaultValue.end` — Unresolved generic T requires an app binding.
- `onOpenChange` — Event handlers are not settable; use component events/actions.

## DescriptionList

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.

## Dialog

- `children` — Function/render prop: needs application code.
- `onOpenChange` — Event handlers are not settable; use component events/actions.

## DialogBody

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## DialogClose

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `onPress` — Event handlers are not settable; use component events/actions.
- `onPressStart.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressStart` — Event handlers are not settable; use component events/actions.
- `onPressEnd.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressEnd` — Event handlers are not settable; use component events/actions.

## DialogDescription

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## DialogFooter

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## DialogHeader

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## DialogTitle

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## DialogTrigger

- `onOpenChange` — Event handlers are not settable; use component events/actions.

## Disclosure

- `addAction.onPress` — Event handlers are not settable; use component events/actions.
- `emptyIcon` — Function/render prop: needs application code.
- `onExpandedChange` — Event handlers are not settable; use component events/actions.

## DisplayOptions

- `onChange` — Event handlers are not settable; use component events/actions.

## DraftStatus

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `onRetry` — Event handlers are not settable; use component events/actions.

## EditableTitle

- `onChange` — Event handlers are not settable; use component events/actions.
- `onBlur` — Event handlers are not settable; use component events/actions.
- `onKeyDown.payload` — KeyboardEvent<HTMLTextAreaElement> contains browser objects; bind the event in the app.
- `onKeyDown` — Event handlers are not settable; use component events/actions.
- `inputRef` — React refs point to mounted objects; wire them in the app.

## Editor

- `onChange.payload.json.content[].attrs.*` — unknown has no JSON value contract.
- `onChange.payload.json.content[].content` — Recursive type requires a bounded app schema.
- `onChange.payload.json.content[].marks[].attrs.*` — unknown has no JSON value contract.
- `onChange` — Event handlers are not settable; use component events/actions.
- `sources[].search` — Function/render prop: needs application code.
- `sources[].canOpen` — Function/render prop: needs application code.
- `sources[].renderItem` — Function/render prop: needs application code.
- `sources[].renderChip` — Function/render prop: needs application code.
- `sources[].renderPreview` — Function/render prop: needs application code.
- `sources[].href` — Function/render prop: needs application code.
- `sources[].toMarkdown` — Function/render prop: needs application code.
- `triggerMenus.*.emptyAction.onAction` — Event handlers are not settable; use component events/actions.
- `menuAnchorRef` — React refs point to mounted objects; wire them in the app.
- `commentAnchors.onCommentSelection` — Event handlers are not settable; use component events/actions.
- `commentAnchors.onAnchorClick` — Event handlers are not settable; use component events/actions.
- `onUploadImage.file` — File is a runtime object, not a JSON object.
- `onUploadImage.ctx.onProgress` — Event handlers are not settable; use component events/actions.
- `onUploadImage.ctx` — { onProgress: (progress: number) => void; } has no expressible JSON fields.
- `onUploadImage` — Event handlers are not settable; use component events/actions.
- `onUploadVideo.file` — File is a runtime object, not a JSON object.
- `onUploadVideo.ctx.onProgress` — Event handlers are not settable; use component events/actions.
- `onUploadVideo.ctx` — { onProgress: (progress: number) => void; } has no expressible JSON fields.
- `onUploadVideo` — Event handlers are not settable; use component events/actions.
- `resolveMediaSrc` — Function/render prop: needs application code.
- `extraSlashCommands[].run` — Function/render prop: needs application code.
- `onSubmit.payload` — KeyboardEvent contains browser objects; bind the event in the app.
- `onSubmit` — Event handlers are not settable; use component events/actions.
- `ref` — DOM escape hatches and refs are not settable.
- `onPaste.payload` — ClipboardEvent contains browser objects; bind the event in the app.
- `onPaste` — Event handlers are not settable; use component events/actions.
- `agent.onComment` — Event handlers are not settable; use component events/actions.
- `agent.onProposalDecision` — Event handlers are not settable; use component events/actions.

## EditorComposer

- `sendAction.onPress` — Event handlers are not settable; use component events/actions.
- `stopAction.onPress` — Event handlers are not settable; use component events/actions.
- `attachments.onRemove` — Event handlers are not settable; use component events/actions.
- `attachments.onRetry` — Event handlers are not settable; use component events/actions.
- `onOpenAttachment` — Event handlers are not settable; use component events/actions.
- `attachAction.onFiles` — Event handlers are not settable; use component events/actions.
- `containerRef` — React refs point to mounted objects; wire them in the app.
- `onChange.payload.json.content[].attrs.*` — unknown has no JSON value contract.
- `onChange.payload.json.content[].content` — Recursive type requires a bounded app schema.
- `onChange.payload.json.content[].marks[].attrs.*` — unknown has no JSON value contract.
- `onChange` — Event handlers are not settable; use component events/actions.
- `sources[].search` — Function/render prop: needs application code.
- `sources[].canOpen` — Function/render prop: needs application code.
- `sources[].renderItem` — Function/render prop: needs application code.
- `sources[].renderChip` — Function/render prop: needs application code.
- `sources[].renderPreview` — Function/render prop: needs application code.
- `sources[].href` — Function/render prop: needs application code.
- `sources[].toMarkdown` — Function/render prop: needs application code.
- `triggerMenus.*.emptyAction.onAction` — Event handlers are not settable; use component events/actions.
- `menuAnchorRef` — React refs point to mounted objects; wire them in the app.
- `commentAnchors.onCommentSelection` — Event handlers are not settable; use component events/actions.
- `commentAnchors.onAnchorClick` — Event handlers are not settable; use component events/actions.
- `onUploadImage.file` — File is a runtime object, not a JSON object.
- `onUploadImage.ctx.onProgress` — Event handlers are not settable; use component events/actions.
- `onUploadImage.ctx` — { onProgress: (progress: number) => void; } has no expressible JSON fields.
- `onUploadImage` — Event handlers are not settable; use component events/actions.
- `onUploadVideo.file` — File is a runtime object, not a JSON object.
- `onUploadVideo.ctx.onProgress` — Event handlers are not settable; use component events/actions.
- `onUploadVideo.ctx` — { onProgress: (progress: number) => void; } has no expressible JSON fields.
- `onUploadVideo` — Event handlers are not settable; use component events/actions.
- `resolveMediaSrc` — Function/render prop: needs application code.
- `extraSlashCommands[].run` — Function/render prop: needs application code.
- `onSubmit.payload` — KeyboardEvent contains browser objects; bind the event in the app.
- `onSubmit` — Event handlers are not settable; use component events/actions.
- `ref` — DOM escape hatches and refs are not settable.
- `onPaste.payload` — ClipboardEvent contains browser objects; bind the event in the app.
- `onPaste` — Event handlers are not settable; use component events/actions.
- `agent.onComment` — Event handlers are not settable; use component events/actions.
- `agent.onProposalDecision` — Event handlers are not settable; use component events/actions.

## EditorProvider

- `sources[].search` — Function/render prop: needs application code.
- `sources[].canOpen` — Function/render prop: needs application code.
- `sources[].renderItem` — Function/render prop: needs application code.
- `sources[].renderChip` — Function/render prop: needs application code.
- `sources[].renderPreview` — Function/render prop: needs application code.
- `sources[].href` — Function/render prop: needs application code.
- `sources[].toMarkdown` — Function/render prop: needs application code.
- `resolveMediaSrc` — Function/render prop: needs application code.

## EditorReadOnly

- `commentAnchors.onCommentSelection` — Event handlers are not settable; use component events/actions.
- `commentAnchors.onAnchorClick` — Event handlers are not settable; use component events/actions.
- `sources[].search` — Function/render prop: needs application code.
- `sources[].canOpen` — Function/render prop: needs application code.
- `sources[].renderItem` — Function/render prop: needs application code.
- `sources[].renderChip` — Function/render prop: needs application code.
- `sources[].renderPreview` — Function/render prop: needs application code.
- `sources[].href` — Function/render prop: needs application code.
- `sources[].toMarkdown` — Function/render prop: needs application code.
- `resolveMediaSrc` — Function/render prop: needs application code.

## EmptyState

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `onAction` — Event handlers are not settable; use component events/actions.

## FieldDescription

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## FieldError

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `className` — Function/render prop: needs application code.
- `children` — Function/render prop: needs application code.

## FieldLabel

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## FileDropZone

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `onFiles.payload[]` — File is a runtime object, not a JSON object.
- `onFiles` — Event handlers are not settable; use component events/actions.

## FilePreview

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `blob` — Blob is a runtime object, not a JSON object.

## FilterBar

- `fields[].onSearchChange` — Event handlers are not settable; use component events/actions.
- `fields[].pagination.onNext` — Event handlers are not settable; use component events/actions.
- `fields[].pagination.onPrevious` — Event handlers are not settable; use component events/actions.
- `fields[].renderValueControl` — Function/render prop: needs application code.
- `fields[].formatValue` — Function/render prop: needs application code.
- `onChange` — Event handlers are not settable; use component events/actions.

## FilterButton

- `fields[].onSearchChange` — Event handlers are not settable; use component events/actions.
- `fields[].pagination.onNext` — Event handlers are not settable; use component events/actions.
- `fields[].pagination.onPrevious` — Event handlers are not settable; use component events/actions.
- `fields[].renderValueControl` — Function/render prop: needs application code.
- `fields[].formatValue` — Function/render prop: needs application code.
- `onChange` — Event handlers are not settable; use component events/actions.

## FilterChips

- `fields[].onSearchChange` — Event handlers are not settable; use component events/actions.
- `fields[].pagination.onNext` — Event handlers are not settable; use component events/actions.
- `fields[].pagination.onPrevious` — Event handlers are not settable; use component events/actions.
- `fields[].renderValueControl` — Function/render prop: needs application code.
- `fields[].formatValue` — Function/render prop: needs application code.
- `onChange` — Event handlers are not settable; use component events/actions.

## GroupedBarChart

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `valueFormat` — Function/render prop: needs application code.
- `onCategoryPress` — Event handlers are not settable; use component events/actions.

## HoldToConfirmButton

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `onConfirm` — Event handlers are not settable; use component events/actions.

## Icon

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `as` — Function/render prop: needs application code.

## IconTile

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `as` — Function/render prop: needs application code.

## InlineAddRow

- `onCreate` — Event handlers are not settable; use component events/actions.
- `onOpenFullForm` — Event handlers are not settable; use component events/actions.
- `onOpenChange` — Event handlers are not settable; use component events/actions.

## InlineRichText

- `resolveHref` — Function/render prop: needs application code.

## InlineStatus

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `icon` — Function/render prop: needs application code.

## Input

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## KanbanBoard

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## KanbanCard

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `setNodeRef` — Function/render prop: needs application code.

## KanbanCardFooter

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## KanbanCardHeader

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## KanbanCardMenuButton

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `onPress` — Event handlers are not settable; use component events/actions.
- `onPressStart.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressStart` — Event handlers are not settable; use component events/actions.
- `onPressEnd.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressEnd` — Event handlers are not settable; use component events/actions.

## KanbanCardTag

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.

## KanbanCardTags

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## KanbanCardTitle

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## KanbanColumn

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `addAction.onPress` — Event handlers are not settable; use component events/actions.
- `setNodeRef` — Function/render prop: needs application code.

## KanbanEmptyState

- `onAction` — Event handlers are not settable; use component events/actions.

## Kbd

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## KbdGroup

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## KitProvider

- `navigate` — Function/render prop: needs application code.
- `useHref` — Function/render prop: needs application code.

## KitThemeScope

- `theme.variables` — Record<`--${string}`, string> has no expressible JSON fields.

## Label

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.

## LauncherButton

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.

## Link

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## ListRow

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `value` — object is not a supported JSON type.

## ListRowButton

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `onPress` — Event handlers are not settable; use component events/actions.
- `onPressStart.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressStart` — Event handlers are not settable; use component events/actions.
- `onPressEnd.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressEnd` — Event handlers are not settable; use component events/actions.

## ListRowGroup

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.

## ListView

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `children` — Function/render prop: needs application code.
- `selectedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `defaultSelectedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `onSelectionChange.payload` — Set is a runtime collection; supply a JSON array or object binding.
- `onSelectionChange` — Event handlers are not settable; use component events/actions.

## Menu

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `triggerRef` — React refs point to mounted objects; wire them in the app.
- `onOpenChange` — Event handlers are not settable; use component events/actions.
- `selectedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `defaultSelectedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `onSelectionChange.payload` — Set is a runtime collection; supply a JSON array or object binding.
- `onSelectionChange` — Event handlers are not settable; use component events/actions.
- `children` — Function/render prop: needs application code.

## MenuItem

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `value` — Unresolved generic T requires an app binding.

## MenuSection

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `selectedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `defaultSelectedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `onSelectionChange.payload` — Set is a runtime collection; supply a JSON array or object binding.
- `onSelectionChange` — Event handlers are not settable; use component events/actions.
- `value` — Unresolved generic T requires an app binding.

## MenuTrigger

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `onOpenChange` — Event handlers are not settable; use component events/actions.

## Message

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `now` — Date is a runtime object, not a JSON object.
- `copyText` — Function/render prop: needs application code.
- `onOpenAttachment` — Event handlers are not settable; use component events/actions.
- `moreAttachmentsLabel` — Function/render prop: needs application code.
- `attachmentTypeLabel` — Function/render prop: needs application code.

## MessageCopyButton

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `text` — Function/render prop: needs application code.
- `onCopy` — Event handlers are not settable; use component events/actions.

## MessageEditButton

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `onPress` — Event handlers are not settable; use component events/actions.

## MessageGroup

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `copyText` — Function/render prop: needs application code.
- `copyTexts[]` — Function/render prop: needs application code.
- `now` — Date is a runtime object, not a JSON object.

## MessageMark

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `icon` — Function/render prop: needs application code.

## MessagePreview

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `onOpen` — Event handlers are not settable; use component events/actions.

## Meter

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `valueFormat` — Function/render prop: needs application code.
- `valueOfLabel` — Function/render prop: needs application code.

## ModelPicker

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `onChange` — Event handlers are not settable; use component events/actions.
- `triggerLabel` — Function/render prop: needs application code.
- `contextLabel` — Function/render prop: needs application code.
- `priceLabel` — Function/render prop: needs application code.

## MultiComboBox

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `errorMessage` — Function/render prop: needs application code.
- `ref` — DOM escape hatches and refs are not settable.
- `onSelectionChange` — Event handlers are not settable; use component events/actions.
- `onInputChange` — Event handlers are not settable; use component events/actions.
- `loadOptions` — Function/render prop: needs application code.
- `onRetry` — Event handlers are not settable; use component events/actions.
- `onCreate` — Event handlers are not settable; use component events/actions.
- `onOpenChange` — Event handlers are not settable; use component events/actions.

## Notice

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `action.onPress` — Event handlers are not settable; use component events/actions.

## NumberField

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `errorMessage` — Function/render prop: needs application code.
- `ref` — DOM escape hatches and refs are not settable.

## OneTimeCodeField

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `onChange` — Event handlers are not settable; use component events/actions.
- `onComplete` — Event handlers are not settable; use component events/actions.

## Page

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## PageBar

- `crumbs[].onAction` — Event handlers are not settable; use component events/actions.

## PageHeader

- `primaryAction.onPress` — Event handlers are not settable; use component events/actions.
- `secondaryActions[].onPress` — Event handlers are not settable; use component events/actions.
- `overflowActions[].onPress` — Event handlers are not settable; use component events/actions.

## Pagination

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `onPageChange` — Event handlers are not settable; use component events/actions.
- `onPageSizeChange` — Event handlers are not settable; use component events/actions.
- `onPaginationChange` — Event handlers are not settable; use component events/actions.
- `onClearSelection` — Event handlers are not settable; use component events/actions.

## Peek

- `onOpenChange` — Event handlers are not settable; use component events/actions.
- `onExitComplete` — Event handlers are not settable; use component events/actions.
- `onInteractOutside.payload.target` — Element is a runtime object, not a JSON object.
- `onInteractOutside.payload.originalEvent` — PointerEvent contains browser objects; bind the event in the app.
- `onInteractOutside.payload.preventDefault` — Function/render prop: needs application code.
- `onInteractOutside` — Event handlers are not settable; use component events/actions.
- `onExpandedChange` — Event handlers are not settable; use component events/actions.

## PeekBody

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## PeekClose

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `onPress` — Event handlers are not settable; use component events/actions.
- `onPressStart.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressStart` — Event handlers are not settable; use component events/actions.
- `onPressEnd.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressEnd` — Event handlers are not settable; use component events/actions.

## PeekDescription

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## PeekFooter

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## PeekHeader

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## PeekTitle

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## PhoneField

- `ref` — DOM escape hatches and refs are not settable.
- `errorMessage` — Function/render prop: needs application code.
- `onChange` — Event handlers are not settable; use component events/actions.
- `onCountryChange` — Event handlers are not settable; use component events/actions.
- `validate` — Function/render prop: needs application code.
- `onBlur` — Event handlers are not settable; use component events/actions.

## Popover

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `children` — Function/render prop: needs application code.
- `onOpenChange` — Event handlers are not settable; use component events/actions.

## PopoverTrigger

- `onOpenChange` — Event handlers are not settable; use component events/actions.

## ProjectCard

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## PropertyEditor

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.

## PropertyLink

- `onChange` — Event handlers are not settable; use component events/actions.
- `onBlur` — Event handlers are not settable; use component events/actions.

## PropertyNumber

- `onChange` — Event handlers are not settable; use component events/actions.

## PropertySelect

- `onChange` — Event handlers are not settable; use component events/actions.

## PropertyToggle

- `onChange` — Event handlers are not settable; use component events/actions.

## Prose

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.

## Radio

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.

## RadioGroup

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `errorMessage` — Function/render prop: needs application code.
- `ref` — DOM escape hatches and refs are not settable.
- `onChange` — Event handlers are not settable; use component events/actions.
- `onValueChange` — Event handlers are not settable; use component events/actions.

## RadioGroupItem

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.

## RangeCalendar

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `presets[].range` — Function/render prop: needs application code.
- `value.start` — Unresolved generic T requires an app binding.
- `value.end` — Unresolved generic T requires an app binding.
- `defaultValue.start` — Unresolved generic T requires an app binding.
- `defaultValue.end` — Unresolved generic T requires an app binding.

## RecordCard

- `summary.fields[].key` — DOM escape hatches and refs are not settable.
- `onOpen.payload.fields[].key` — DOM escape hatches and refs are not settable.
- `onOpen` — Event handlers are not settable; use component events/actions.
- `ref` — DOM escape hatches and refs are not settable.

## RecordChip

- `onOpen` — Event handlers are not settable; use component events/actions.

## RecordCommentStream

- `items[].replies` — Recursive type requires a bounded app schema.
- `items[].render` — Function/render prop: needs application code.
- `items[].event.leading.icon` — Function/render prop: needs application code.
- `onFilterChange` — Event handlers are not settable; use component events/actions.

## RecordDecisionBar

- `primary.onPress` — Event handlers are not settable; use component events/actions.
- `secondary.onPress` — Event handlers are not settable; use component events/actions.
- `checklist[].onAction` — Event handlers are not settable; use component events/actions.

## RecordDrawer

- `onExitComplete` — Event handlers are not settable; use component events/actions.
- `onOpenChange` — Event handlers are not settable; use component events/actions.
- `actions[].onAction` — Event handlers are not settable; use component events/actions.
- `navigation.onPrevious` — Event handlers are not settable; use component events/actions.
- `navigation.onNext` — Event handlers are not settable; use component events/actions.
- `onBack` — Event handlers are not settable; use component events/actions.
- `onExpandedChange` — Event handlers are not settable; use component events/actions.
- `onInteractOutside.payload.target` — Element is a runtime object, not a JSON object.
- `onInteractOutside.payload.originalEvent` — PointerEvent contains browser objects; bind the event in the app.
- `onInteractOutside.payload.preventDefault` — Function/render prop: needs application code.
- `onInteractOutside` — Event handlers are not settable; use component events/actions.

## RecordFooter

- `primary.onPress` — Event handlers are not settable; use component events/actions.
- `cancel.onPress` — Event handlers are not settable; use component events/actions.
- `leading.onPress` — Event handlers are not settable; use component events/actions.

## RecordList

- `results[].summary.fields[].key` — DOM escape hatches and refs are not settable.
- `onOpen.payload.fields[].key` — DOM escape hatches and refs are not settable.
- `onOpen` — Event handlers are not settable; use component events/actions.

## RecordPeek

- `summary.fields[].key` — DOM escape hatches and refs are not settable.
- `onClose` — Event handlers are not settable; use component events/actions.
- `loadDetail` — Function/render prop: needs application code.
- `onOpenPage.payload.fields[].key` — DOM escape hatches and refs are not settable.
- `onOpenPage` — Event handlers are not settable; use component events/actions.
- `onAskRev.payload.fields[].key` — DOM escape hatches and refs are not settable.
- `onAskRev` — Event handlers are not settable; use component events/actions.
- `returnToWorkspace.onBack` — Event handlers are not settable; use component events/actions.
- `onOpenWorkspaceIssue.summary.fields[].key` — DOM escape hatches and refs are not settable.
- `onOpenWorkspaceIssue.back` — Function/render prop: needs application code.
- `onOpenWorkspaceIssue` — Event handlers are not settable; use component events/actions.

## RecordPreview

- `summary.fields[].key` — DOM escape hatches and refs are not settable.

## RecordProvider

- `loadSummaries` — Function/render prop: needs application code.
- `loadDetail` — Function/render prop: needs application code.
- `onOpenPage.payload.fields[].key` — DOM escape hatches and refs are not settable.
- `onOpenPage` — Event handlers are not settable; use component events/actions.
- `onAskRev.payload.fields[].key` — DOM escape hatches and refs are not settable.
- `onAskRev` — Event handlers are not settable; use component events/actions.
- `returnToWorkspace.onBack` — Event handlers are not settable; use component events/actions.
- `onOpenWorkspaceIssue.summary.fields[].key` — DOM escape hatches and refs are not settable.
- `onOpenWorkspaceIssue.back` — Function/render prop: needs application code.
- `onOpenWorkspaceIssue` — Event handlers are not settable; use component events/actions.

## RecordRow

- `summary.fields[].key` — DOM escape hatches and refs are not settable.
- `onOpen.payload.fields[].key` — DOM escape hatches and refs are not settable.
- `onOpen` — Event handlers are not settable; use component events/actions.
- `ref` — DOM escape hatches and refs are not settable.

## RecordSection

- `addAction.onPress` — Event handlers are not settable; use component events/actions.
- `emptyIcon` — Function/render prop: needs application code.
- `onExpandedChange` — Event handlers are not settable; use component events/actions.

## ResizableGroup

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## ResizableHandle

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## ResizablePanel

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## ResponsivePanel

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `onDismiss` — Event handlers are not settable; use component events/actions.

## Reveal

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `as.propTypes` — any has no JSON value contract.
- `as.contextType` — Function/render prop: needs application code.
- `as.defaultProps.*` — any has no JSON value contract.
- `as.getDerivedStateFromProps` — Function/render prop: needs application code.
- `as.getDerivedStateFromError` — Function/render prop: needs application code.
- `as` — Function/render prop: needs application code.

## ReviewRow

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## ReviewSummaryButton

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `onPress` — Event handlers are not settable; use component events/actions.
- `onPressStart.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressStart` — Event handlers are not settable; use component events/actions.
- `onPressEnd.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressEnd` — Event handlers are not settable; use component events/actions.

## ReviewValues

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## SearchField

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `errorMessage` — Function/render prop: needs application code.
- `ref` — DOM escape hatches and refs are not settable.

## SearchTrigger

- `onPress` — Event handlers are not settable; use component events/actions.

## SegmentedControl

- `onChange` — Event handlers are not settable; use component events/actions.

## Select

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `errorMessage` — Function/render prop: needs application code.
- `ref` — DOM escape hatches and refs are not settable.
- `onSelectionChange` — Event handlers are not settable; use component events/actions.
- `onOpenChange` — Event handlers are not settable; use component events/actions.

## SelectItem

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `value` — object is not a supported JSON type.

## Separator

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.

## Sheet

- `children` — Function/render prop: needs application code.
- `onInteractOutside.payload.target` — Element is a runtime object, not a JSON object.
- `onInteractOutside.payload.originalEvent` — PointerEvent contains browser objects; bind the event in the app.
- `onInteractOutside.payload.preventDefault` — Function/render prop: needs application code.
- `onInteractOutside` — Event handlers are not settable; use component events/actions.
- `onOpenChange` — Event handlers are not settable; use component events/actions.
- `onRequestClose` — Event handlers are not settable; use component events/actions.

## SheetBody

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## SheetClose

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `onPress` — Event handlers are not settable; use component events/actions.
- `onPressStart.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressStart` — Event handlers are not settable; use component events/actions.
- `onPressEnd.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressEnd` — Event handlers are not settable; use component events/actions.

## SheetDescription

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## SheetFooter

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## SheetHeader

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## SheetTitle

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## Sidebar

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.

## SidebarContent

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## SidebarFooter

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## SidebarGroup

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## SidebarHeader

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## SidebarItem

- `onPress` — Event handlers are not settable; use component events/actions.

## SidebarProvider

- `onCollapsedChange` — Event handlers are not settable; use component events/actions.
- `onMobileOpenChange` — Event handlers are not settable; use component events/actions.

## SidebarSection

- `onExpandedChange` — Event handlers are not settable; use component events/actions.

## Skeleton

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## Slider

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `onChange` — Event handlers are not settable; use component events/actions.
- `onChangeEnd` — Event handlers are not settable; use component events/actions.
- `onValueChange` — Event handlers are not settable; use component events/actions.
- `onValueCommit` — Event handlers are not settable; use component events/actions.

## Slot

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.

## SortMenu

- `options[].directionLabels` — Tuple requires positional schemas (only fixed ReactNode tuples are composable).
- `onChange` — Event handlers are not settable; use component events/actions.

## Spinner

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## SplitButton

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `onPress` — Event handlers are not settable; use component events/actions.
- `onAction` — Event handlers are not settable; use component events/actions.

## StackedBarChart

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `valueFormat` — Function/render prop: needs application code.
- `onCategoryPress` — Event handlers are not settable; use component events/actions.

## StatCard

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `icon.propTypes` — any has no JSON value contract.
- `icon.contextType` — Function/render prop: needs application code.
- `icon.getDerivedStateFromProps` — Function/render prop: needs application code.
- `icon.getDerivedStateFromError` — Function/render prop: needs application code.
- `icon` — Function/render prop: needs application code.

## StatCardAction

- `onPress` — Event handlers are not settable; use component events/actions.

## StatGroup

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.

## StatusIcon

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.

## StatusLabel

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.

## StepIndicator

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `onStepPress` — Event handlers are not settable; use component events/actions.

## SubmenuTrigger

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## Switch

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `onChange` — Event handlers are not settable; use component events/actions.
- `onCheckedChange` — Event handlers are not settable; use component events/actions.

## Tab

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `children` — Function/render prop: needs application code.

## Table

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## TableBody

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## TableCell

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## TableFooter

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## TableHead

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## TableHeader

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## TableRow

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## TabList

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `overflow.onAction` — Event handlers are not settable; use component events/actions.
- `children` — Function/render prop: needs application code.

## TabPanel

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `children` — Function/render prop: needs application code.

## Tabs

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `children` — Function/render prop: needs application code.
- `onSelectionChange` — Event handlers are not settable; use component events/actions.

## Textarea

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## TextField

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `errorMessage` — Function/render prop: needs application code.
- `className` — Function/render prop: needs application code.

## TierStepper

- `onChange` — Event handlers are not settable; use component events/actions.

## Timeline

- `items[].leading.icon` — Function/render prop: needs application code.
- `now` — Date is a runtime object, not a JSON object.
- `showMoreLabel` — Function/render prop: needs application code.

## TimelineItem

- `event.leading.icon` — Function/render prop: needs application code.
- `now` — Date is a runtime object, not a JSON object.

## Toaster

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.

## Toolbar

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `children` — Function/render prop: needs application code.

## Tooltip

- `onOpenChange` — Event handlers are not settable; use component events/actions.

## TypingIndicator

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.

## WorkItemKanbanCard

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `setNodeRef` — Function/render prop: needs application code.

## WorkItemList

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.

## WorkItemRow

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `item` — Unresolved generic T requires an app binding.
- `onOpen.payload` — Unresolved generic T requires an app binding.
- `onOpen` — Event handlers are not settable; use component events/actions.
- `onNameChange` — Event handlers are not settable; use component events/actions.

## WorkSteps

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; standard attributes are accepted but omitted.
- `ref` — DOM escape hatches and refs are not settable.
- `summaryLabel` — Function/render prop: needs application code.
- `notCompletedLabel` — Function/render prop: needs application code.
