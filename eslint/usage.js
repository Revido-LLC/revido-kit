// Import-free data for `revido-kit/no-misuse`: what a Kit part needs to work,
// where its types still allow leaving it out. One list, so a later version can
// ask for the same things in the types.

/** Fields that are named by `label` or an `aria-label`. */
export const NAMED_FIELDS = [
  "ComboBox", "CountrySelect", "CurrencyField", "DatePicker", "DateRangePicker", "MultiComboBox", "NumberField", "OneTimeCodeField", "PhoneField",
  "RecipientField", "SearchField", "Select", "Slider", "TagField", "TextField", "TimeField", "TimeSlotPicker", "WeeklyHoursEditor",
];
/** Groups of choices; a `Label` inside names them too. */
export const NAMED_GROUPS = ["CheckboxGroup", "RadioCardGroup", "RadioGroup"];
/** Controls that are named by their children. */
export const NAMED_BOXES = ["Checkbox", "Switch"];
/** Surfaces that are named by the title inside. */
export const NAMED_SURFACES = { Dialog: "DialogTitle", Sheet: "SheetTitle", Peek: "PeekTitle" };

/** Lists that say only "No rows", or nothing, without their own empty state. */
export const LISTS = { DataGrid: { empty: "emptyState", rows: "data" }, DataTable: { empty: "emptyState", rows: "data" }, ListView: { empty: "renderEmptyState", rows: "items" } };

const DISCLOSED = { handler: "onExpandedChange", initial: "defaultExpanded" };
const OPENED = { handler: "onOpenChange", initial: "defaultOpen" };
const TYPED = { handler: "onChange", initial: "defaultValue" };
const CHOSEN = { handler: "onSelectionChange", initial: "defaultSelectedKey" };
const TURNED_ON = { handler: "onChange", initial: "defaultSelected" };

/** State an app can hold itself: the prop, the handler that changes it, and the prop that only sets the start. */
export const HELD_STATE = {
  Calendar: { value: TYPED },
  Checkbox: { checked: TURNED_ON, isSelected: TURNED_ON },
  CheckboxGroup: { value: TYPED },
  CollapsibleCard: { isExpanded: DISCLOSED },
  ComboBox: { selectedKey: CHOSEN },
  CommandDialog: { isOpen: OPENED },
  CountrySelect: { value: TYPED },
  CurrencyField: { value: TYPED },
  DatePicker: { value: TYPED },
  DateRangePicker: { value: TYPED },
  Dialog: { isOpen: OPENED },
  Disclosure: { isExpanded: DISCLOSED },
  ImageViewer: { isOpen: OPENED },
  Input: { value: TYPED },
  MultiComboBox: { selectedKeys: { handler: "onSelectionChange", initial: "defaultSelectedKeys" } },
  NumberField: { value: TYPED },
  OneTimeCodeField: { value: TYPED },
  Peek: { isOpen: OPENED },
  PhoneField: { value: TYPED },
  Popover: { isOpen: OPENED },
  RadioCardGroup: { value: TYPED },
  RadioGroup: { value: TYPED },
  RangeCalendar: { value: TYPED },
  RecipientField: { value: TYPED },
  RecipientFields: { value: TYPED },
  RecordSection: { isExpanded: DISCLOSED },
  SearchField: { value: TYPED },
  Select: { selectedKey: CHOSEN },
  SetupChecklist: { isExpanded: DISCLOSED },
  Sheet: { isOpen: OPENED },
  Slider: { value: TYPED },
  Switch: { checked: TURNED_ON, isSelected: TURNED_ON },
  Tabs: { selectedKey: CHOSEN },
  TextField: { value: TYPED },
  Textarea: { value: TYPED },
  TimeField: { value: TYPED },
  TimeSlotPicker: { value: TYPED },
  WeeklyHoursEditor: { value: TYPED },
};

/** Fields that show `errorMessage` only while they are invalid. */
export const SILENT_ERRORS = [
  "CheckboxGroup", "ComboBox", "CountrySelect", "DatePicker", "DateRangePicker", "MultiComboBox", "NumberField", "OneTimeCodeField", "RadioCardGroup",
  "RadioGroup", "SearchField", "Select", "TextField", "TimeField", "TimeSlotPicker",
];
