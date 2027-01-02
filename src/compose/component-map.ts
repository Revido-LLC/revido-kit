import { ReviewRow, ReviewSummaryButton, ReviewValues } from "../components/review-row/review-row";
import { ResponsivePanel } from "../components/responsive-panel/responsive-panel";
import { Reveal } from "../components/reveal/reveal";
import { Table, TableHeader, TableBody, TableFooter, TableRow, TableHead, TableCell, TableTitle } from "../components/table/table";
import { CommandTrigger } from "../components/command/command-trigger";
import { MessagePreview } from "../components/message-preview/message-preview";
import { ComposerSurface } from "../components/composer-surface/composer-surface";
import { ConversationRow } from "../components/conversation-row/conversation-row";
import { ThreadHeader } from "../components/thread-header/thread-header";
import { EmailMessage } from "../components/email-message/email-message";
import { EmailThread } from "../components/email-message/email-thread";
import { ListRowButton, ListRows } from "../components/list-view/list-row-button";
import { HoverCard } from "../components/hover-card/hover-card";
import { CitationMarker } from "../components/citation-marker/citation-marker";
import { TierStepper } from "../components/tier-stepper/tier-stepper";
import { RecordCard, RecordChip, RecordList, RecordPeek, RecordPreview, RecordProvider, RecordRow } from "../components/records";
import type { ElementType } from "react";
import { ChatBubble, ChatComposerShell, ChatDaySeparator, ChatMessageGroup, ChatSystemNotice, ChatUnreadDivider } from "../components/chat/chat";
import { ChatMessageActions } from "../components/chat/chat-message-actions";
import { ChatReactionPicker } from "../components/chat/chat-reaction-picker";
import { ChatReplyPreview } from "../components/chat/chat-reply-preview";
import { ChatThread } from "../components/chat/chat-thread";
import { DataGrid } from "../components/data-grid/data-grid";
import { FileDropZone } from "../components/file-drop-zone/file-drop-zone";
import { MultiComboBox } from "../components/multi-combobox/multi-combobox";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../components/accordion/accordion";
import { AlertDialog } from "../components/alert-dialog/alert-dialog";
import { AnnouncementBadge } from "../components/announcement-badge/announcement-badge";
import { AudioPlayer } from "../components/audio-player/audio-player";
import { AttachmentChip } from "../components/attachment/attachment-chip";
import { AttachmentCard } from "../components/attachment/attachment-card";
import { AttachmentList } from "../components/attachment/attachment-list";
import { AttachmentPreview } from "../components/attachment/attachment-preview";
import { AuthLayout } from "../components/auth-layout/auth-layout";
import { Amount } from "../components/amount/amount";
import { AppFrame } from "../components/app-frame/app-frame";
import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from "../components/avatar/avatar";
import { Badge } from "../components/badge/badge";
import { BarChart } from "../components/bar-chart/bar-chart";
import { ComboChart } from "../components/combo-chart/combo-chart";
import { GroupedBarChart } from "../components/grouped-bar-chart/grouped-bar-chart";
import { StackedBarChart } from "../components/stacked-bar-chart/stacked-bar-chart";
import { Breadcrumbs } from "../components/breadcrumbs/breadcrumbs";
import { Breakdown } from "../components/breakdown/breakdown";
import { Button } from "../components/button/button";
import { ButtonGroup } from "../components/button-group/button-group";
import { ImageViewer, ImageViewerCounter, ImageViewerTrigger } from "../components/image-viewer/image-viewer";
import { TimeField } from "../components/time-field/time-field";
import { TimeSlotPicker } from "../components/time-slot-picker/time-slot-picker";
import { WeeklyHoursEditor } from "../components/weekly-hours/weekly-hours-editor";
import { HoldToConfirmButton } from "../components/button/hold-to-confirm-button";
import { Calendar, RangeCalendar } from "../components/calendar/calendar";
import { Callout } from "../components/callout/callout";
import { Checklist, ChecklistProgress } from "../components/callout/checklist";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../components/card/card";
import { CollapsibleCard } from "../components/card/collapsible-card";
import { Checkbox, CheckboxGroup, CheckboxIndicator } from "../components/checkbox/checkbox";
import { Chip } from "../components/chip/chip";
import { ColorPicker } from "../components/color-picker/color-picker";
import { ComboBox } from "../components/combobox/combobox";
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandLoading, CommandSeparator } from "../components/command/command";
import { DataTable } from "../components/data-table/data-table";
import { DatePicker, DateRangePicker } from "../components/date-picker/date-picker";
import { Dialog, DialogBody, DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../components/dialog/dialog";
import { Disclosure } from "../components/disclosure/disclosure";
import { DisplayOptions } from "../components/display-options/display-options";
import { DraftStatus } from "../components/draft-status/draft-status";
import { EditableTitle } from "../components/editable-title/editable-title";
import { CountChip } from "../components/count-chip/count-chip";
import { EmptyState } from "../components/empty-state/empty-state";
import { FilePreview } from "../components/file-preview/file-preview";
import { FilePreviewDialog } from "../components/file-preview/file-preview-dialog";
import { FieldDescription, FieldError, FieldLabel } from "../components/field/field";
import { FilterBar, FilterButton, FilterChips } from "../components/filter-bar/filter-bar";
import { IconTile } from "../components/icon/icon-tile";
import { Icon } from "../components/icon/icon";
import { InlineAddRow } from "../components/inline-add-row/inline-add-row";
import { InlineStatus } from "../components/inline-status/inline-status";
import { Notice } from "../components/notice/notice";
import { DescriptionList } from "../components/description-list/description-list";
import { StatGroup } from "../components/stat-group/stat-group";
import { Input } from "../components/input/input";
import { TextField } from "../components/input/text-field";
import { KanbanCard, KanbanCardFooter, KanbanCardHeader, KanbanCardMenuButton, KanbanCardTag, KanbanCardTags, KanbanCardTitle, WorkItemKanbanCard } from "../components/kanban/kanban-card";
import { KanbanBoard, KanbanColumn, KanbanEmptyState } from "../components/kanban/kanban";
import { Kbd, KbdGroup } from "../components/kbd/kbd";
import { Label } from "../components/label/label";
import { Link } from "../components/link/link";
import { ListRow, ListRowGroup, ListView } from "../components/list-view/list-view";
import { ContextMenu, Menu, MenuItem, MenuSection, MenuSeparator, MenuTrigger, SubmenuTrigger } from "../components/menu/menu";
import { Meter } from "../components/meter/meter";
import { ContextMeter } from "../components/context-meter/context-meter";
import { ModelPicker } from "../components/model-picker/model-picker";
import { NumberField } from "../components/number-field/number-field";
import { OneTimeCodeField } from "../components/one-time-code-field/one-time-code-field";
import { CurrencyField } from "../components/currency-field/currency-field";
import { PhoneField } from "../components/phone-field/phone-field";
import { CountryFlag } from "../components/country-flag/country-flag";
import { CountrySelect } from "../components/country-select/country-select";
import { AddressFields } from "../components/address-fields/address-fields";
import { ProjectCard } from "../components/project-card/project-card";
import { OptionItemContent, OptionLeadingContent, PriorityIcon } from "../components/option/option-item-content";
import { PageBar } from "../components/page/page-bar";
import { PageProvider } from "../components/page/page-context";
import { PageCount, PageHeader, PageTitle } from "../components/page/page-header";
import { Page, PageContent, PageEdge, PageInset, PageSummary } from "../components/page/page";
import { Pagination } from "../components/pagination/pagination";
import { CursorPagination } from "../components/pagination/cursor-pagination";
import { Peek, PeekBody, PeekClose, PeekDescription, PeekFooter, PeekHeader, PeekTitle } from "../components/peek/peek";
import { Popover, PopoverTrigger } from "../components/popover/popover";
import { ProgressPill } from "../components/progress-pill/progress-pill";
import { ProgressRing } from "../components/progress-ring/progress-ring";
import { LauncherButton } from "../components/launcher-button/launcher-button";
import { PropertyEditor } from "../components/property/property-editor";
import { PropertyField, PropertyGrid } from "../components/property/property-field";
import { PropertyLink } from "../components/property/property-link";
import { PropertyNumber } from "../components/property/property-number";
import { PropertySelect } from "../components/property/property-select";
import { PropertyToggle } from "../components/property/property-toggle";
import { PropertyValue } from "../components/property/property-value";
import { Radio, RadioGroup, RadioGroupItem } from "../components/radio-group/radio-group";
import { RecordDecisionBar } from "../components/record-drawer/record-actions";
import { CommentVisibilityBadge } from "../components/record-drawer/comment-visibility-badge";
import { RecordCommentStream } from "../components/record-drawer/record-comments-layout";
import { RecordDrawer, RecordPropertyBarEnd } from "../components/record-drawer/record-drawer";
import { RecordFooter } from "../components/record-drawer/record-footer";
import { RecordSection } from "../components/record-drawer/record-section";
import { ResizableGroup, ResizableHandle, ResizablePanel } from "../components/resizable/resizable";
import { SearchField } from "../components/search-field/search-field";
import { SectionHeading } from "../components/section-heading/section-heading";
import { DateText } from "../components/date-text/date-text";
import { PersonName } from "../components/person-name/person-name";
import { SegmentedControl } from "../components/segmented-control/segmented-control";
import { Select, SelectItem, SelectSection } from "../components/select/select";
import { Separator } from "../components/separator/separator";
import { SetupChecklist } from "../components/setup-checklist/setup-checklist";
import { Sheet, SheetBody, SheetClose, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "../components/sheet/sheet";
import { Sidebar, SidebarAccount, SidebarAction, SidebarContent, SidebarFooter, SidebarGroup, SidebarHeader, SidebarItem, SidebarProvider, SidebarSection, SidebarToggle, SidebarTrigger } from "../components/sidebar/sidebar";
import { Skeleton } from "../components/skeleton/skeleton";
import { Slider } from "../components/slider/slider";
import { SortMenu } from "../components/sort-menu/sort-menu";
import { Spinner } from "../components/spinner/spinner";
import { SplitButton } from "../components/split-button/split-button";
import { StatCard, StatCardAction } from "../components/stat-card/stat-card";
import { StatusIcon, StatusLabel } from "../components/status-icon/status-icon";
import { StepDots } from "../components/step-dots/step-dots";
import { Switch } from "../components/switch/switch";
import { Tab, TabList, TabPanel, Tabs } from "../components/tabs/tabs";
import { Textarea } from "../components/textarea/textarea";
import { Timeline, TimelineItem } from "../components/timeline/timeline";
import { Toaster } from "../components/toast/toast";
import { Toolbar, ToolbarSeparator } from "../components/toolbar/toolbar";
import { Tooltip } from "../components/tooltip/tooltip";
import { Conversation } from "../components/conversation/conversation";
import { ConversationOutline, ConversationOutlineButton, ConversationOutlineMenu } from "../components/conversation/conversation-outline";
import { ConversationEmpty } from "../components/conversation-empty/conversation-empty";
import { InlineRichText } from "../components/inline-rich-text/inline-rich-text";
import { Message, MessageMark } from "../components/message/message";
import { MessageCopyButton, MessageEditButton } from "../components/message/message-actions";
import { MessageGroup } from "../components/message/message-group";
import { Prose } from "../components/prose/prose";
import { TypingIndicator } from "../components/typing-indicator/typing-indicator";
import { WorkSteps } from "../components/work-steps/work-steps";
import { BulkActionBar } from "../components/bulk-action-bar/bulk-action-bar";
import { Steps } from "../components/steps/steps";
import { TagField } from "../components/tag-field/tag-field";
import { RecipientField } from "../components/recipient-field/recipient-field";
import { RecipientFields } from "../components/recipient-field/recipient-fields";
import { RadioCard, RadioCardGroup } from "../components/radio-card/radio-card";
import { TopProgressBar } from "../components/top-progress-bar/top-progress-bar";
import { ViewToolbar } from "../components/view-toolbar/view-toolbar";
import { WorkItemList, WorkItemRow } from "../components/work-item/work-item";
import { KitProvider } from "../providers/kit-provider";
import { KitThemeScope } from "../providers/kit-theme-scope";
import { KitViewportScope } from "../providers/kit-viewport-scope";
import { OverlayHost } from "../providers/overlay-host";
import { Slot } from "../lib/slot";

/** An application may register React components, never intrinsic tag names. */
export type ComponentMap = Readonly<Record<string, Exclude<ElementType, string>>>;

/** Explicit Kit components; spec strings are keys in this map, never module paths. */
export const componentMap: ComponentMap = Object.freeze({
  DataGrid, FileDropZone, MultiComboBox,
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
  AlertDialog, AnnouncementBadge, AttachmentCard, AttachmentChip, AttachmentList, AttachmentPreview, AudioPlayer, AuthLayout, Amount, AppFrame, Avatar, AvatarFallback, AvatarGroup, AvatarImage,
  Badge, BarChart, Breadcrumbs, Breakdown, Button, ButtonGroup, Calendar, ComboChart, GroupedBarChart, StackedBarChart,
  Callout, Card, CardAction, CardContent, CardDescription, CitationMarker,
  CardFooter, CardHeader, CardTitle, Checkbox, CheckboxGroup,
  CheckboxIndicator, Checklist, ChecklistProgress, Chip, CollapsibleCard, ColorPicker, ComboBox,
  Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput,
  CommandItem, CommandList, CommandLoading, CommandSeparator, CommentVisibilityBadge, ContextMenu,
  DataTable, DatePicker, DateRangePicker, DateText, Dialog, DialogBody,
  DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
  DialogTrigger, Disclosure, DisplayOptions, CountChip, DraftStatus, EditableTitle, FilePreview, FilePreviewDialog,
  EmptyState, FieldDescription,
  FieldError, FieldLabel, FilterBar, FilterButton, FilterChips,
  HoldToConfirmButton, Icon, IconTile, ImageViewer, ImageViewerCounter, ImageViewerTrigger, InlineAddRow, InlineStatus, Input, KanbanBoard,
  KanbanCard, KanbanCardFooter, KanbanCardHeader, KanbanCardMenuButton, KanbanCardTag,
  KanbanCardTags, KanbanCardTitle, KanbanColumn, KanbanEmptyState, Kbd,
  KbdGroup, Label, Link, ListRow, ListRowGroup,
  ListView, Menu, MenuItem, MenuSection, MenuSeparator,
  MenuTrigger, Meter, ContextMeter, ModelPicker, Notice, NumberField, CurrencyField, OneTimeCodeField, PersonName, PhoneField, CountryFlag, CountrySelect, AddressFields, OptionItemContent, OptionLeadingContent, Page,
  PageBar, PageContent, PageCount, PageEdge, PageHeader, PageInset,
  PageProvider, PageSummary, PageTitle, Pagination, CursorPagination, Peek,
  PeekBody, PeekClose, PeekDescription, PeekFooter, PeekHeader,
  PeekTitle, Popover, PopoverTrigger, PriorityIcon, ProgressPill, ProgressRing, LauncherButton,
  PropertyEditor, PropertyField, PropertyGrid, PropertyLink, PropertyNumber,
  PropertySelect, PropertyToggle, PropertyValue, Radio, RadioGroup,
  RadioGroupItem, RangeCalendar, RecordCommentStream, RecordDecisionBar, RecordDrawer,
  RecordFooter, RecordPropertyBarEnd, RecordSection, ResizableGroup, ResizableHandle,
  ResizablePanel, SearchField, SectionHeading, SegmentedControl, Select, SelectItem,
  SelectSection, Separator, SetupChecklist, Sheet, SheetBody, SheetClose,
  SheetDescription, SheetFooter, SheetHeader, SheetTitle, Sidebar, SidebarAccount, SidebarAction,
  SidebarContent, SidebarFooter, SidebarGroup, SidebarHeader, SidebarItem,
  SidebarProvider, SidebarSection, SidebarToggle, SidebarTrigger, Skeleton,
  DescriptionList, Slider, SortMenu, Spinner, SplitButton, StatCard, StatCardAction, StatGroup, ProjectCard,
  StatusIcon, StatusLabel, SubmenuTrigger, Switch, Tab,
  TabList, TabPanel, Tabs, TextField, Textarea, TierStepper, TimeField, TimeSlotPicker, WeeklyHoursEditor,
  CommandTrigger, EmailMessage, EmailThread, MessagePreview, ComposerSurface, ConversationRow, ThreadHeader, ListRowButton, ListRows, ResponsivePanel, ReviewRow, ReviewSummaryButton, ReviewValues,
  HoverCard, RecordCard, RecordChip, RecordList, RecordPeek, RecordPreview, RecordProvider, RecordRow,
  ChatMessageActions, ChatReactionPicker, ChatReplyPreview, ChatBubble, ChatComposerShell, ChatDaySeparator, ChatMessageGroup, ChatSystemNotice, ChatThread, ChatUnreadDivider,
  Timeline, TimelineItem, Toaster, Toolbar, ToolbarSeparator,
  Tooltip, TopProgressBar, ViewToolbar, WorkItemKanbanCard, WorkItemList, WorkItemRow,
  Conversation, ConversationOutline, ConversationOutlineMenu, ConversationOutlineButton, ConversationEmpty, InlineRichText, Message, MessageGroup, MessageCopyButton, MessageEditButton, MessageMark, Prose, TypingIndicator, WorkSteps, BulkActionBar, Steps, StepDots, TagField, RecipientField, RecipientFields, RadioCard, RadioCardGroup,
  Reveal, Table, TableHeader, TableBody, TableFooter, TableRow, TableHead, TableCell, TableTitle, KitProvider, KitThemeScope, KitViewportScope, OverlayHost, Slot,
});
