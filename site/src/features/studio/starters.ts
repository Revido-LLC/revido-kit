export const studioStarters = {
  projects: {title: 'Project dashboard', prompt: 'Create a project dashboard with a task table and project overview.'},
  clients: {title: 'Client overview', prompt: 'Create a client overview with a client summary and a details drawer.'},
  billing: {title: 'Billing overview', prompt: 'Create a billing dashboard with revenue, outstanding amounts, and a details drawer.'},
} as const;

export type StudioSeed = keyof typeof studioStarters;
