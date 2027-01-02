import type {WorkflowSlug} from './workflow-examples';

export type Poster = 'cobalt' | 'mint' | 'lime' | 'coral';
/** How the site shows an app: its poster, the look in a few words, and what to do in it. */
export const SHOWCASE: Record<WorkflowSlug, {poster: Poster; facts: readonly string[]; phone?: true; tries: readonly string[]}> = {
  projects: {poster: 'cobalt', facts: ['Revido blue', 'Inter', 'Small corners'], tries: ['Drag a card to another column, or use its menu', 'Open a task and change who does it', 'Add a task without a title and see what happens']},
  delivery: {poster: 'coral', facts: ['Orange', 'Atkinson Hyperlegible', 'Large controls'], phone: true, tries: ['Press “I am here” and mark the parcels', 'Leave a parcel with a neighbor', 'Undo it again at the top of the screen']},
  inbox: {poster: 'mint', facts: ['Petrol', 'Instrument Sans', 'Light'], tries: ['Open a conversation and send the prepared reply', 'Archive it and bring it back', 'Search for a name']},
  clinic: {poster: 'mint', facts: ['Forest green', 'Figtree', 'Round corners'], tries: ['Book a visit: only free times are on offer', 'Check a patient in', 'Change the opening hours, then undo']},
  'invoice-review': {poster: 'coral', facts: ['Rust', 'Manrope', 'Light'], tries: ['Open an invoice and change a line: the total follows', 'Select several invoices at once', 'Show only what waits for review']},
  settings: {poster: 'coral', facts: ['Ink', 'Geist', 'Quiet'], tries: ['Empty the name and save: the field gets the focus', 'Invite somebody to the team', 'Turn on two steps with the code 123456']},
  finance: {poster: 'lime', facts: ['Lime on black', 'IBM Plex Sans', 'Sharp corners'], tries: ['Filter the payments and export them as CSV', 'Open a payment and give it a category', 'Freeze a card']},
  'event-explorer': {poster: 'lime', facts: ['Violet', 'Geist', 'Dark'], tries: ['Turn on Live and watch events arrive', 'Search for a path such as /signup', 'Open an event to see its properties']},
  'monitor-settings': {poster: 'mint', facts: ['Green', 'Plus Jakarta Sans', 'Light'], tries: ['Pause a monitor', 'Add a monitor with a wrong address', 'Delete one and undo it']},
  support: {poster: 'coral', facts: ['Raspberry', 'DM Sans', 'Soft corners'], tries: ['Answer a customer', 'Open their order and give money back', 'Look for an order by its number']},
};
