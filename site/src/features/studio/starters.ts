export const studioStarters = {
  projects: {title: 'Project dashboard', prompt: 'Create a project dashboard with a task table and project overview.'},
  clients: {title: 'Client overview', prompt: 'Create a client overview with a client summary and a details drawer.'},
  billing: {title: 'Billing overview', prompt: 'Create a billing dashboard with revenue, outstanding amounts, and a details drawer.'},
} as const;

export type StudioSeed = keyof typeof studioStarters;

export const quickProjectEdits = [
  {label: 'Add a details drawer', prompt: 'Add a project details drawer. Keep the checklist and metrics.'},
  {label: 'Add a progress chart', prompt: 'Add a chart showing the progress of the design, build, and launch milestones.'},
] as const;

export const starterGallery = [
  {id:'projects',number:'01',title:studioStarters.projects.title,category:'PROJECTS',description:'The goal, the progress and the next task on one page.',metric:'Tasks complete',value:'8 / 12',detail:'Across the launch checklist',rows:[['Approve the site navigation','Done'],['Build the homepage','In progress'],['Check keyboard navigation','In review']]},
  {id:'clients',number:'02',title:studioStarters.clients.title,category:'CLIENTS',description:'See every client, and open one for the details.',metric:'Active clients',value:'12',detail:'4 in review',rows:[['Trailhead','In review'],['Willow','On track'],['Petal & Stem','Onboarding']]},
  {id:'billing',number:'03',title:studioStarters.billing.title,category:'FINANCE',description:'What came in this month, and what is still open.',metric:'Revenue this month',value:'€42,800',detail:'12 invoices paid',rows:[['Trailhead','Paid'],['Petal & Stem','Sent'],['Willow','Draft']]},
] as const;
