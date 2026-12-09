// `components` are the documented Kit components each demo renders, most central first. The example page links to them
// and their component pages link back, so a test checks every name against workflow-demo.tsx and the registry.
export const workflowExamples = [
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
] as const;

export type WorkflowExample = typeof workflowExamples[number];
export type WorkflowSlug = WorkflowExample['slug'];

/** The examples built with a component, in gallery order. */
export function examplesUsing(component: string): WorkflowExample[] {
  return workflowExamples.filter(example => (example.components as readonly string[]).includes(component));
}
