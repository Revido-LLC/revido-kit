// `components` are the documented Kit components each demo renders, most central first. The example page links to them
// and their component pages link back, so a test checks every name against the demo's file and the registry.
// `wide` gives a whole app screen the full width of the page.
export const workflowExamples = [
  {
    slug: 'inbox',
    title: 'Inbox',
    description: 'A whole app screen: answer chats and email from one inbox, with a reply that is ready to send.',
    components: ['AppFrame', 'ConversationRow', 'ThreadHeader', 'ChatBubble', 'EmailMessage', 'RecipientFields', 'ComposerSurface', 'Sidebar', 'Avatar', 'Badge'],
    wide: true,
  },
  {
    slug: 'invoice-review',
    title: 'Invoice review',
    inspiration: 'Midday',
    description: 'Review an invoice, adjust its billing reference, and mark it ready to send.',
    components: ['DataTable', 'Sheet', 'Select', 'TextField', 'Button', 'Amount', 'Badge'],
  },
  {
    slug: 'event-explorer',
    title: 'Event explorer',
    inspiration: 'OpenPanel',
    description: 'Find an analytics event by name or path and inspect its properties.',
    components: ['DataTable', 'SearchField', 'Sheet', 'Badge'],
  },
  {
    slug: 'monitor-settings',
    title: 'Monitor settings',
    inspiration: 'OpenStatus',
    description: 'Edit a check interval or pause a monitor from its settings drawer.',
    components: ['DataTable', 'Sheet', 'NumberField', 'Checkbox', 'TextField', 'Button', 'Badge'],
  },
] as const satisfies readonly {slug: string; title: string; inspiration?: string; description: string; components: readonly string[]; wide?: boolean}[];

export type WorkflowExample = typeof workflowExamples[number];

/** Who gave the idea, for the examples that follow another product. */
export const inspirationOf = (example: WorkflowExample) => 'inspiration' in example ? example.inspiration : undefined;
export type WorkflowSlug = WorkflowExample['slug'];

/** The examples built with a component, in gallery order. */
export function examplesUsing(component: string): WorkflowExample[] {
  return workflowExamples.filter(example => (example.components as readonly string[]).includes(component));
}
