// `components` are the documented Kit components each app renders, most central first. The example page links to them
// and their component pages link back, so a test checks every name against the files of the app and the registry.
export const workflowExamples = [
  {
    slug: 'projects',
    title: 'Projects',
    description: 'Plan the work of a team: move tasks on a board, edit them in a side panel, and see how the week goes.',
    components: ['AppFrame', 'Sidebar', 'KanbanBoard', 'ViewToolbar', 'SegmentedControl', 'Peek', 'PropertyField', 'PropertySelect', 'EditableTitle', 'InlineAddRow', 'Menu', 'Dialog', 'BarChart', 'ProgressPill', 'StatCard'],
  },
  {
    slug: 'delivery',
    title: 'Delivery',
    description: 'A driver’s day on a phone: the next stop, the parcels for it, and who has them now.',
    components: ['Sheet', 'RadioCard', 'ListView', 'Checkbox', 'Meter', 'Callout', 'ChatThread', 'Disclosure', 'Notice', 'StatCard', 'Switch', 'PersonName', 'Button'],
  },
  {
    slug: 'inbox',
    title: 'Inbox',
    description: 'A whole app screen: answer chats and email from one inbox, with a reply that is ready to send.',
    components: ['AppFrame', 'ConversationRow', 'ThreadHeader', 'Conversation', 'EmailMessage', 'RecipientFields', 'ComposerSurface', 'DraftStatus', 'ListView', 'Sidebar', 'Avatar', 'Badge'],
  },
  {
    slug: 'clinic',
    title: 'Clinic',
    description: 'The day at a clinic: book a visit in free time, check patients in, and set the opening hours.',
    components: ['AppFrame', 'Sidebar', 'Calendar', 'TimeSlotPicker', 'ListView', 'WeeklyHoursEditor', 'DescriptionList', 'Timeline', 'RadioGroup', 'NumberField', 'AlertDialog', 'PersonName', 'Status'],
  },
  {
    slug: 'invoice-review',
    title: 'Invoice review',
    inspiration: 'Midday',
    description: 'Review an invoice, adjust its billing reference, and mark it ready to send.',
    components: ['DataTable', 'Sheet', 'ViewToolbar', 'BulkActionBar', 'Breakdown', 'NumberField', 'Select', 'SegmentedControl', 'StatCard', 'Amount', 'Status', 'Button'],
  },
  {
    slug: 'settings',
    title: 'Settings',
    description: 'Forms that help: clear errors, changes you can discard, a team, a plan and a safe way to delete.',
    components: ['AppFrame', 'Sidebar', 'Select', 'PhoneField', 'ColorPicker', 'Switch', 'RadioCard', 'OneTimeCodeField', 'Meter', 'Breakdown', 'Dialog', 'Callout', 'Notice', 'SectionHeading'],
  },
  {
    slug: 'finance',
    title: 'Finance',
    description: 'Money in and out of a company: balances, payments to filter and export, invoices and cards.',
    components: ['AppFrame', 'Sidebar', 'ComboChart', 'DataTable', 'ViewToolbar', 'BulkActionBar', 'Sheet', 'CurrencyField', 'DescriptionList', 'Meter', 'StatCard', 'Amount', 'Status'],
  },
  {
    slug: 'event-explorer',
    title: 'Event explorer',
    inspiration: 'OpenPanel',
    description: 'Find an analytics event by name or path and inspect its properties.',
    components: ['DataTable', 'SearchField', 'Sheet', 'BarChart', 'SegmentedControl', 'DescriptionList', 'Meter', 'StatCard', 'Switch', 'Badge'],
  },
  {
    slug: 'monitor-settings',
    title: 'Monitor settings',
    inspiration: 'OpenStatus',
    description: 'Edit a check interval or pause a monitor from its settings drawer.',
    components: ['DataTable', 'Sheet', 'NumberField', 'Checkbox', 'Callout', 'BarChart', 'Timeline', 'StatCard', 'AlertDialog', 'Status', 'Button'],
  },
  {
    slug: 'support',
    title: 'Support',
    description: 'Answer customers of a shop with their orders in view, and give money back without leaving the chat.',
    components: ['AppFrame', 'Sidebar', 'ConversationRow', 'ThreadHeader', 'ChatThread', 'Conversation', 'DataTable', 'Sheet', 'Breakdown', 'StatGroup', 'Timeline', 'AlertDialog', 'Status'],
  },
] as const satisfies readonly {slug: string; title: string; inspiration?: string; description: string; components: readonly string[]}[];

export type WorkflowExample = typeof workflowExamples[number];

/** Who gave the idea, for the examples that follow another product. */
export const inspirationOf = (example: WorkflowExample) => 'inspiration' in example ? example.inspiration : undefined;
export type WorkflowSlug = WorkflowExample['slug'];

/** The examples built with a component, in gallery order. */
export function examplesUsing(component: string): WorkflowExample[] {
  return workflowExamples.filter(example => (example.components as readonly string[]).includes(component));
}
