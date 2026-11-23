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
  {id:'projects',number:'01',title:studioStarters.projects.title,category:'PROJECTS',description:'Keep the big picture and the next task in one place.',metric:'Tasks complete',value:'8 / 12',detail:'Across the launch checklist',rows:[['Approve the site navigation','Done'],['Build the homepage','In progress'],['Check keyboard navigation','In review']]},
  {id:'clients',number:'02',title:studioStarters.clients.title,category:'CLIENTS',description:'Give every relationship a clear, useful home.',metric:'Active clients',value:'12',detail:'4 in review',rows:[['Northstar Studio','In review'],['Goodland Co.','On track'],['Fable & Field','Onboarding']]},
  {id:'billing',number:'03',title:studioStarters.billing.title,category:'FINANCE',description:'Bring invoices and revenue into focus at a glance.',metric:'Revenue this month',value:'€42,800',detail:'12 invoices paid',rows:[['Northstar Studio','Paid'],['Fable & Field','Sent'],['Goodland Co.','Draft']]},
] as const;
