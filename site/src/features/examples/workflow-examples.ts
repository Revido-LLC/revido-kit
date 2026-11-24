export const workflowExamples = [
  {
    slug: 'invoice-review',
    title: 'Invoice review',
    inspiration: 'Midday',
    description: 'Review an invoice, adjust its billing reference, and mark it ready to send.',
  },
  {
    slug: 'event-explorer',
    title: 'Event explorer',
    inspiration: 'OpenPanel',
    description: 'Find an analytics event by name or path and inspect its properties.',
  },
  {
    slug: 'monitor-settings',
    title: 'Monitor settings',
    inspiration: 'OpenStatus',
    description: 'Edit a check interval or pause a monitor from its settings drawer.',
  },
] as const;

export type WorkflowSlug = typeof workflowExamples[number]['slug'];
