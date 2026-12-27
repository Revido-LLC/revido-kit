import { resolve } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

// Types a consumer needs to type its own data for the components added in this release. A type that is
// exported from a component file but not from the package root cannot be imported by apps.
const RELEASE_TYPES = [
  "HoverCardProps", "RecordRowProps", "RecordCardProps", "RecordPreviewProps", "RecordListProps", "RecordPeekProps", "RecordProviderProps", "RecordContextValue", "RecordHistory", "RecordSummary", "RecordRef", "RecordResult", "RecordDetail", "RecordDetailResult", "RecordSectionData", "RecordType", "KnownRecordType", "RecordTypeDefinition", "RecordTypes",
  "AmountFormat", "AmountFormatOptions", "AmountProps", "AmountTone",
  "BreakdownLine", "BreakdownOperator", "BreakdownOperatorLabels", "BreakdownProps",
  "DataTableAlign", "DataTableFooterCell",
  "MeterMark", "MeterProps", "MeterSegment", "MeterTone",
  "ContextMeterProps", "ModelOption", "ModelPickerProps",
  "TimelineEvent",
  "ConversationProps", "ConversationOutlineItem", "ConversationOutlineProps", "ConversationOutlineControlProps", "ConversationEmptyProps", "ConversationSuggestion",
  "MessageProps", "MessageMarkProps", "MessageStatus", "MessageCopyButtonProps", "MessageEditButtonProps", "MessageGroupProps", "ConversationTurnMessage", "ConversationTurnGroup",
  "AttachmentItem", "AttachmentCardProps", "AttachmentChipProps", "AttachmentListProps", "AttachmentPreviewContent", "AttachmentPreviewProps",
  "TypingIndicatorProps", "WorkStep", "WorkStepsProps",
  "ProseProps", "InlineRichTextProps", "InlineRichTextToken",
  "ChatMessage", "ChatSenderGroup", "ChatDaySection", "GroupChatMessagesOptions",
  "ChatThreadProps", "ChatBubbleProps", "ChatBubblePosition", "ChatDeliveryStatus",
  "ChatMessageAction", "ChatMessageActionsProps", "ChatReactionPickerProps", "ChatReplyPreviewProps", "ChatEmoji",
  "ChatQuote", "ChatReaction", "ChatAttachment", "ChatMessageGroupProps", "ChatComposerShellProps",
];

describe("package root types", () => {
  it("exports every public type of the new and extended components", () => {
    const entry = resolve(__dirname, "index.ts");
    const program = ts.createProgram([entry], {
      strict: true, noEmit: true, skipLibCheck: true, jsx: ts.JsxEmit.ReactJSX,
      module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, target: ts.ScriptTarget.ES2022,
    });
    const checker = program.getTypeChecker();
    const exported = new Set(checker.getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(entry)!)!).map((symbol) => symbol.name));
    expect(RELEASE_TYPES.filter((name) => !exported.has(name))).toEqual([]);
  }, 60_000);
});
